# Payment Model

## Principle

El producto cobra por la `evaluación médica del caso`, no por la receta ni por el medicamento.

## UX rules

- El pago ocurre antes de iniciar la revisión clínica.
- Se exige confirmación explícita de:
  `Entiendo que el pago corresponde a la evaluación médica y no garantiza la emisión de una receta.`
- La copy pública evita lenguaje de receta garantizada.
- No existe checkout de medicación.

## Current implementation

- Pricing activo en [`lib/domain/config.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/lib/domain/config.ts)
- Creación de sesión en [`app/api/payments/create-session/route.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/app/api/payments/create-session/route.ts)
- Confirmación Stripe en [`app/api/payments/stripe-success/route.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/app/api/payments/stripe-success/route.ts)
- Webhook Stripe en [`app/api/webhooks/stripe/route.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/app/api/webhooks/stripe/route.ts)

## Refunds

- Solo admin puede emitir reembolsos desde el portal interno.
- El reembolso afecta al pago de evaluación, no a la medicación.
- La política de reembolsos está marcada como TODO legal en el MVP.

## Receipt / invoice

- Cada `payment_session` incluye `invoice_number`.
- El siguiente paso recomendado es generar documento PDF y envío automático post-pago.

## Production TODOs

- Integrar facturación fiscal española real.
- Definir política final de reembolso y no-show con legal.
- Persistir eventos de pago y conciliación en Postgres.
