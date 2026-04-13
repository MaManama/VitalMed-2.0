import { redirect } from "next/navigation";
import Link from "next/link";
import { PortalShell } from "@/components/portal-shell";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { requirePortalSession } from "@/lib/auth/session";
import { store } from "@/lib/domain/store";
import { formatDateTime } from "@/lib/utils";

export default async function DoctorCasesPage() {
  let session;
  try {
    session = await requirePortalSession("doctor");
  } catch {
    redirect("/profesionales/acceso");
  }

  const cases = store.getDoctorCaseView(session.sub);

  return (
    <PortalShell
      role="doctor"
      title={`Casos asignados a ${session.name}`}
      subtitle="Inbox clínico asíncrono con checklist estructurado, notas y remisión a receta externa."
    >
      <Card>
        <CardHeader>
          <CardTitle>Inbox</CardTitle>
          <CardDescription>Solo se muestran tus casos asignados.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Paciente</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Provincia</TableHead>
                <TableHead>Última actualización</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {cases.map(({ caseRecord, intake }) => (
                <TableRow key={caseRecord.id}>
                  <TableCell>
                    {intake.firstName} {intake.lastName}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={caseRecord.status} />
                  </TableCell>
                  <TableCell>{intake.province}</TableCell>
                  <TableCell>{formatDateTime(caseRecord.updatedAt)}</TableCell>
                  <TableCell>
                    <Button size="sm" asChild>
                      <Link href={`/doctor/casos/${caseRecord.id}`}>Abrir caso</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PortalShell>
  );
}
