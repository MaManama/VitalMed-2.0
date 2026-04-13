import Image from "next/image";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { store } from "@/lib/domain/store";
import { formatDateTime } from "@/lib/utils";

const labelMap = {
  case_received: "Caso recibido",
  awaiting_payment: "Pendiente de pago",
  under_medical_review: "En revisión médica",
  more_info_required: "Más información requerida",
  live_call_required: "Llamada requerida",
  not_approved: "No aprobado",
  approved: "Aprobado",
  prescription_sent_externally: "Receta enviada externamente",
  ready_for_pharmacy_redemption: "Lista para farmacia",
  closed: "Cerrado"
} as const;

export default async function StatusPage({
  params
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const bundle = store.getCaseByStatusToken(token);

  if (!bundle || !bundle.caseRecord || !bundle.intake) {
    notFound();
  }

  const { caseRecord, intake, prescription } = bundle;
  const events = store
    .getDataset()
    .caseStatusEvents.filter((item) => item.caseId === caseRecord.id)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  return (
    <>
      <SiteHeader />
      <main className="container-shell py-10 lg:py-16">
        <div className="grid gap-5 lg:grid-cols-[0.88fr_1.12fr]">
          <div className="grid gap-5">
            <Card className="olive-panel overflow-hidden text-primary-foreground">
              <CardContent className="p-4 sm:p-5">
                <div className="relative h-[16rem] overflow-hidden rounded-[1.7rem] sm:h-[18rem]">
                  <Image
                    src="/photos/man-support.png"
                    alt="Paciente sonriente en seguimiento del caso"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="space-y-4 px-2 pb-2 pt-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="section-kicker !text-primary-foreground/70">Estado del caso</p>
                    <StatusBadge status={caseRecord.status} />
                  </div>
                  <h1 className="text-4xl font-semibold tracking-[-0.05em]">
                    {intake.firstName} {intake.lastName}
                  </h1>
                  <p className="text-sm leading-7 text-primary-foreground/78">{caseRecord.statusSummary}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="soft-panel border-white/70">
              <CardContent className="space-y-4 p-6">
                <div className="grid gap-4 text-sm text-muted-foreground sm:grid-cols-2">
                  <div className="rounded-[1.4rem] bg-white/70 px-4 py-4">
                    <p className="section-kicker">Última actualización</p>
                    <p className="mt-2 text-base font-medium text-foreground">{formatDateTime(caseRecord.updatedAt)}</p>
                  </div>
                  <div className="rounded-[1.4rem] bg-white/70 px-4 py-4">
                    <p className="section-kicker">Acceso</p>
                    <p className="mt-2 text-base font-medium text-foreground">Enlace seguro sin cuenta</p>
                  </div>
                </div>
                {prescription ? (
                  <div className="rounded-[1.5rem] border border-primary/15 bg-primary/5 p-5">
                    <p className="text-sm font-semibold text-primary">Indicaciones de farmacia</p>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">{prescription.patientDeliveryInstructions}</p>
                    <p className="mt-2 text-xs text-muted-foreground">La dispensación se realiza en farmacia.</p>
                  </div>
                ) : (
                  <div className="rounded-[1.5rem] bg-white/70 p-5 text-sm leading-7 text-muted-foreground">
                    Mostramos solo la información mínima necesaria para seguir tu caso sin exponer datos clínicos sensibles.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="soft-panel border-white/70">
            <CardContent className="space-y-5 p-7">
              <div className="space-y-3">
                <p className="section-kicker">Historial visible</p>
                <h2 className="text-4xl font-semibold tracking-[-0.05em]">Secuencia operativa del caso.</h2>
              </div>
              <div className="space-y-4">
                {events.map((event, index) => (
                  <div key={event.id} className="relative rounded-[1.5rem] bg-white/72 p-5">
                    {index < events.length - 1 ? (
                      <div className="absolute bottom-[-20px] left-7 top-[84px] w-px bg-border/70" />
                    ) : null}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex gap-4">
                        <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                          {String(events.length - index).padStart(2, "0")}
                        </div>
                        <div>
                          <p className="font-semibold">{labelMap[event.status]}</p>
                          {event.note ? <p className="mt-2 text-sm leading-7 text-muted-foreground">{event.note}</p> : null}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">{formatDateTime(event.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
