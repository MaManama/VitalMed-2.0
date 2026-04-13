import { hashPassword } from "@/lib/auth/password";
import { defaultPricingConfig, medicationCatalogSeed, medicationRulesSeed, providerConfigs } from "@/lib/domain/config";
import { calculateBmi } from "@/lib/domain/helpers";
import { AppDataset, CaseRecord, IntakeSubmission, LegalDocumentVersion, PatientStatusLink } from "@/lib/domain/types";

const now = "2026-04-09T09:00:00.000Z";

const legalDocumentVersions: LegalDocumentVersion[] = [
  {
    id: "legal-privacy-v1",
    documentKey: "privacy_notice",
    version: "2026.04",
    language: "es-ES",
    title: "Información de privacidad",
    content:
      "Tratamos tus datos para gestionar la valoración médica del caso, la coordinación asistencial y las obligaciones legales aplicables. TODO: completar con asesoría legal española.",
    publishedAt: now,
    active: true
  },
  {
    id: "legal-medical-v1",
    documentKey: "medical_review_consent",
    version: "2026.04",
    language: "es-ES",
    title: "Consentimiento para valoración médica",
    content:
      "Aceptas que un médico independiente revise tu caso de forma asíncrona y que pueda solicitar más información o llamada en directo antes de tomar una decisión clínica.",
    publishedAt: now,
    active: true
  },
  {
    id: "legal-marketing-v1",
    documentKey: "marketing_consent",
    version: "2026.04",
    language: "es-ES",
    title: "Consentimiento comercial",
    content: "Autorizas comunicaciones comerciales opcionales. No afecta a la atención clínica.",
    publishedAt: now,
    active: true
  },
  {
    id: "legal-payment-v1",
    documentKey: "payment_acknowledgement",
    version: "2026.04",
    language: "es-ES",
    title: "Reconocimiento de pago",
    content:
      "Entiendo que el pago corresponde a la evaluación médica y no garantiza la emisión de una receta.",
    publishedAt: now,
    active: true
  },
  {
    id: "legal-refund-v1",
    documentKey: "refund_policy",
    version: "2026.04",
    language: "es-ES",
    title: "Política de reembolsos",
    content:
      "Marcador MVP. TODO: definir política final con asesoría legal, incluyendo supuestos de devolución antes o después del inicio de la revisión.",
    publishedAt: now,
    active: true
  },
  {
    id: "legal-noshow-v1",
    documentKey: "no_show_policy",
    version: "2026.04",
    language: "es-ES",
    title: "Política de no comparecencia",
    content:
      "Marcador MVP. TODO: definir política final cuando una llamada clínica sea necesaria y no pueda completarse.",
    publishedAt: now,
    active: true
  }
];

function makeIntake(index: number, overrides: Partial<IntakeSubmission> = {}): IntakeSubmission {
  const baseWeight = 92 + index;
  const height = 168 + (index % 8);

  return {
    id: `intake_${index}`,
    leadId: `lead_${index}`,
    createdAt: now,
    updatedAt: now,
    locale: "es-ES",
    firstName: `Paciente${index}`,
    lastName: `Demo${index}`,
    secondSurname: "García",
    mobilePhone: `6001001${String(index).padStart(2, "0")}`,
    email: `paciente${index}@clarasalud.demo`,
    dateOfBirth: `198${index % 10}-05-14`,
    sex: index % 2 === 0 ? "female" : "male",
    heightCm: height,
    currentWeightKg: baseWeight,
    targetWeightKg: 75,
    bmi: calculateBmi(height, baseWeight),
    province: "Madrid",
    preferredContactTime: "17:00-20:00",
    identityDocumentType: "dni",
    identityDocumentNumber: `0000000${index}X`,
    identityDocumentExplanationAccepted: true,
    currentMedications: "Anticonceptivo oral. Omeprazol ocasional.",
    allergies: "Sin alergias medicamentosas conocidas.",
    previousGlp1Use: "No",
    previousWeightLossTreatments: "Dieta, ejercicio, seguimiento nutricional.",
    diabetesHistory: index % 4 === 0 ? "Prediabetes" : "No",
    hypertensionHistory: index % 3 === 0 ? "Sí, tratada" : "No",
    dyslipidemiaHistory: index % 5 === 0 ? "Sí" : "No",
    cardiovascularHistory: "No",
    sleepApneaHistory: index % 6 === 0 ? "Sí, CPAP" : "No",
    thyroidHistory: "Hipotiroidismo controlado" as string,
    pancreatitisHistory: "No",
    gallbladderHistory: "No",
    kidneyDiseaseHistory: "No",
    liverDiseaseHistory: "No",
    severeGastrointestinalDiseaseHistory: "No",
    gastroparesisHistory: "No",
    eatingDisorderHistory: "No",
    pregnancyStatus: "not_pregnant",
    breastfeedingStatus: "no",
    plansForPregnancy: "later",
    symptomsAndGoals:
      "Me cuesta controlar el apetito, hago ejercicio 3 veces por semana y quiero mejorar mi peso con seguimiento médico serio.",
    hasRecentLabWork: "yes",
    highRiskSymptoms: "No",
    optionalReports: [],
    emergencyContactName: "Contacto Demo",
    emergencyContactPhone: "600900900",
    marketingConsent: index % 2 === 0,
    ...overrides
  };
}

const intakes = [
  makeIntake(1),
  makeIntake(2),
  makeIntake(3, { highRiskSymptoms: "Dolor torácico con esfuerzo reciente" }),
  makeIntake(4, { pregnancyStatus: "pregnant", plansForPregnancy: "within_2_months" }),
  makeIntake(5, { currentMedications: "No recuerdo bien mis tratamientos actuales" }),
  makeIntake(6, { gastroparesisHistory: "Sí, diagnosticada" }),
  makeIntake(7),
  makeIntake(8),
  makeIntake(9),
  makeIntake(10, { currentWeightKg: 76, heightCm: 171, bmi: calculateBmi(171, 76) }),
  makeIntake(11),
  makeIntake(12)
];

const cases: CaseRecord[] = [
  {
    id: "case_1",
    leadId: "lead_1",
    intakeSubmissionId: "intake_1",
    assignedDoctorId: "doctor_1",
    status: "under_medical_review",
    paymentRequired: true,
    paymentCompletedAt: now,
    paymentSessionId: "pay_session_1",
    statusLinkId: "status_1",
    validationIssues: [],
    createdAt: now,
    updatedAt: now,
    latestDoctorOutcome: null,
    statusSummary: "Caso pagado y en revisión médica."
  },
  {
    id: "case_2",
    leadId: "lead_2",
    intakeSubmissionId: "intake_2",
    assignedDoctorId: "doctor_2",
    status: "awaiting_payment",
    paymentRequired: true,
    paymentCompletedAt: null,
    paymentSessionId: "pay_session_2",
    statusLinkId: "status_2",
    validationIssues: [],
    createdAt: now,
    updatedAt: now,
    latestDoctorOutcome: null,
    statusSummary: "Esperando pago de evaluación médica."
  },
  {
    id: "case_3",
    leadId: "lead_3",
    intakeSubmissionId: "intake_3",
    assignedDoctorId: "doctor_1",
    status: "live_call_required",
    paymentRequired: true,
    paymentCompletedAt: now,
    paymentSessionId: "pay_session_3",
    statusLinkId: "status_3",
    validationIssues: [],
    createdAt: now,
    updatedAt: now,
    latestDoctorOutcome: "live_call_required",
    statusSummary: "El médico requiere aclaración síncrona por síntoma de alarma."
  },
  {
    id: "case_4",
    leadId: "lead_4",
    intakeSubmissionId: "intake_4",
    assignedDoctorId: "doctor_2",
    status: "not_approved",
    paymentRequired: true,
    paymentCompletedAt: now,
    paymentSessionId: "pay_session_4",
    statusLinkId: "status_4",
    validationIssues: [],
    createdAt: now,
    updatedAt: now,
    latestDoctorOutcome: "declined",
    statusSummary: "Caso no aprobado por motivo clínico actual."
  },
  {
    id: "case_5",
    leadId: "lead_5",
    intakeSubmissionId: "intake_5",
    assignedDoctorId: "doctor_1",
    status: "more_info_required",
    paymentRequired: true,
    paymentCompletedAt: now,
    paymentSessionId: "pay_session_5",
    statusLinkId: "status_5",
    validationIssues: [],
    createdAt: now,
    updatedAt: now,
    latestDoctorOutcome: "more_information_required",
    statusSummary: "Se necesita ampliar historia farmacológica."
  },
  {
    id: "case_6",
    leadId: "lead_6",
    intakeSubmissionId: "intake_6",
    assignedDoctorId: "doctor_2",
    status: "not_approved",
    paymentRequired: true,
    paymentCompletedAt: now,
    paymentSessionId: "pay_session_6",
    statusLinkId: "status_6",
    validationIssues: [],
    createdAt: now,
    updatedAt: now,
    latestDoctorOutcome: "not_eligible_under_current_indication",
    statusSummary: "No elegible bajo la indicación actual."
  },
  {
    id: "case_7",
    leadId: "lead_7",
    intakeSubmissionId: "intake_7",
    assignedDoctorId: "doctor_1",
    status: "approved",
    paymentRequired: true,
    paymentCompletedAt: now,
    paymentSessionId: "pay_session_7",
    statusLinkId: "status_7",
    validationIssues: [],
    createdAt: now,
    updatedAt: now,
    latestDoctorOutcome: "approved_for_prescription",
    statusSummary: "Aprobado clínicamente y pendiente de remisión externa."
  },
  {
    id: "case_8",
    leadId: "lead_8",
    intakeSubmissionId: "intake_8",
    assignedDoctorId: "doctor_2",
    status: "prescription_sent_externally",
    paymentRequired: true,
    paymentCompletedAt: now,
    paymentSessionId: "pay_session_8",
    statusLinkId: "status_8",
    validationIssues: [],
    createdAt: now,
    updatedAt: now,
    latestDoctorOutcome: "approved_for_prescription",
    statusSummary: "Receta enviada por circuito externo."
  },
  {
    id: "case_9",
    leadId: "lead_9",
    intakeSubmissionId: "intake_9",
    assignedDoctorId: "doctor_1",
    status: "ready_for_pharmacy_redemption",
    paymentRequired: true,
    paymentCompletedAt: now,
    paymentSessionId: "pay_session_9",
    statusLinkId: "status_9",
    validationIssues: [],
    createdAt: now,
    updatedAt: now,
    latestDoctorOutcome: "approved_for_prescription",
    statusSummary: "Paciente ya puede redimir en farmacia."
  },
  {
    id: "case_10",
    leadId: "lead_10",
    intakeSubmissionId: "intake_10",
    assignedDoctorId: "doctor_2",
    status: "closed",
    paymentRequired: true,
    paymentCompletedAt: now,
    paymentSessionId: "pay_session_10",
    statusLinkId: "status_10",
    validationIssues: [],
    createdAt: now,
    updatedAt: now,
    latestDoctorOutcome: "follow_up_needed",
    statusSummary: "Caso cerrado tras revisión inicial."
  },
  {
    id: "case_11",
    leadId: "lead_11",
    intakeSubmissionId: "intake_11",
    assignedDoctorId: null,
    status: "case_received",
    paymentRequired: true,
    paymentCompletedAt: null,
    paymentSessionId: "pay_session_11",
    statusLinkId: "status_11",
    validationIssues: [],
    createdAt: now,
    updatedAt: now,
    latestDoctorOutcome: null,
    statusSummary: "Caso recibido y pendiente de siguiente paso."
  },
  {
    id: "case_12",
    leadId: "lead_12",
    intakeSubmissionId: "intake_12",
    assignedDoctorId: "doctor_1",
    status: "approved",
    paymentRequired: true,
    paymentCompletedAt: now,
    paymentSessionId: "pay_session_12",
    statusLinkId: "status_12",
    validationIssues: [],
    createdAt: now,
    updatedAt: now,
    latestDoctorOutcome: "approved_for_prescription",
    statusSummary: "Aprobado y pendiente de envío externo."
  }
];

const statusLinks: PatientStatusLink[] = cases.map((item) => ({
  id: item.statusLinkId,
  caseId: item.id,
  token: `demo-status-token-${item.id}`,
  expiresAt: "2027-04-09T09:00:00.000Z",
  lastAccessedAt: null
}));

export const demoDataset: AppDataset = {
  leads: intakes.map((item, index) => ({
    id: `lead_${index + 1}`,
    createdAt: now,
    email: item.email,
    firstName: item.firstName,
    lastName: item.lastName,
    phone: item.mobilePhone,
    source: "landing-page",
    utmSource: "demo",
    utmCampaign: "launch"
  })),
  intakeSubmissions: intakes,
  consentRecords: [],
  legalDocumentVersions,
  marketingConsents: intakes.map((item) => ({
    id: `marketing_${item.id}`,
    intakeSubmissionId: item.id,
    consented: item.marketingConsent,
    consentedAt: item.marketingConsent ? now : null,
    versionId: "legal-marketing-v1"
  })),
  uploadedDocuments: [],
  cases,
  caseStatusEvents: cases.map((item) => ({
    id: `event_${item.id}`,
    caseId: item.id,
    status: item.status,
    createdAt: now,
    actorType: "system",
    note: item.statusSummary
  })),
  paymentSessions: cases.map((item, index) => ({
    id: `pay_session_${index + 1}`,
    caseId: item.id,
    intakeSubmissionId: item.intakeSubmissionId,
    stripeSessionId: null,
    amountCents: defaultPricingConfig.amountCents,
    currency: "EUR",
    status: item.paymentCompletedAt ? "paid" : "pending",
    acknowledgementAccepted: true,
    createdAt: now,
    paidAt: item.paymentCompletedAt,
    invoiceNumber: `CS-2026-${1000 + index}`
  })),
  payments: cases
    .filter((item) => item.paymentCompletedAt)
    .map((item, index) => ({
      id: `payment_${index + 1}`,
      paymentSessionId: item.paymentSessionId!,
      caseId: item.id,
      amountCents: defaultPricingConfig.amountCents,
      currency: "EUR",
      provider: "demo",
      providerReference: `demo-pay-${item.id}`,
      status: "paid",
      createdAt: now
    })),
  refunds: [],
  doctors: [
    {
      id: "doctor_1",
      fullName: "Dra. Elena Martín López",
      email: "elena@clarasalud.demo",
      passwordHash: hashPassword("doctor123"),
      specialty: "Medicina Familiar",
      qualification: "Licenciada en Medicina",
      colegiadoNumber: "28/1234567",
      professionalAddress: "Calle Alcalá 120, Madrid, España",
      directContactDetails: "elena@clarasalud.demo | 910 000 001",
      isVerified: true,
      suspendedFromNewAssignments: false,
      createdAt: now
    },
    {
      id: "doctor_2",
      fullName: "Dr. Javier Ruiz Ortega",
      email: "javier@clarasalud.demo",
      passwordHash: hashPassword("doctor123"),
      specialty: "Endocrinología",
      qualification: "Especialista en Endocrinología",
      colegiadoNumber: "08/7654321",
      professionalAddress: "Passeig de Gràcia 45, Barcelona, España",
      directContactDetails: "javier@clarasalud.demo | 930 000 002",
      isVerified: true,
      suspendedFromNewAssignments: false,
      createdAt: now
    }
  ],
  doctorVerifications: [
    {
      id: "doctor_ver_1",
      doctorId: "doctor_1",
      verifiedAt: now,
      verifiedByAdminId: "admin_1",
      verificationNotes: "Documentación revisada en demo seed."
    },
    {
      id: "doctor_ver_2",
      doctorId: "doctor_2",
      verifiedAt: now,
      verifiedByAdminId: "admin_1",
      verificationNotes: "Documentación revisada en demo seed."
    }
  ],
  doctorAssignments: cases
    .filter((item) => item.assignedDoctorId)
    .map((item, index) => ({
      id: `assignment_${index + 1}`,
      caseId: item.id,
      doctorId: item.assignedDoctorId!,
      assignedAt: now,
      assignedByAdminId: "admin_1"
    })),
  doctorReviewChecklists: cases
    .filter((item) => item.assignedDoctorId)
    .map((item, index) => ({
      id: `checklist_${index + 1}`,
      caseId: item.id,
      doctorId: item.assignedDoctorId!,
      patientIdentityVerified: item.status !== "case_received",
      ageConfirmed: true,
      weightAndHeightReviewed: true,
      bmiReviewed: true,
      indicationReviewed: true,
      comorbidityDocumentedIfRequired: true,
      noObviousHardStop: item.status !== "not_approved",
      medicationHistoryReviewed: true,
      allergyHistoryReviewed: true,
      pregnancyReviewed: true,
      pancreatitisReviewed: true,
      gallbladderReviewed: true,
      giDiseaseReviewed: true,
      diabetesReviewed: true,
      concomitantMedicationsReviewed: true,
      adjunctLifestyleCounselingConfirmed: true,
      administrationCapabilityConfirmed: true,
      followUpPlanDocumented: true,
      rationaleStructuredNote: "Checklist de demo completado.",
      counselingChecklistCompleted: item.status === "approved" || item.status === "prescription_sent_externally" || item.status === "ready_for_pharmacy_redemption",
      completedAt: now
    })),
  doctorNotes: [
    {
      id: "note_1",
      caseId: "case_3",
      doctorId: "doctor_1",
      type: "live_call_required",
      note: "Síntoma de alarma referido, contactar de forma síncrona antes de continuar.",
      createdAt: now
    },
    {
      id: "note_2",
      caseId: "case_5",
      doctorId: "doctor_1",
      type: "more_info_request",
      note: "Aportar listado completo de medicación actual.",
      createdAt: now
    }
  ],
  medicationCatalog: medicationCatalogSeed,
  medicationRules: medicationRulesSeed,
  prescriptionRequests: [
    {
      id: "rx_1",
      caseId: "case_8",
      doctorId: "doctor_2",
      medicationId: "med-wegovy",
      status: "sent_to_provider",
      createdAt: now,
      updatedAt: now,
      providerName: "Mock Private eRx",
      providerReference: "MOCK-RX-001",
      patientDeliveryInstructions:
        "Recibirás acceso a la receta por el flujo externo y podrás acudir a una farmacia en España con la referencia.",
      payload: {
        patientFirstName: "Paciente8",
        patientSurnameOne: "Demo8",
        patientSurnameTwo: "García",
        patientDateOfBirth: "1988-05-14",
        patientIdentityDocument: "00000008X",
        activeIngredient: "Semaglutida",
        brandName: "Wegovy",
        dosage: "0,25 mg",
        pharmaceuticalForm: "pluma precargada",
        route: "Subcutánea",
        packFormat: "1 pluma",
        quantityPacks: "1",
        posology: "1 vez por semana",
        treatmentDuration: "4 semanas",
        prescriberFullName: "Dr. Javier Ruiz Ortega",
        prescriberDirectContactDetails: "javier@clarasalud.demo | 930 000 002",
        professionalAddressSpain: "Passeig de Gràcia 45, Barcelona, España",
        qualification: "Especialista en Endocrinología",
        colegiadoNumber: "08/7654321",
        prescriptionDate: now,
        electronicSignatureMetadataPlaceholder: "TODO_external_signature_reference",
        patientInformationSheetOutput: "Consejos de administración y seguridad entregados.",
        brandSelectionJustification: "Biológico y continuidad asistencial.",
        externalProviderReference: "MOCK-RX-001",
        pharmacyRedemptionInstructions:
          "Presenta la referencia o QR en una farmacia de España. La dispensación la realiza la farmacia."
      }
    }
  ],
  prescriptionStatusEvents: [
    {
      id: "rx_event_1",
      prescriptionRequestId: "rx_1",
      status: "sent_to_provider",
      createdAt: now,
      note: "Enviado al proveedor mock."
    }
  ],
  patientStatusLinks: statusLinks,
  notificationEvents: [],
  adminUsers: [
    {
      id: "admin_1",
      fullName: "Lucía Campos",
      email: "admin@clarasalud.demo",
      passwordHash: hashPassword("admin123"),
      createdAt: now
    }
  ],
  auditLogs: [],
  pricingConfigs: [defaultPricingConfig],
  providerConfigs
};
