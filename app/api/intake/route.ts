import { NextResponse } from "next/server";
import { simpleIntakeSchema } from "@/lib/simple-intake";
import { IntakeStorageUnavailableError, saveSimpleIntakeSubmission } from "@/lib/simple-intake-server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const payload = {
      firstName: String(formData.get("firstName") ?? ""),
      lastName: String(formData.get("lastName") ?? ""),
      email: String(formData.get("email") ?? ""),
      mobilePhone: String(formData.get("mobilePhone") ?? ""),
      province: String(formData.get("province") ?? ""),
      preferredContactTime: String(formData.get("preferredContactTime") ?? ""),
      dateOfBirth: String(formData.get("dateOfBirth") ?? ""),
      sex: String(formData.get("sex") ?? ""),
      documentType: String(formData.get("documentType") ?? ""),
      documentNumber: String(formData.get("documentNumber") ?? ""),
      heightCm: Number(formData.get("heightCm") ?? 0),
      currentWeightKg: Number(formData.get("currentWeightKg") ?? 0),
      targetWeightKg: Number(formData.get("targetWeightKg") ?? 0),
      currentMedications: String(formData.get("currentMedications") ?? ""),
      allergies: String(formData.get("allergies") ?? ""),
      previousGlp1Use: String(formData.get("previousGlp1Use") ?? ""),
      previousWeightLossTreatments: String(formData.get("previousWeightLossTreatments") ?? ""),
      diabetesHistory: String(formData.get("diabetesHistory") ?? ""),
      hypertensionHistory: String(formData.get("hypertensionHistory") ?? ""),
      thyroidHistory: String(formData.get("thyroidHistory") ?? ""),
      pancreatitisHistory: String(formData.get("pancreatitisHistory") ?? ""),
      gallbladderHistory: String(formData.get("gallbladderHistory") ?? ""),
      kidneyDiseaseHistory: String(formData.get("kidneyDiseaseHistory") ?? ""),
      liverDiseaseHistory: String(formData.get("liverDiseaseHistory") ?? ""),
      giDiseaseHistory: String(formData.get("giDiseaseHistory") ?? ""),
      pregnancyStatus: String(formData.get("pregnancyStatus") ?? ""),
      breastfeedingStatus: String(formData.get("breastfeedingStatus") ?? ""),
      plansForPregnancy: String(formData.get("plansForPregnancy") ?? ""),
      recentLabWork: String(formData.get("recentLabWork") ?? ""),
      symptomsAndGoals: String(formData.get("symptomsAndGoals") ?? ""),
      medicalHistory: String(formData.get("medicalHistory") ?? ""),
      consentMedicalReview: String(formData.get("consentMedicalReview") ?? "false") === "true",
      consentPrivacy: String(formData.get("consentPrivacy") ?? "false") === "true",
      marketingConsent: String(formData.get("marketingConsent") ?? "false") === "true"
    };

    const parsed = simpleIntakeSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json({ error: "Revisa los campos obligatorios." }, { status: 400 });
    }

    const submission = await saveSimpleIntakeSubmission(parsed.data, {
      ipAddress: request.headers.get("x-forwarded-for") ?? "unknown",
      userAgent: request.headers.get("user-agent") ?? "unknown"
    });

    return NextResponse.json({
      redirectTo: `/gracias?id=${encodeURIComponent(submission.id)}`
    });
  } catch (error) {
    if (error instanceof IntakeStorageUnavailableError) {
      return NextResponse.json(
        { error: "El servicio no esta disponible en este momento. Intentalo de nuevo mas tarde." },
        { status: 503 }
      );
    }

    console.error(error);
    return NextResponse.json({ error: "No se pudo guardar el formulario." }, { status: 500 });
  }
}
