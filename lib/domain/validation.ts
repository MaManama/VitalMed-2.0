import { medicationRulesSeed } from "@/lib/domain/config";
import { calculateBmi, textIncludesAny } from "@/lib/domain/helpers";
import { IntakeSubmission, MedicationCatalogItem, ValidationIssue } from "@/lib/domain/types";

export function validateIntakeForSubmission(input: IntakeSubmission): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const bmi = calculateBmi(input.heightCm, input.currentWeightKg);

  if (!input.identityDocumentNumber || input.identityDocumentType === "unknown") {
    issues.push({
      id: "identity_missing",
      category: "missing_identity_data",
      severity: "blocking",
      title: "Identidad incompleta",
      detail: "Falta identificación mínima para fases posteriores de receta privada.",
      recommendedOutcome: "more_information_required"
    });
  }

  if (!input.heightCm || !input.currentWeightKg || !bmi) {
    issues.push({
      id: "measurements_missing",
      category: "missing_clinical_data",
      severity: "blocking",
      title: "Medidas básicas incompletas",
      detail: "Faltan peso, talla o IMC calculable.",
      recommendedOutcome: "more_information_required"
    });
  }

  if (input.currentMedications.trim().length < 5) {
    issues.push({
      id: "med_list_incomplete",
      category: "missing_clinical_data",
      severity: "blocking",
      title: "Listado de medicación insuficiente",
      detail: "Debe revisarse la medicación concomitante antes de valoración médica.",
      recommendedOutcome: "more_information_required"
    });
  }

  medicationRulesSeed
    .filter((rule) => rule.active)
    .forEach((rule) => {
      const value = String(input[rule.triggerField as keyof IntakeSubmission] ?? "");
      const triggered = textIncludesAny(value, rule.triggerValues);
      if (triggered) {
        issues.push({
          id: rule.id,
          category: "red_flag_present",
          severity: "blocking",
          title: rule.name,
          detail: `${rule.description} TODO: confirmar sign-off médico/legal antes de producción.`,
          recommendedOutcome: mapRuleOutcome(rule.outcome)
        });
      }
    });

  return dedupeIssues(issues);
}

export function validateForPayment(intake: IntakeSubmission, issues: ValidationIssue[]) {
  const paymentIssues = [...issues];

  if (!intake.email || !intake.mobilePhone) {
    paymentIssues.push({
      id: "payment_contact_missing",
      category: "payment_required",
      severity: "blocking",
      title: "Datos de contacto insuficientes",
      detail: "No se puede emitir enlace de pago sin email y móvil.",
      recommendedOutcome: "block_payment"
    });
  }

  return dedupeIssues(paymentIssues);
}

export function validateBeforeDoctorApproval(
  intake: IntakeSubmission,
  medication: MedicationCatalogItem | null
) {
  const issues = validateIntakeForSubmission(intake);
  const bmi = calculateBmi(intake.heightCm, intake.currentWeightKg);

  if (!medication) {
    issues.push({
      id: "no_medication_selected",
      category: "indication_mismatch",
      severity: "blocking",
      title: "Sin medicamento seleccionado",
      detail: "No puede completarse la aprobación clínica sin selección explícita del medicamento.",
      recommendedOutcome: "more_information_required"
    });
    return dedupeIssues(issues);
  }

  if (!bmi) {
    return dedupeIssues(issues);
  }

  const hasComorbidity =
    textIncludesAny(intake.diabetesHistory, ["sí", "si", "prediabetes", "tipo"]) ||
    textIncludesAny(intake.hypertensionHistory, ["sí", "si", "tratamiento"]) ||
    textIncludesAny(intake.dyslipidemiaHistory, ["sí", "si", "hipercolester"]) ||
    textIncludesAny(intake.sleepApneaHistory, ["sí", "si", "cpap"]);

  if (bmi < 27) {
    issues.push({
      id: "bmi_below_threshold",
      category: "indication_mismatch",
      severity: "blocking",
      title: "IMC fuera de criterios habituales",
      detail: "El IMC informado no encaja con los criterios estándar de este flujo.",
      recommendedOutcome: "not_eligible_under_current_indication"
    });
  }

  if (bmi >= 27 && bmi < 30 && medication.comorbidityRequiredIfBmi27To30 && !hasComorbidity) {
    issues.push({
      id: "missing_comorbidity",
      category: "indication_mismatch",
      severity: "blocking",
      title: "Falta comorbilidad documentada",
      detail: "Para IMC entre 27 y 30 se requiere comorbilidad relevante documentada.",
      recommendedOutcome: "not_eligible_under_current_indication"
    });
  }

  return dedupeIssues(issues);
}

export function validatePrescriptionPayloadCompleteness(payload: Record<string, string | undefined>) {
  const requiredFields = [
    "patientFirstName",
    "patientSurnameOne",
    "patientDateOfBirth",
    "patientIdentityDocument",
    "activeIngredient",
    "dosage",
    "pharmaceuticalForm",
    "posology",
    "treatmentDuration",
    "prescriberFullName",
    "prescriberDirectContactDetails",
    "professionalAddressSpain",
    "qualification",
    "colegiadoNumber",
    "prescriptionDate",
    "patientInformationSheetOutput",
    "pharmacyRedemptionInstructions"
  ];

  const issues: ValidationIssue[] = requiredFields
    .filter((field) => !payload[field])
    .map((field) => ({
      id: `payload_${field}`,
      category: "prescription_payload_incomplete",
      severity: "blocking",
      title: "Payload de receta incompleto",
      detail: `Falta ${field} para remisión a proveedor externo.`,
      recommendedOutcome: "more_information_required"
    }));

  return dedupeIssues(issues);
}

export function validateCounselingChecklist(checklist: Record<string, boolean | string[]>) {
  const requiredBooleans = Object.entries(checklist)
    .filter(([key]) => key !== "productSpecificNotes")
    .filter(([, value]) => value !== true);

  return dedupeIssues(
    requiredBooleans.map(([key]) => ({
      id: `counseling_${key}`,
      category: "doctor_counseling_incomplete",
      severity: "blocking",
      title: "Counseling incompleto",
      detail: `Debe documentarse el punto de counseling ${key}.`,
      recommendedOutcome: "follow_up_needed"
    }))
  );
}

function dedupeIssues(issues: ValidationIssue[]) {
  return issues.filter(
    (issue, index) => issues.findIndex((candidate) => candidate.id === issue.id) === index
  );
}

function mapRuleOutcome(outcome: "decline" | "live_call_required" | "more_information_required") {
  switch (outcome) {
    case "decline":
      return "declined";
    case "live_call_required":
      return "live_call_required";
    default:
      return "more_information_required";
  }
}
