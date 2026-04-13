import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default async function ThankYouPage({
  searchParams
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      <SiteHeader />
      <main className="container-shell py-10 lg:py-16">
        <Card className="mx-auto max-w-3xl soft-panel border-white/70">
          <CardContent className="space-y-6 p-8 sm:p-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="space-y-3">
              <p className="section-kicker">Formulario recibido</p>
              <h1 className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">Ya hemos guardado tu solicitud.</h1>
              <p className="text-base leading-8 text-muted-foreground">
                Gracias. El formulario ya está guardado y el equipo puede revisarlo después.
              </p>
              {params.id ? (
                <p className="text-sm text-muted-foreground">
                  Referencia: <span className="font-medium text-foreground">{params.id}</span>
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/">Volver a la portada</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/intake">Enviar otro formulario</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </>
  );
}
