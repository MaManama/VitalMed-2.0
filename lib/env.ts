export const env = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  appSecret: process.env.APP_SECRET ?? "clara-salud-demo-secret",
  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  fromEmail: process.env.FROM_EMAIL ?? "VitalMed <hola@clarasalud.demo>",
  dataProvider: process.env.DATA_PROVIDER ?? "demo",
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  allowLocalIntakeStorage: process.env.ALLOW_LOCAL_INTAKE_STORAGE === "true",
  localIntakeStoragePath: process.env.LOCAL_INTAKE_STORAGE_PATH ?? ""
};

export function isStripeConfigured() {
  return Boolean(env.stripeSecretKey);
}

export function isResendConfigured() {
  return Boolean(env.resendApiKey);
}

export function isSupabaseConfigured() {
  return Boolean(env.supabaseUrl && env.supabaseAnonKey);
}
