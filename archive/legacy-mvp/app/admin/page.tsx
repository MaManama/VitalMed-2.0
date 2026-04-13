import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requirePortalSession } from "@/lib/auth/session";
import { store } from "@/lib/domain/store";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export default async function AdminPage() {
  try {
    await requirePortalSession("admin");
  } catch {
    redirect("/profesionales/acceso");
  }

  const data = store.getDataset();

  return (
    <PortalShell
      role="admin"
      title="Operaciones VitalMed"
      subtitle="Herramientas mínimas para piloto: asignación, pricing, catálogos, red flags, reembolsos y trazabilidad."
    >
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>Casos y estado</CardTitle>
            <CardDescription>Vista operativa de submissions, pagos y resultados clínicos.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Caso</TableHead>
                  <TableHead>Paciente</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Pago</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.cases.map((caseRecord) => {
                  const intake = data.intakeSubmissions.find((item) => item.id === caseRecord.intakeSubmissionId);
                  const doctor = caseRecord.assignedDoctorId ? data.doctors.find((item) => item.id === caseRecord.assignedDoctorId) : null;
                  const paymentSession = caseRecord.paymentSessionId ? data.paymentSessions.find((item) => item.id === caseRecord.paymentSessionId) : null;
                  return (
                    <TableRow key={caseRecord.id}>
                      <TableCell>{caseRecord.id}</TableCell>
                      <TableCell>{intake?.firstName} {intake?.lastName}</TableCell>
                      <TableCell><StatusBadge status={caseRecord.status} /></TableCell>
                      <TableCell>{doctor?.fullName ?? "Sin asignar"}</TableCell>
                      <TableCell>{paymentSession ? `${paymentSession.status} · ${formatCurrency(paymentSession.amountCents)}` : "N/D"}</TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-2">
                          <form action="/api/admin/assign-doctor" method="post" className="flex gap-2">
                            <input type="hidden" name="caseId" value={caseRecord.id} />
                            <select name="doctorId" defaultValue={doctor?.id ?? data.doctors[0]?.id} className="rounded-full border px-3 py-2 text-xs">
                              {data.doctors.filter((item) => !item.suspendedFromNewAssignments).map((item) => (
                                <option key={item.id} value={item.id}>
                                  {item.fullName}
                                </option>
                              ))}
                            </select>
                            <Button type="submit" variant="outline" size="sm">Asignar</Button>
                          </form>
                          {caseRecord.status === "awaiting_payment" ? (
                            <form action="/api/admin/send-payment-link" method="post">
                              <input type="hidden" name="caseId" value={caseRecord.id} />
                              <Button type="submit" variant="ghost" size="sm">Reenviar pago</Button>
                            </form>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuración activa</CardTitle>
              <CardDescription>Editable en la siguiente iteración con formularios completos.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <p>Precio actual: {formatCurrency(store.getActivePricing().amountCents)}</p>
              <p>Proveedor receta externa: {data.providerConfigs.find((item) => item.active)?.displayName}</p>
              <p>Medicamentos activos: {data.medicationCatalog.length}</p>
              <p>Reglas red flag: {data.medicationRules.length}</p>
              <p>Documentos legales activos: {data.legalDocumentVersions.filter((item) => item.active).length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Reembolsos</CardTitle>
              <CardDescription>Admin-issued refunds del pago de evaluación.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.payments.slice(0, 4).map((payment) => (
                <form key={payment.id} action="/api/admin/refunds" method="post" className="rounded-2xl border p-4">
                  <input type="hidden" name="paymentId" value={payment.id} />
                  <input type="hidden" name="amountCents" value={payment.amountCents} />
                  <input type="hidden" name="reason" value="Reembolso manual emitido por admin" />
                  <div className="flex items-center justify-between gap-4">
                    <div className="text-sm">
                      <p className="font-medium">{payment.id}</p>
                      <p className="text-muted-foreground">{formatCurrency(payment.amountCents)} · {payment.status}</p>
                    </div>
                    <Button type="submit" variant="outline" disabled={payment.status === "refunded"}>
                      {payment.status === "refunded" ? "Reembolsado" : "Emitir reembolso"}
                    </Button>
                  </div>
                </form>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Verificaciones y trazabilidad</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>Médicos verificados: {data.doctorVerifications.length}</p>
              <p>Notificaciones registradas: {data.notificationEvents.length}</p>
              <p>Eventos de receta: {data.prescriptionStatusEvents.length}</p>
              <p>Última actualización seed: {formatDateTime(data.cases[0]?.updatedAt ?? new Date().toISOString())}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Médicos y estado operativo</CardTitle>
              <CardDescription>Incluye suspensión para nuevas asignaciones.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {data.doctors.map((doctor) => (
                <div key={doctor.id} className="rounded-2xl border p-4">
                  <p className="font-medium">{doctor.fullName}</p>
                  <p className="text-muted-foreground">{doctor.specialty} · {doctor.colegiadoNumber}</p>
                  <p className="mt-1 text-muted-foreground">
                    {doctor.suspendedFromNewAssignments ? "Suspendido para nuevas asignaciones" : "Activo para nuevas asignaciones"}
                  </p>
                  <div className="mt-3 flex gap-2">
                    {!doctor.isVerified ? (
                      <form action="/api/admin/doctor-status" method="post">
                        <input type="hidden" name="doctorId" value={doctor.id} />
                        <input type="hidden" name="action" value="verify" />
                        <Button size="sm" variant="outline" type="submit">Verificar</Button>
                      </form>
                    ) : null}
                    <form action="/api/admin/doctor-status" method="post">
                      <input type="hidden" name="doctorId" value={doctor.id} />
                      <input type="hidden" name="action" value={doctor.suspendedFromNewAssignments ? "reactivate" : "suspend"} />
                      <Button size="sm" variant="outline" type="submit">
                        {doctor.suspendedFromNewAssignments ? "Reactivar" : "Suspender"}
                      </Button>
                    </form>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Catálogo de medicación</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            {data.medicationCatalog.map((item) => (
              <div key={item.id} className="rounded-2xl border p-4">
                <p className="font-medium text-foreground">{item.brandName}</p>
                <p>{item.activeIngredient}</p>
                <p className="mt-2">CIMA/AEMPS: {item.cimaUrl}</p>
                <p>eRx habilitado: {item.ePrescriptionEnabled ? "sí" : "no"}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Red flags configuradas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            {data.medicationRules.map((rule) => (
              <div key={rule.id} className="rounded-2xl border p-4">
                <p className="font-medium text-foreground">{rule.name}</p>
                <p>{rule.description}</p>
                <p className="mt-2">Outcome: {rule.outcome}</p>
                <p>TODO sign-off médico/legal: {rule.requiresMedicalLeadSignOff || rule.requiresLegalSignOff ? "sí" : "no"}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Legal y contenido</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            {data.legalDocumentVersions.filter((item) => item.active).map((doc) => (
                <div key={doc.id} className="rounded-2xl border p-4">
                  <p className="font-medium text-foreground">{doc.title}</p>
                  <p>Versión {doc.version}</p>
                  <p className="mt-2">{doc.content}</p>
                </div>
              ))}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Historial de notificaciones</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            {data.notificationEvents.slice(0, 10).map((event) => (
              <div key={event.id} className="rounded-2xl border p-4">
                <p className="font-medium text-foreground">{event.templateKey}</p>
                <p>{event.channel} · {event.recipient}</p>
                <p className="mt-1">{formatDateTime(event.createdAt)}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Audit logs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            {data.auditLogs.length === 0 ? (
              <p className="rounded-2xl bg-muted p-4">Sin audit logs persistidos en demo. TODO: conectar escritura completa en Supabase.</p>
            ) : (
              data.auditLogs.slice(0, 10).map((event) => (
                <div key={event.id} className="rounded-2xl border p-4">
                  <p className="font-medium text-foreground">{event.action}</p>
                  <p>{event.entityType} · {event.entityId}</p>
                  <p className="mt-1">{formatDateTime(event.createdAt)}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </PortalShell>
  );
}
