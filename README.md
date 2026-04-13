# VitalMed MVP

MVP en Next.js 15 para España de una plataforma form-first, async-review y doctor-routed para valoración médica de control de peso.

## Qué incluye

- Landing pública en español con disclaimers de España-safe.
- Funnel sin cuenta de paciente: landing -> intake -> confirmación -> pago -> estado por enlace firmado.
- Pago previo a revisión médica para `Evaluación médica del caso`.
- Portal médico con checklist obligatorio, notas, outcomes y remisión a receta externa.
- Portal admin con operaciones básicas, catálogo, red flags, legal docs, reembolsos y trazabilidad demo.
- Adaptador de receta electrónica externa con implementación `mock` y scaffold real.
- Seeds demo para 1 admin, 2 médicos, 12 casos y 3 medicamentos.
- SQL inicial de Supabase para migrar a Postgres.

## Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style components vendored in repo
- Supabase Postgres + Storage scaffolding
- Stripe
- Resend
- Vercel-ready deployment

## Quick Start

1. Instala Node.js 20+ y npm.
2. Instala dependencias:

```bash
npm install
```

3. Crea `.env.local`:

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
APP_SECRET=replace-with-long-random-secret

# Optional demo-to-real switches
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ALLOW_LOCAL_INTAKE_STORAGE=false
LOCAL_INTAKE_STORAGE_PATH=

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
RESEND_API_KEY=
FROM_EMAIL="VitalMed <hola@tu-dominio.es>"
```

4. Ejecuta el proyecto:

```bash
npm run dev
```

Si no configuras Supabase, el formulario no persistira datos por defecto. Solo habilita `ALLOW_LOCAL_INTAKE_STORAGE=true` para desarrollo local controlado, y guarda el archivo fuera del repo con `LOCAL_INTAKE_STORAGE_PATH`.

5. Accesos demo:

- Médico: `elena@clarasalud.demo` / `doctor123`
- Médico: `javier@clarasalud.demo` / `doctor123`
- Admin: `admin@clarasalud.demo` / `admin123`

## Demo Mode

Por defecto el MVP usa un dataset en memoria desde [`lib/domain/seeds.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/lib/domain/seeds.ts). Esto permite arrancar el producto sin infraestructura adicional mientras se termina la capa Supabase.

## Migración a Supabase

1. Ejecuta el SQL de [`supabase/migrations/202604090001_init.sql`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/supabase/migrations/202604090001_init.sql).
2. Crea bucket(s) de Storage para uploads clínicos.
3. Sustituye gradualmente el store demo por queries reales desde [`lib/supabase/server.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/lib/supabase/server.ts).
4. Añade RLS y policies por rol interno.

## Estructura

```text
app/
  api/
  intake/
  pago/
  estado/
  doctor/
  admin/
components/
emails/
lib/
  auth/
  domain/
  prescriptions/
  supabase/
docs/
supabase/migrations/
```

## Documentación

- [`docs/architecture.md`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/docs/architecture.md)
- [`docs/business-bible.md`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/docs/business-bible.md)
- [`docs/payment-model.md`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/docs/payment-model.md)
- [`docs/e-prescription-funnel.md`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/docs/e-prescription-funnel.md)
- [`docs/doctor-validation-checklist.md`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/docs/doctor-validation-checklist.md)
- [`docs/compliance-assumptions-spain.md`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/docs/compliance-assumptions-spain.md)
- [`docs/launch-checklist-spain.md`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/docs/launch-checklist-spain.md)
