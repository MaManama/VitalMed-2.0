import { NextResponse } from "next/server";
import { requirePortalSession } from "@/lib/auth/session";
import { store } from "@/lib/domain/store";
import { sendStatusNotification } from "@/lib/notifications";
import { env } from "@/lib/env";

export async function POST(request: Request) {
  try {
    await requirePortalSession("admin");
    const formData = await request.formData();
    const caseId = String(formData.get("caseId") ?? "");
    const bundle = store.getCaseBundle(caseId);

    if (bundle?.intake && bundle.paymentSession && bundle.statusLink) {
      await sendStatusNotification({
        caseId,
        recipient: bundle.intake.email,
        templateKey: "payment_link",
        subject: "Completa el pago de tu evaluación médica",
        preview: "Te reenviamos el enlace para continuar con tu caso.",
        body: "Te reenviamos el enlace de pago para la evaluación médica del caso. No garantiza receta y no corresponde a la compra de medicación.",
        statusUrl: `${env.appUrl}/pago/${bundle.paymentSession.id}`
      });
    }

    return NextResponse.redirect(new URL("/admin", request.url), 303);
  } catch {
    return NextResponse.redirect(new URL("/profesionales/acceso", request.url), 303);
  }
}
