import { NextResponse } from "next/server";
import { requirePortalSession } from "@/lib/auth/session";
import { store } from "@/lib/domain/store";
import { validatePrescriptionPayloadCompleteness } from "@/lib/domain/validation";
import { getPrescriptionAdapter } from "@/lib/prescriptions/adapter";
import { sendStatusNotification } from "@/lib/notifications";
import { env } from "@/lib/env";

export async function POST(request: Request) {
  try {
    const session = await requirePortalSession("doctor");
    const formData = await request.formData();
    const caseId = String(formData.get("caseId") ?? "");
    const medicationId = String(formData.get("medicationId") ?? "");

    const bundle = store.getCaseBundle(caseId);
    if (!bundle || !bundle.intake || !bundle.doctor) {
      return NextResponse.redirect(new URL("/doctor/casos", request.url), 303);
    }

    const medication = store.getMedicationById(medicationId);
    if (!medication) {
      return NextResponse.redirect(new URL(`/doctor/casos/${caseId}`, request.url), 303);
    }

    const payload = {
      patientFirstName: bundle.intake.firstName,
      patientSurnameOne: bundle.intake.lastName,
      patientSurnameTwo: bundle.intake.secondSurname,
      patientDateOfBirth: bundle.intake.dateOfBirth,
      patientIdentityDocument: bundle.intake.identityDocumentNumber,
      activeIngredient: medication.activeIngredient,
      brandName: medication.brandName,
      dosage: medication.defaultDosage,
      pharmaceuticalForm: medication.pharmaceuticalForm,
      route: medication.route,
      packFormat: "1 pluma o formato estándar según criterio médico",
      quantityPacks: "1",
      posology: medication.defaultPosology,
      treatmentDuration: medication.treatmentDuration,
      prescriberFullName: bundle.doctor.fullName,
      prescriberDirectContactDetails: bundle.doctor.directContactDetails,
      professionalAddressSpain: bundle.doctor.professionalAddress,
      qualification: bundle.doctor.qualification,
      colegiadoNumber: bundle.doctor.colegiadoNumber,
      prescriptionDate: new Date().toISOString(),
      electronicSignatureMetadataPlaceholder: "TODO_external_provider_signature",
      patientInformationSheetOutput:
        "Información sobre motivo del tratamiento, escalado, administración, efectos GI, hidratación, pancreatitis, vesícula, embarazo/lactancia, urgencias y seguimiento.",
      brandSelectionJustification: medication.brandSelectionJustificationRequired ? "Biológico / continuidad asistencial." : undefined,
      externalProviderReference: undefined,
      pharmacyRedemptionInstructions:
        "La receta se tramita por proveedor externo. Presenta la referencia recibida en una farmacia de España."
    };

    const payloadIssues = validatePrescriptionPayloadCompleteness(payload);
    if (payloadIssues.length > 0) {
      return NextResponse.redirect(new URL(`/doctor/casos/${caseId}`, request.url), 303);
    }

    const adapter = getPrescriptionAdapter();
    const validation = await adapter.validatePrescriptionPayload(payload);
    if (!validation.valid) {
      return NextResponse.redirect(new URL(`/doctor/casos/${caseId}`, request.url), 303);
    }

    const providerResult = await adapter.createPrescription(payload);
    const prescription = store.createPrescriptionRequest({
      caseId,
      doctorId: session.sub,
      medicationId,
      status: providerResult.status,
      providerName: "Mock Private eRx",
      providerReference: providerResult.reference,
      patientDeliveryInstructions:
        "Recibirás o accederás a tu receta por el flujo externo. La dispensación se realiza en farmacia en España.",
      payload: {
        ...payload,
        externalProviderReference: providerResult.reference
      }
    });

    store.updateCaseStatus(caseId, "prescription_sent_externally", "doctor", session.sub, "Receta enviada a proveedor externo.");

    await sendStatusNotification({
      caseId,
      recipient: bundle.intake.email,
      templateKey: "prescription_sent",
      subject: "Tu receta ha sido enviada por el circuito externo",
      preview: "Puedes consultar el estado actualizado del caso.",
      body:
        "El médico ha enviado la solicitud de receta por el circuito externo. Recibirás acceso o referencia para redención en farmacia.",
      statusUrl: `${env.appUrl}/estado/${encodeURIComponent(bundle.statusLink?.token ?? "")}`
    });

    store.updatePrescriptionStatus(prescription.id, "delivered_to_patient", "Entrega al paciente registrada en flujo mock.");
    store.updateCaseStatus(caseId, "ready_for_pharmacy_redemption", "system", null, "Referencia lista para redención en farmacia.");

    return NextResponse.redirect(new URL(`/doctor/casos/${caseId}`, request.url), 303);
  } catch {
    return NextResponse.redirect(new URL("/profesionales/acceso", request.url), 303);
  }
}
