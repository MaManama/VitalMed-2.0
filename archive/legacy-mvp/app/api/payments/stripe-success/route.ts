import { NextResponse } from "next/server";
import { getStripeClient } from "@/lib/stripe";
import { store } from "@/lib/domain/store";
import { sendStatusNotification } from "@/lib/notifications";
import { env } from "@/lib/env";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const paymentSessionId = searchParams.get("paymentSessionId");
  const stripeSessionId = searchParams.get("session_id");
  const token = searchParams.get("token");

  if (!paymentSessionId || !stripeSessionId || !token) {
    return NextResponse.redirect(`${env.appUrl}/`);
  }

  const stripe = getStripeClient();
  const paymentSession = store.getPaymentSessionById(paymentSessionId);
  if (!stripe || !paymentSession) {
    return NextResponse.redirect(`${env.appUrl}/pago/${paymentSessionId}`);
  }

  const session = await stripe.checkout.sessions.retrieve(stripeSessionId);
  if (session.payment_status === "paid") {
    store.markPaymentPaid(paymentSessionId, stripeSessionId);
    const intake = store.getIntakeById(paymentSession.intakeSubmissionId);
    if (intake) {
      await sendStatusNotification({
        caseId: paymentSession.caseId,
        recipient: intake.email,
        templateKey: "payment_confirmed",
        subject: "Pago confirmado",
        preview: "Tu evaluación médica ya está en cola de revisión.",
        body: "Tu pago se ha confirmado y el caso ha pasado a revisión médica asíncrona.",
        statusUrl: `${env.appUrl}/estado/${encodeURIComponent(token)}`
      });
    }
  }

  return NextResponse.redirect(`${env.appUrl}/pago/exito?token=${encodeURIComponent(token)}`);
}
