import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default async function SubmissionConfirmationPage({
  searchParams
}: {
  searchParams: Promise<{ paymentSessionId?: string; token?: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      <SiteHeader />
      <main className="container-shell py-10 lg:py-16">
        <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <Card className="olive-panel overflow-hidden text-primary-foreground">
            <CardContent className="p-4 sm:p-5">
              <div className="relative h-[20rem] overflow-hidden rounded-[1.7rem]">
                <Image
                  src="/photos/man-support.png"
                  alt="Paciente sonriente tras completar su solicitud"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="space-y-3 px-2 pb-2 pt-5">
                <p className="section-kicker !text-primary-foreground/70">Solicitud recibida</p>
                <h1 className="text-4xl font-semibold tracking-[-0.05em]">Ya hemos guardado tu caso.</h1>
                <p className="text-sm leading-7 text-primary-foreground/78">
                  El siguiente paso es activar la evaluación médica para que un médico independiente revise tu información.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="soft-panel border-white/70">
            <CardContent className="space-y-6 p-7 sm:p-8">
              <div className="space-y-3">
                <p className="section-kicker">Qué pasa ahora</p>
                <h2 className="text-4xl font-semibold tracking-[-0.05em]">Activa la revisión médica de tu caso.</h2>
              </div>

              <div className="grid gap-3">
                {[
                  "El pago corresponde a la evaluación médica del caso y no garantiza la emisión de una receta.",
                  "No vendemos medicamentos ni cobramos por una prescripción.",
                  "Si el médico considera que procede una prescripción, se tramitará por un flujo externo de receta privada.",
                  "La dispensación se realizará en farmacia."
                ].map((item) => (
                  <div key={item} className="rounded-[1.4rem] bg-white/70 px-4 py-4 text-sm leading-7 text-muted-foreground">
                    {item}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                {params.paymentSessionId ? (
                  <Button asChild size="lg">
                    <Link href={`/pago/${params.paymentSessionId}`}>Ir al pago</Link>
                  </Button>
                ) : null}
                {params.token ? (
                  <Button asChild variant="outline" size="lg">
                    <Link href={`/estado/${params.token}`}>Ver estado del caso</Link>
                  </Button>
                ) : null}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
