import Image from "next/image";
import { CheckCircle2 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { IntakeForm } from "@/components/intake-form";

export default function IntakePage() {
  return (
    <>
      <SiteHeader />
      <main className="container-shell py-8 lg:py-12">
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="olive-panel overflow-hidden rounded-[2rem] p-4 text-primary-foreground">
              <div className="relative h-[16rem] overflow-hidden rounded-[1.6rem] sm:h-[20rem]">
                <Image
                  src="/photos/woman-form-support.png"
                  alt="Retrato editorial"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="space-y-3 px-2 pb-2 pt-5">
                <p className="section-kicker !text-primary-foreground/70">Formulario</p>
                <h1 className="text-4xl font-semibold leading-tight tracking-[-0.05em]">
                  Cuéntanos tu caso para una posible valoración de GLP-1.
                </h1>
                <p className="text-sm leading-7 text-primary-foreground/78">
                  Hemos ampliado el formulario con la información que más suele importar antes de valorar tratamientos
                  como Wegovy, Mounjaro o Saxenda. Sigue siendo simple, pero mucho más útil clínicamente.
                </p>
              </div>
            </div>

            <div className="soft-panel space-y-3 rounded-[2rem] border border-white/70 p-4">
              {[
                "No necesitas crear cuenta.",
                "Recoge peso, seguridad, antecedentes y medicación.",
                "No garantiza receta ni supone compra de medicación."
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-[1.3rem] bg-white/70 px-4 py-4">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                  <p className="text-sm leading-7 text-muted-foreground">{item}</p>
                </div>
              ))}
            </div>
          </aside>

          <div className="soft-panel rounded-[2rem] border border-white/70 p-4 sm:p-6 lg:p-8">
            <IntakeForm />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
