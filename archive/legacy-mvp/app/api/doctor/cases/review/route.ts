import { NextResponse } from "next/server";
import { requirePortalSession } from "@/lib/auth/session";
import { store } from "@/lib/domain/store";
import { validateBeforeDoctorApproval } from "@/lib/domain/validation";

function checked(value: FormDataEntryValue | null) {
  return value === "on";
}

export async function POST(request: Request) {
  try {
    const session = await requirePortalSession("doctor");
    const formData = await request.formData();
    const caseId = String(formData.get("caseId") ?? "");
    const outcome = String(formData.get("outcome") ?? "");
    const medicationId = String(formData.get("medicationId") ?? "");
    const note = String(formData.get("note") ?? "");
    const followUpPlan = String(formData.get("followUpPlan") ?? "");
    const rationale = String(formData.get("rationale") ?? "");

    const bundle = store.getCaseBundle(caseId);
    if (!bundle || !bundle.intake) {
      return NextResponse.redirect(new URL("/doctor/casos", request.url));
    }

    store.upsertDoctorChecklist(caseId, session.sub, {
      patientIdentityVerified: checked(formData.get("patientIdentityVerified")),
      ageConfirmed: checked(formData.get("ageConfirmed")),
      weightAndHeightReviewed: checked(formData.get("weightAndHeightReviewed")),
      bmiReviewed: checked(formData.get("bmiReviewed")),
      indicationReviewed: checked(formData.get("indicationReviewed")),
      comorbidityDocumentedIfRequired: checked(formData.get("comorbidityDocumentedIfRequired")),
      noObviousHardStop: checked(formData.get("noObviousHardStop")),
      medicationHistoryReviewed: checked(formData.get("medicationHistoryReviewed")),
      allergyHistoryReviewed: checked(formData.get("allergyHistoryReviewed")),
      pregnancyReviewed: checked(formData.get("pregnancyReviewed")),
      pancreatitisReviewed: checked(formData.get("pancreatitisReviewed")),
      gallbladderReviewed: checked(formData.get("gallbladderReviewed")),
      giDiseaseReviewed: checked(formData.get("giDiseaseReviewed")),
      diabetesReviewed: checked(formData.get("diabetesReviewed")),
      concomitantMedicationsReviewed: checked(formData.get("concomitantMedicationsReviewed")),
      adjunctLifestyleCounselingConfirmed: checked(formData.get("adjunctLifestyleCounselingConfirmed")),
      administrationCapabilityConfirmed: checked(formData.get("administrationCapabilityConfirmed")),
      followUpPlanDocumented: checked(formData.get("followUpPlanDocumented")),
      rationaleStructuredNote: `${rationale}\nPlan de seguimiento: ${followUpPlan}`,
      counselingChecklistCompleted: checked(formData.get("counselingChecklistCompleted")),
      completedAt: new Date().toISOString()
    });

    const medication = medicationId ? store.getMedicationById(medicationId) : null;
    const issues = validateBeforeDoctorApproval(bundle.intake, medication);

    let nextStatus = bundle.caseRecord.status;
    let nextNote = note || "Revisión actualizada.";
    if (outcome === "approved_for_prescription" && issues.length === 0) {
      nextStatus = "approved";
      nextNote = "Caso aprobado clínicamente. Pendiente de envío a receta privada externa.";
    } else if (outcome === "declined" || outcome === "not_eligible_under_current_indication") {
      nextStatus = "not_approved";
    } else if (outcome === "live_call_required") {
      nextStatus = "live_call_required";
    } else if (outcome === "more_information_required") {
      nextStatus = "more_info_required";
    }

    store.updateCaseStatus(caseId, nextStatus, "doctor", session.sub, nextNote);
    store.addDoctorNote({
      caseId,
      doctorId: session.sub,
      type:
        outcome === "live_call_required"
          ? "live_call_required"
          : outcome === "more_information_required"
            ? "more_info_request"
            : outcome === "declined"
              ? "decline"
              : "review",
      note: `${note}\n\nResultado: ${outcome}\nIncidencias: ${issues.map((item) => item.title).join(", ") || "ninguna"}`
    });

    return NextResponse.redirect(new URL(`/doctor/casos/${caseId}`, request.url), 303);
  } catch {
    return NextResponse.redirect(new URL("/profesionales/acceso", request.url), 303);
  }
}
