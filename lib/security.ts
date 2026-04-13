import { SignJWT, jwtVerify } from "jose";
import { env } from "@/lib/env";

const secret = new TextEncoder().encode(env.appSecret);

export async function createSignedStatusToken(caseId: string) {
  return new SignJWT({ caseId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);
}

export async function verifySignedStatusToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload.caseId as string;
  } catch {
    return null;
  }
}
