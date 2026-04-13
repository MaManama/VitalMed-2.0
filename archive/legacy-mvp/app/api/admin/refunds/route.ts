import { NextResponse } from "next/server";
import { requirePortalSession } from "@/lib/auth/session";
import { store } from "@/lib/domain/store";

export async function POST(request: Request) {
  try {
    const session = await requirePortalSession("admin");
    const formData = await request.formData();
    const paymentId = String(formData.get("paymentId") ?? "");
    const amountCents = Number(formData.get("amountCents") ?? 0);
    const reason = String(formData.get("reason") ?? "Reembolso admin");

    if (!paymentId || !amountCents) {
      return NextResponse.redirect(new URL("/admin", request.url), 303);
    }

    store.createRefund({
      paymentId,
      amountCents,
      reason,
      adminUserId: session.sub
    });

    return NextResponse.redirect(new URL("/admin", request.url), 303);
  } catch {
    return NextResponse.redirect(new URL("/profesionales/acceso", request.url), 303);
  }
}
