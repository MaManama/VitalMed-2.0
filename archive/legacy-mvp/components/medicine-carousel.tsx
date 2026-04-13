import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { medicineCarouselCards } from "@/lib/marketing-content";
import { cn } from "@/lib/utils";

interface MedicineCard {
  id: string;
  title: string;
  subtitle: string;
  descriptor: string;
  caveat: string;
  eyebrow: string;
  image: string;
  href: Route;
}

export function MedicineCarousel({
  cards = medicineCarouselCards,
  className
}: {
  cards?: MedicineCard[];
  className?: string;
}) {
  return (
    <div className={cn("space-y-6", className)}>
      <div className="max-w-3xl">
        <p className="section-kicker">Opciones GLP-1 valorables</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
          Tres opciones que el médico puede valorar.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
          Wegovy, Mounjaro y Saxenda se revisan según tu historia clínica, tus objetivos y la tolerancia esperada al tratamiento.
        </p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {cards.map((card) => (
          <Card key={card.id} className="soft-panel overflow-hidden border-white/70 bg-white/90">
            <div className="relative aspect-[4/3] overflow-hidden bg-[linear-gradient(180deg,#eef5ef_0%,#f5efe9_100%)]">
              <Image src={card.image} alt={card.title} fill className="object-cover" />
            </div>
            <CardContent className="space-y-4 pt-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary/70">{card.eyebrow}</p>
                <h3 className="mt-2 text-3xl font-semibold tracking-[-0.05em]">{card.title}</h3>
                <p className="mt-1 text-sm font-medium text-primary">{card.subtitle}</p>
              </div>
              <p className="text-sm leading-7 text-muted-foreground">{card.descriptor}</p>
              <div className="rounded-[1.4rem] bg-secondary/70 p-4 text-sm text-foreground">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <p>La idoneidad se decide tras la evaluación clínica.</p>
                </div>
              </div>
              <p className="text-xs leading-6 text-muted-foreground">{card.caveat}</p>
              <Button asChild className="w-full">
                <Link href={card.href}>
                  Comenzar evaluación
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
