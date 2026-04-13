import Image from "next/image";
import Link from "next/link";
import { PortalLoginForm } from "@/components/portal-login-form";
import { Card, CardContent } from "@/components/ui/card";
import { brand } from "@/lib/marketing-content";

export default function PortalAccessPage() {
  return (
    <main className="container-shell py-10 lg:py-16">
      <div className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
        <Card className="olive-panel overflow-hidden text-primary-foreground">
          <CardContent className="p-4 sm:p-5">
            <div className="relative h-[18rem] overflow-hidden rounded-[1.7rem] sm:h-[22rem]">
              <Image
                src="/photos/man-golden-glow.png"
                alt="Retrato editorial para acceso profesional"
                fill
                className="object-cover"
              />
            </div>
            <div className="space-y-4 px-2 pb-2 pt-5">
              <Link href="/" className="section-kicker !text-primary-foreground/70 underline underline-offset-4">
                Volver al sitio público
              </Link>
              <div>
                <p className="text-sm text-primary-foreground/70">{brand.name}</p>
                <h1 className="mt-2 text-4xl font-semibold tracking-[-0.05em]">Acceso a portal clínico y admin.</h1>
              </div>
              <p className="text-sm leading-7 text-primary-foreground/78">
                Área reservada para médicos verificados y administradores. La identidad visual se mantiene alineada con la experiencia pública, pero el acceso sigue siendo estrictamente interno.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-5">
          <Card className="soft-panel border-white/70">
            <CardContent className="space-y-5 p-7">
              <div className="space-y-2">
                <p className="section-kicker">Portal médico</p>
                <h2 className="text-3xl font-semibold tracking-[-0.05em]">Revisión clínica asíncrona</h2>
                <p className="text-sm leading-7 text-muted-foreground">
                  Demo: <span className="font-medium text-foreground">elena@clarasalud.demo</span> /{" "}
                  <span className="font-medium text-foreground">doctor123</span>
                </p>
              </div>
              <PortalLoginForm role="doctor" />
            </CardContent>
          </Card>

          <Card className="soft-panel border-white/70">
            <CardContent className="space-y-5 p-7">
              <div className="space-y-2">
                <p className="section-kicker">Portal admin</p>
                <h2 className="text-3xl font-semibold tracking-[-0.05em]">Operaciones y configuración</h2>
                <p className="text-sm leading-7 text-muted-foreground">
                  Demo: <span className="font-medium text-foreground">admin@clarasalud.demo</span> /{" "}
                  <span className="font-medium text-foreground">admin123</span>
                </p>
              </div>
              <PortalLoginForm role="admin" />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
