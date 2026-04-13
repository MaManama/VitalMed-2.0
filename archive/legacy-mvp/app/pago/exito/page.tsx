import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default async function PaymentSuccessPage({
  searchParams
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      <SiteHeader />
      <main className="container-shell py-16">
        <Card className="mx-auto max-w-3xl">
          <CardHeader>
            <CardTitle className="text-3xl">Pago confirmado</CardTitle>
            <CardDescription>Tu caso ha pasado a revisión médica asíncrona.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 text-sm text-muted-foreground">
            <p>Recibirás notificaciones por email y, si activas ese canal en el futuro, por SMS. Si el médico necesita aclaraciones, te lo indicaremos.</p>
            <p>Este servicio no sustituye la atención urgente.</p>
            <div className="flex gap-3">
              {params.token ? (
                <Button asChild>
                  <Link href={`/estado/${params.token}`}>Ver estado del caso</Link>
                </Button>
              ) : null}
              <Button asChild variant="outline">
                <Link href="/">Volver al inicio</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </>
  );
}
