import { NextResponse } from "next/server";
import { requirePortalSession } from "@/lib/auth/session";
import { store } from "@/lib/domain/store";

export async function POST(request: Request) {
  try {
    const session = await requirePortalSession("admin");
    const formData = await request.formData();
    const doctorId = String(formData.get("doctorId") ?? "");
    const action = String(formData.get("action") ?? "");

    if (doctorId && action === "verify") {
      store.verifyDoctor(doctorId, session.sub);
    }
    if (doctorId && action === "suspend") {
      store.setDoctorSuspension(doctorId, true);
    }
    if (doctorId && action === "reactivate") {
      store.setDoctorSuspension(doctorId, false);
    }

    return NextResponse.redirect(new URL("/admin", request.url), 303);
  } catch {
    return NextResponse.redirect(new URL("/profesionales/acceso", request.url), 303);
  }
}
