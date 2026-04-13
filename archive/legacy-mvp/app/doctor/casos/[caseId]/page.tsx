import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { requirePortalSession } from "@/lib/auth/session";
import { store } from "@/lib/domain/store";
import { validateBeforeDoctorApproval } from "@/lib/domain/validation";
import { formatDateTime } from "@/lib/utils";

export default async function DoctorCasePage({
  params
}: {
  params: Promise<{ caseId: string }>;
}) {
  try {
    await requirePortalSession("doctor");
  } catch {
    redirect("/profesionales/acceso");
  }

  const { caseId } = await params;
  const bundle = store.getCaseBundle(caseId);
  if (!bundle || !bundle.intake) {
    redirect("/doctor/casos");
  }

  const issues = validateBeforeDoctorApproval(bundle.intake, bundle.prescription ? store.getMedicationById(bundle.prescription.medicationId) : null);

  return (
    <PortalShell role="doctor" title={`Caso ${caseId}`} subtitle="Revisión estructurada, criterio médico final y remisión externa de receta cuando proceda.">
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle>
                  {bundle.intake.firstName} {bundle.intake.lastName}
                </CardTitle>
                <CardDescription>{bundle.intake.email} · {bundle.intake.mobilePhone}</CardDescription>
              </div>
              <StatusBadge status={bundle.caseRecord.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <dl className="grid gap-4 text-sm md:grid-cols-2">
              <Info label="Fecha de nacimiento" value={bundle.intake.dateOfBirth} />
              <Info label="Provincia" value={bundle.intake.province} />
              <Info label="Altura / peso" value={`${bundle.intake.heightCm} cm / ${bundle.intake.currentWeightKg} kg`} />
              <Info label="IMC" value={String(bundle.intake.bmi ?? "N/D")} />
              <Info label="Documento" value={`${bundle.intake.identityDocumentType.toUpperCase()} ${bundle.intake.identityDocumentNumber}`} />
              <Info label="Franja contacto" value={bundle.intake.preferredContactTime} />
            </dl>
            <LongInfo label="Objetivos y síntomas" value={bundle.intake.symptomsAndGoals} />
            <LongInfo label="Medicaciones actuales" value={bundle.intake.currentMedications} />
            <LongInfo label="Alergias" value={bundle.intake.allergies} />
            <LongInfo label="Riesgos relevantes" value={[bundle.intake.pregnancyStatus, bundle.intake.breastfeedingStatus, bundle.intake.pancreatitisHistory, bundle.intake.gastroparesisHistory, bundle.intake.highRiskSymptoms].join(" · ")} />
            <LongInfo label="Eventos del caso" value={bundle.statusEvents.map((event) => `${formatDateTime(event.createdAt)}: ${event.note ?? event.status}`).join("\n")} />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Checklist obligatorio del médico</CardTitle>
              <CardDescription>Protocol-guided, never protocol-forced. TODO: sign-off médico/legal antes de producción.</CardDescription>
            </CardHeader>
            <CardContent>
              <form action="/api/doctor/cases/review" method="post" className="space-y-5">
                <input type="hidden" name="caseId" value={caseId} />
                <div className="grid gap-3 md:grid-cols-2">
                  {[
                    ["patientIdentityVerified", "Identidad suficientemente verificada"],
                    ["ageConfirmed", "Edad confirmada"],
                    ["weightAndHeightReviewed", "Peso y talla revisados"],
                    ["bmiReviewed", "IMC revisado"],
                    ["indicationReviewed", "Indicación revisada"],
                    ["comorbidityDocumentedIfRequired", "Comorbilidad documentada si procede"],
                    ["noObviousHardStop", "Sin hard-stop evidente"],
                    ["medicationHistoryReviewed", "Historia farmacológica revisada"],
                    ["allergyHistoryReviewed", "Alergias revisadas"],
                    ["pregnancyReviewed", "Embarazo/lactancia/planificación revisados"],
                    ["pancreatitisReviewed", "Pancreatitis revisada"],
                    ["gallbladderReviewed", "Vesícula revisada"],
                    ["giDiseaseReviewed", "GI/gastroparesia revisadas"],
                    ["diabetesReviewed", "Contexto diabético revisado"],
                    ["concomitantMedicationsReviewed", "Interacciones prácticas revisadas"],
                    ["adjunctLifestyleCounselingConfirmed", "Adjunto a dieta y ejercicio explicado"],
                    ["administrationCapabilityConfirmed", "Capacidad de autoinyección revisada"],
                    ["followUpPlanDocumented", "Plan de seguimiento documentado"],
                    ["counselingChecklistCompleted", "Counseling completo registrado"]
                  ].map(([name, label]) => (
                    <label key={name} className="flex items-start gap-3 rounded-2xl border p-3 text-sm">
                      <input type="checkbox" name={name} defaultChecked />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Resultado</Label>
                    <select
                      name="outcome"
                      defaultValue={bundle.caseRecord.latestDoctorOutcome ?? "more_information_required"}
                      className="flex h-11 w-full rounded-2xl border border-input bg-background px-4 py-2 text-sm"
                    >
                      <option value="approved_for_prescription">Aprobado para receta</option>
                      <option value="declined">Declinado</option>
                      <option value="more_information_required">Más información</option>
                      <option value="live_call_required">Llamada requerida</option>
                      <option value="not_eligible_under_current_indication">No elegible</option>
                      <option value="referred_to_other_care">Derivar a otra atención</option>
                      <option value="follow_up_needed">Seguimiento</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Medicamento orientativo</Label>
                    <select
                      name="medicationId"
                      defaultValue={bundle.prescription?.medicationId ?? "med-wegovy"}
                      className="flex h-11 w-full rounded-2xl border border-input bg-background px-4 py-2 text-sm"
                    >
                      {store.getMedicationCatalog().map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.brandName} ({item.activeIngredient})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Racional clínico estructurado</Label>
                  <Textarea name="rationale" defaultValue={bundle.checklist?.rationaleStructuredNote ?? ""} />
                </div>
                <div className="space-y-2">
                  <Label>Plan de seguimiento</Label>
                  <Input name="followUpPlan" defaultValue="Revisión clínica y de tolerancia a las 4 semanas." />
                </div>
                <div className="space-y-2">
                  <Label>Nota visible en auditoría</Label>
                  <Textarea name="note" defaultValue="Revisión actualizada por el médico responsable." />
                </div>
                <Button type="submit">Guardar revisión</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Incidencias detectadas por reglas</CardTitle>
              <CardDescription>Orientan la revisión; no sustituyen la decisión clínica.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {issues.length === 0 ? (
                <p className="rounded-2xl bg-primary/5 p-4 text-primary">Sin incidencias bloqueantes calculadas en este momento.</p>
              ) : (
                issues.map((issue) => (
                  <div key={issue.id} className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4">
                    <p className="font-medium text-destructive">{issue.title}</p>
                    <p className="mt-2 text-muted-foreground">{issue.detail}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Receta externa</CardTitle>
              <CardDescription>
                La plataforma no emite por sí misma la receta legal. Este botón usa el adaptador externo configurado.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form action="/api/doctor/cases/prescription" method="post" className="space-y-4">
                <input type="hidden" name="caseId" value={caseId} />
                <div className="space-y-2">
                  <Label>Medicamento</Label>
                  <select name="medicationId" defaultValue={bundle.prescription?.medicationId ?? "med-wegovy"} className="flex h-11 w-full rounded-2xl border border-input bg-background px-4 py-2 text-sm">
                    {store.getMedicationCatalog().map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.brandName} · {item.approvedIndicationSummary}
                      </option>
                    ))}
                  </select>
                </div>
                <Button type="submit">Enviar a e-prescripción externa</Button>
              </form>
              {bundle.prescription ? (
                <div className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
                  <p>Estado actual: {bundle.prescription.status}</p>
                  <p>Referencia proveedor: {bundle.prescription.providerReference ?? "pendiente"}</p>
                  <p className="mt-2">{bundle.prescription.patientDeliveryInstructions}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </PortalShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-muted p-4">
      <dt className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</dt>
      <dd className="mt-2 font-medium">{value}</dd>
    </div>
  );
}

function LongInfo({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <p className="mt-2 whitespace-pre-line text-sm">{value}</p>
    </div>
  );
}
