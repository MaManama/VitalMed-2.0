import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PaymentAcknowledgementForm } from "@/components/payment-acknowledgement-form";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, CardContent } from "@/components/ui/card";
import { store } from "@/lib/domain/store";
import { formatCurrency } from "@/lib/utils";

export default async function PaymentPage({
  params
}: {
  params: Promise<{ paymentSessionId: string }>;
}) {
  const { paymentSessionId } = await params;
  const session = store.getPaymentSessionById(paymentSessionId);

  if (!session) {
    notFound();
  }

  return (
    <>
      <SiteHeader />
      <main className="container-shell py-10 lg:py-16">
        <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-[0.84fr_1.16fr]">
          <Card className="olive-panel overflow-hidden text-primary-foreground">
            <CardContent className="space-y-6 p-5 sm:p-6">
              <div className="relative h-[18rem] overflow-hidden rounded-[1.7rem] sm:h-[22rem]">
                <Image
                  src="/photos/man-support.png"
                  alt="Paciente sonriente durante el proceso de evaluación"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="space-y-3">
                <p className="section-kicker !text-primary-foreground/70">Pago de evaluación</p>
                <h1 className="text-4xl font-semibold tracking-[-0.05em]">Activa la revisión médica de tu caso.</h1>
                <p className="text-sm leading-7 text-primary-foreground/78">
                  Este paso activa la evaluación clínica. No estás comprando medicación ni una receta.
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5">
                <p className="text-sm text-primary-foreground/70">Importe</p>
                <p className="mt-2 text-5xl font-semibold tracking-[-0.05em]">{formatCurrency(session.amountCents)}</p>
                <p className="mt-3 text-sm text-primary-foreground/74">Consulta médica online para valoración clínica.</p>
              </div>
            </CardContent>
          </Card>

          <Card className="soft-panel border-white/70">
            <CardContent className="space-y-6 p-7 sm:p-8">
              <div className="space-y-3">
                <p className="section-kicker">Antes de continuar</p>
                <h2 className="text-4xl font-semibold tracking-[-0.05em]">Confirmación del modelo de pago.</h2>
              </div>

              <div className="grid gap-3">
                {[
                  "El pago corresponde a la evaluación médica del caso.",
                  "La prescripción, cuando proceda, depende exclusivamente del criterio médico.",
                  "No vendemos medicamentos.",
                  "La dispensación se realiza en farmacia."
                ].map((item) => (
                  <div key={item} className="rounded-[1.4rem] bg-white/70 px-4 py-4 text-sm leading-7 text-muted-foreground">
                    {item}
                  </div>
                ))}
              </div>

              <PaymentAcknowledgementForm paymentSessionId={paymentSessionId} />

              <p className="text-xs leading-6 text-muted-foreground">
                También podrás revisar el estado de tu caso desde tu{" "}
                <Link className="underline underline-offset-4" href="/">
                  enlace seguro
                </Link>{" "}
                cuando lo recibas por email.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
