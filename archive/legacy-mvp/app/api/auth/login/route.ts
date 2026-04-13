import { NextResponse } from "next/server";
import { createPortalSession } from "@/lib/auth/session";
import { verifyPassword } from "@/lib/auth/password";
import { store } from "@/lib/domain/store";

export async function POST(request: Request) {
  const { email, password, role } = (await request.json()) as {
    email?: string;
    password?: string;
    role?: "doctor" | "admin";
  };

  if (!email || !password || !role) {
    return NextResponse.json({ error: "Credenciales incompletas." }, { status: 400 });
  }

  if (role === "doctor") {
    const doctor = store.getDoctorByEmail(email);
    if (!doctor || !verifyPassword(password, doctor.passwordHash)) {
      return NextResponse.json({ error: "Acceso médico no válido." }, { status: 401 });
    }
    await createPortalSession({
      sub: doctor.id,
      email: doctor.email,
      role: "doctor",
      name: doctor.fullName
    });
    return NextResponse.json({ ok: true });
  }

  const admin = store.getAdminByEmail(email);
  if (!admin || !verifyPassword(password, admin.passwordHash)) {
    return NextResponse.json({ error: "Acceso admin no válido." }, { status: 401 });
  }

  await createPortalSession({
    sub: admin.id,
    email: admin.email,
    role: "admin",
    name: admin.fullName
  });
  return NextResponse.json({ ok: true });
}
