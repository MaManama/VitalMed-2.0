# Architecture

## Summary

VitalMed sigue un patrón `public funnel + internal clinical ops + external prescription provider`.

## Core flows

1. Paciente entra a la landing pública en español.
2. Completa intake sin crear cuenta.
3. Se almacenan formulario, consentimientos, issues de validación y enlace seguro de estado.
4. El paciente paga la `Evaluación médica del caso`.
5. El caso pasa a revisión médica asíncrona.
6. El médico revisa con checklist obligatorio y decide:
   - aprobar para receta
   - declinar
   - pedir más información
   - requerir llamada
   - derivar o marcar seguimiento
7. Si procede, se genera una solicitud hacia un proveedor externo de receta privada.
8. El paciente recibe acceso o referencia del flujo externo y redime en farmacia.

## App layers

### Public UI

- [`app/page.tsx`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/app/page.tsx)
- [`app/intake/page.tsx`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/app/intake/page.tsx)
- [`app/pago/[paymentSessionId]/page.tsx`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/app/pago/%5BpaymentSessionId%5D/page.tsx)
- [`app/estado/[token]/page.tsx`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/app/estado/%5Btoken%5D/page.tsx)

### Internal Ops

- Portal médico en [`app/doctor/casos/page.tsx`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/app/doctor/casos/page.tsx)
- Detalle clínico en [`app/doctor/casos/[caseId]/page.tsx`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/app/doctor/casos/%5BcaseId%5D/page.tsx)
- Portal admin en [`app/admin/page.tsx`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/app/admin/page.tsx)

### Domain layer

- Tipos: [`lib/domain/types.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/lib/domain/types.ts)
- Configuración clínica y catálogo: [`lib/domain/config.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/lib/domain/config.ts)
- Validación: [`lib/domain/validation.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/lib/domain/validation.ts)
- Store demo: [`lib/domain/store.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/lib/domain/store.ts)
- Seeds: [`lib/domain/seeds.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/lib/domain/seeds.ts)

### External adapters

- Stripe: [`lib/stripe.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/lib/stripe.ts)
- Resend: [`lib/resend.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/lib/resend.ts)
- e-prescription: [`lib/prescriptions/adapter.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/lib/prescriptions/adapter.ts)

## Persistence strategy

El MVP funciona en `demo mode` con un dataset en memoria para permitir operación local inmediata. En paralelo incluye:

- SQL de Supabase para tablas reales.
- Cliente server-side de Supabase.
- Modelos con ids y relaciones ya alineados al esquema SQL.

## Security model

- Paciente sin cuenta.
- Seguimiento por enlace firmado y persistido.
- Portal interno con sesión HTTP-only firmada.
- Sin prescripción automática.
- Sin checkout de medicación.

## Important TODOs before production

- Sustituir store demo por repositorio Supabase persistente.
- Implementar control real de uploads clínicos en Storage.
- Añadir RLS/policies por rol.
- Añadir trazabilidad de consentimientos y audit logs persistentes.
- Completar integración real homologada de receta privada.
