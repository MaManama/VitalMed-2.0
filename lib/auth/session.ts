import { cookies } from "next/headers";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { env } from "@/lib/env";

type SessionRole = "doctor" | "admin";

interface SessionPayload extends JWTPayload {
  sub: string;
  email: string;
  role: SessionRole;
  name: string;
}

const secret = new TextEncoder().encode(env.appSecret);
const cookieName = "clara_portal_session";

export async function createPortalSession(payload: SessionPayload) {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(secret);

  const cookieStore = await cookies();
  cookieStore.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/"
  });
}

export async function clearPortalSession() {
  const cookieStore = await cookies();
  cookieStore.delete(cookieName);
}

export async function getPortalSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

export async function requirePortalSession(role?: SessionRole) {
  const session = await getPortalSession();
  if (!session) {
    throw new Error("UNAUTHENTICATED");
  }
  if (role && session.role !== role) {
    throw new Error("FORBIDDEN");
  }
  return session;
}
