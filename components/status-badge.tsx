import { Badge } from "@/components/ui/badge";
import { CaseStatus } from "@/lib/domain/types";

const statusMap: Record<CaseStatus, { label: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  case_received: { label: "Caso recibido", variant: "outline" },
  awaiting_payment: { label: "Pendiente de pago", variant: "secondary" },
  under_medical_review: { label: "En revisión médica", variant: "default" },
  more_info_required: { label: "Más información", variant: "secondary" },
  live_call_required: { label: "Llamada requerida", variant: "secondary" },
  not_approved: { label: "No aprobado", variant: "destructive" },
  approved: { label: "Aprobado", variant: "default" },
  prescription_sent_externally: { label: "Receta enviada externamente", variant: "default" },
  ready_for_pharmacy_redemption: { label: "Lista para farmacia", variant: "default" },
  closed: { label: "Cerrado", variant: "outline" }
};

export function StatusBadge({ status }: { status: CaseStatus }) {
  const item = statusMap[status];
  return <Badge variant={item.variant}>{item.label}</Badge>;
}
