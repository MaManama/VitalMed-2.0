import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripeClient } from "@/lib/stripe";
import { env } from "@/lib/env";
import { store } from "@/lib/domain/store";

export async function POST(request: Request) {
  const stripe = getStripeClient();
  if (!stripe || !env.stripeWebhookSecret) {
    return NextResponse.json({ received: true });
  }

  const body = await request.text();
  const signature = (await headers()).get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe signature." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, env.stripeWebhookSecret);
  } catch (error) {
    return NextResponse.json({ error: "Invalid webhook signature.", detail: String(error) }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const paymentSessionId = session.metadata?.paymentSessionId;
    if (paymentSessionId) {
      store.markPaymentPaid(paymentSessionId, session.id);
    }
  }

  return NextResponse.json({ received: true });
}
