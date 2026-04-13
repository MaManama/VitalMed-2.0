import { NextResponse } from "next/server";
import { getStripeClient } from "@/lib/stripe";
import { env } from "@/lib/env";
import { store } from "@/lib/domain/store";
import { sendStatusNotification } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const { paymentSessionId, acknowledgementAccepted } = (await request.json()) as {
      paymentSessionId?: string;
      acknowledgementAccepted?: boolean;
    };

    if (!paymentSessionId || !acknowledgementAccepted) {
      return NextResponse.json({ error: "Debes aceptar el reconocimiento de pago." }, { status: 400 });
    }

    const paymentSession = store.getPaymentSessionById(paymentSessionId);
    if (!paymentSession) {
      return NextResponse.json({ error: "Sesión de pago no encontrada." }, { status: 404 });
    }

    const statusLink = store.getPatientStatusLinkByCaseId(paymentSession.caseId);
    const intake = store.getIntakeById(paymentSession.intakeSubmissionId);

    if (!statusLink || !intake) {
      return NextResponse.json({ error: "No se pudo recuperar el caso." }, { status: 404 });
    }

    const stripe = getStripeClient();
    if (stripe) {
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "eur",
              product_data: {
                name: "Consulta médica online para valoración clínica"
              },
              unit_amount: paymentSession.amountCents
            },
            quantity: 1
          }
        ],
        success_url: `${env.appUrl}/api/payments/stripe-success?paymentSessionId=${paymentSessionId}&token=${encodeURIComponent(statusLink.token)}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${env.appUrl}/pago/${paymentSessionId}`,
        metadata: {
          paymentSessionId,
          caseId: paymentSession.caseId,
          intakeSubmissionId: paymentSession.intakeSubmissionId
        }
      });

      store.setStripeSessionReference(paymentSessionId, session.id);

      return NextResponse.json({
        redirectTo: session.url ?? `${env.appUrl}/pago/${paymentSessionId}`
      });
    }

    store.markPaymentPaid(paymentSessionId, `demo-pay-${paymentSession.caseId}`);
    await sendStatusNotification({
      caseId: paymentSession.caseId,
      recipient: intake.email,
      templateKey: "payment_confirmed",
      subject: "Pago confirmado",
      preview: "Tu evaluación médica ya está en cola de revisión.",
      body: "Tu pago se ha confirmado y el caso ha pasado a revisión médica asíncrona.",
      statusUrl: `${env.appUrl}/estado/${encodeURIComponent(statusLink.token)}`
    });

    return NextResponse.json({
      redirectTo: `/pago/exito?token=${encodeURIComponent(statusLink.token)}`
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "No se pudo procesar el pago." }, { status: 500 });
  }
}
