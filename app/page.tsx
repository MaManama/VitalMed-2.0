import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Stethoscope } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const heroPoints = [
  "Valoración orientada a GLP-1 con enfoque médico.",
  "Wegovy, Mounjaro y Saxenda pueden valorarse según el caso.",
  "No vendemos medicamentos ni prometemos receta."
];

const reasons = [
  {
    title: "Criterio médico real",
    copy: "Tu información se recoge para que una valoración posterior tenga más contexto clínico desde el principio."
  },
  {
    title: "Pensado para GLP-1",
    copy: "El formulario recoge peso, antecedentes, medicación, seguridad y factores relevantes para estos tratamientos."
  },
  {
    title: "Experiencia simple",
    copy: "Landing clara, un solo formulario y un flujo fácil de entender para el paciente."
  }
];

const glp1Basics = [
  "Los GLP-1 son tratamientos que pueden ayudar a controlar apetito, saciedad y adherencia cuando encajan clínicamente.",
  "No son para todo el mundo: embarazo, pancreatitis, ciertos problemas digestivos y otros antecedentes pueden cambiar la indicación.",
  "La decisión final nunca depende de un formulario solo. El contexto médico completo importa."
];

const whyVitalMed = [
  "Formulario diseñado para recopilar la información que más suele importar antes de valorar GLP-1.",
  "Lenguaje claro, sin promesas irreales y sin fricción innecesaria.",
  "Base preparada para crecer después hacia un flujo médico más completo."
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="container-shell py-8 lg:py-12">
        <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="space-y-6">
            <p className="section-kicker">GLP-1 para pérdida de peso</p>
            <h1 className="max-w-3xl text-5xl font-semibold leading-[0.95] tracking-[-0.06em] sm:text-6xl">
              Una forma más clara de empezar a valorar si un tratamiento GLP-1 puede encajar contigo.
            </h1>
            <p className="max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
              VitalMed recoge la información más relevante para una posible valoración posterior de tratamientos como
              Wegovy, Mounjaro o Saxenda. Todo con un lenguaje claro, un formulario cuidado y sin vender medicación en
              la web.
            </p>

            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/intake">
                  Empezar formulario
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {heroPoints.map((point) => (
                <div
                  key={point}
                  className="rounded-[1.4rem] bg-white/70 px-4 py-4 text-sm leading-7 text-muted-foreground shadow-[0_10px_30px_rgba(22,40,30,0.06)]"
                >
                  {point}
                </div>
              ))}
            </div>
          </div>

          <Card className="soft-panel overflow-hidden border-white/70">
            <CardContent className="p-3">
              <div className="relative h-[26rem] overflow-hidden rounded-[1.8rem] sm:h-[34rem]">
                <Image
                  src="/photos/woman-soft-light.png"
                  alt="Paciente en retrato editorial"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="py-10 lg:py-14">
          <div className="grid gap-4 md:grid-cols-3">
            {reasons.map((item) => (
              <Card key={item.title} className="soft-panel border-white/70">
                <CardContent className="space-y-3 p-6">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <p className="text-lg font-semibold">{item.title}</p>
                  </div>
                  <p className="text-sm leading-7 text-muted-foreground">{item.copy}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="grid gap-4 py-2 lg:grid-cols-[0.95fr_1.05fr]">
          <Card className="olive-panel text-primary-foreground">
            <CardContent className="space-y-4 p-7">
              <div className="flex items-center gap-3">
                <Stethoscope className="h-5 w-5" />
                <p className="section-kicker !text-primary-foreground/70">Qué son los GLP-1</p>
              </div>
              <h2 className="text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
                Tratamientos que pueden ayudar, pero que necesitan una indicación adecuada.
              </h2>
              <div className="space-y-3">
                {glp1Basics.map((item) => (
                  <p key={item} className="text-sm leading-7 text-primary-foreground/82">
                    {item}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="soft-panel border-white/70">
            <CardContent className="space-y-5 p-7">
              <div className="flex items-center gap-3 text-primary">
                <ShieldCheck className="h-5 w-5" />
                <p className="section-kicker">Por qué elegir VitalMed</p>
              </div>
              <h2 className="text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
                Un punto de entrada claro para pacientes que quieren orientación seria.
              </h2>
              <div className="space-y-3">
                {whyVitalMed.map((item) => (
                  <div key={item} className="rounded-[1.4rem] bg-white/70 px-4 py-4 text-sm leading-7 text-muted-foreground">
                    {item}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="py-10 lg:py-14">
          <Card className="soft-panel border-white/70">
            <CardContent className="grid gap-6 p-7 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
              <div className="space-y-4">
                <p className="section-kicker">Cómo funciona</p>
                <h2 className="text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
                  Primero entendemos tu caso. Después se puede valorar el siguiente paso.
                </h2>
                <div className="space-y-3 text-sm leading-7 text-muted-foreground">
                  <p>1. Rellenas un formulario pensado para una posible valoración de GLP-1.</p>
                  <p>2. Guardamos datos clínicamente relevantes como antecedentes, medicación y factores de seguridad.</p>
                  <p>3. No comprás ningún medicamento en esta web y no prometemos una receta.</p>
                </div>
              </div>

              <div className="space-y-3 rounded-[1.75rem] bg-white/75 p-5">
                <p className="text-sm font-semibold text-foreground">Importante</p>
                <p className="text-sm leading-7 text-muted-foreground">
                  No vendemos medicamentos. La prescripción, cuando proceda, depende exclusivamente del criterio
                  médico. Si se llegara a prescribir algo, la dispensación se realizaría en farmacia.
                </p>
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <Link href="/intake">Completar formulario</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
