import { NextResponse } from "next/server";
import { requirePortalSession } from "@/lib/auth/session";
import { store } from "@/lib/domain/store";

export async function POST(request: Request) {
  try {
    const session = await requirePortalSession("admin");
    const formData = await request.formData();
    const caseId = String(formData.get("caseId") ?? "");
    const doctorId = String(formData.get("doctorId") ?? "");

    if (caseId && doctorId) {
      store.assignDoctor(caseId, doctorId, session.sub);
    }

    return NextResponse.redirect(new URL("/admin", request.url), 303);
  } catch {
    return NextResponse.redirect(new URL("/profesionales/acceso", request.url), 303);
  }
}
