import { demoDataset } from "@/lib/domain/seeds";
import {
  AppDataset,
  CaseRecord,
  CaseStatus,
  ConsentRecord,
  DoctorNote,
  IntakeSubmission,
  NotificationEvent,
  PatientStatusLink,
  Payment,
  PaymentSession,
  PrescriptionRequest,
  PrescriptionStatus,
  Refund,
  ValidationIssue
} from "@/lib/domain/types";
import { createId, nowIso } from "@/lib/domain/helpers";

declare global {
  var __claraDataset: AppDataset | undefined;
}

function dataset() {
  if (!global.__claraDataset) {
    global.__claraDataset = structuredClone(demoDataset);
  }

  return global.__claraDataset;
}

export const store = {
  getDataset() {
    return dataset();
  },
  getActivePricing() {
    return dataset().pricingConfigs.find((item) => item.active) ?? dataset().pricingConfigs[0];
  },
  getLegalDoc(key: string) {
    return dataset().legalDocumentVersions.find((item) => item.documentKey === key && item.active) ?? null;
  },
  getMedicationCatalog() {
    return dataset().medicationCatalog;
  },
  getMedicationById(id: string) {
    return dataset().medicationCatalog.find((item) => item.id === id) ?? null;
  },
  listCases() {
    return dataset().cases;
  },
  getCaseById(id: string) {
    return dataset().cases.find((item) => item.id === id) ?? null;
  },
  getCaseByStatusToken(token: string) {
    const link = dataset().patientStatusLinks.find((item) => item.token === token);
    if (!link) {
      return null;
    }

    return {
      link,
      caseRecord: dataset().cases.find((item) => item.id === link.caseId) ?? null,
      intake: dataset().intakeSubmissions.find((item) => item.id === dataset().cases.find((caseRecord) => caseRecord.id === link.caseId)?.intakeSubmissionId) ?? null,
      prescription: dataset().prescriptionRequests.find((item) => item.caseId === link.caseId) ?? null
    };
  },
  getIntakeById(id: string) {
    return dataset().intakeSubmissions.find((item) => item.id === id) ?? null;
  },
  createCaseSubmission(input: {
    intake: IntakeSubmission;
    consentRecords: ConsentRecord[];
    issues: ValidationIssue[];
    statusLink: PatientStatusLink;
    paymentSession: PaymentSession;
  }) {
    const data = dataset();
    const leadId = createId("lead");

    data.leads.unshift({
      id: leadId,
      createdAt: nowIso(),
      email: input.intake.email,
      firstName: input.intake.firstName,
      lastName: input.intake.lastName,
      phone: input.intake.mobilePhone,
      source: "landing-page"
    });

    const intake = {
      ...input.intake,
      leadId
    };
    data.intakeSubmissions.unshift(intake);
    data.consentRecords.unshift(...input.consentRecords);
    data.uploadedDocuments.unshift(...intake.optionalReports.map((document) => ({ ...document, intakeSubmissionId: intake.id })));
    data.marketingConsents.unshift({
      id: createId("marketing"),
      intakeSubmissionId: intake.id,
      consented: intake.marketingConsent,
      consentedAt: intake.marketingConsent ? nowIso() : null,
      versionId: "legal-marketing-v1"
    });

    const caseRecord: CaseRecord = {
      id: createId("case"),
      leadId,
      intakeSubmissionId: intake.id,
      assignedDoctorId: null,
      status: "awaiting_payment",
      paymentRequired: true,
      paymentCompletedAt: null,
      paymentSessionId: input.paymentSession.id,
      statusLinkId: input.statusLink.id,
      validationIssues: input.issues,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      latestDoctorOutcome: null,
      statusSummary: "Caso recibido. Esperando pago para iniciar la revisión médica."
    };

    const paymentSession = {
      ...input.paymentSession,
      caseId: caseRecord.id,
      intakeSubmissionId: intake.id
    };

    const statusLink = {
      ...input.statusLink,
      caseId: caseRecord.id
    };

    data.cases.unshift(caseRecord);
    data.paymentSessions.unshift(paymentSession);
    data.patientStatusLinks.unshift(statusLink);
    data.caseStatusEvents.unshift({
      id: createId("case_event"),
      caseId: caseRecord.id,
      status: "awaiting_payment",
      createdAt: nowIso(),
      actorType: "patient",
      note: "Caso creado desde el formulario."
    });

    return { caseRecord, paymentSession, statusLink, intake };
  },
  markPaymentPaid(paymentSessionId: string, providerReference: string) {
    const data = dataset();
    const paymentSession = data.paymentSessions.find((item) => item.id === paymentSessionId);
    if (!paymentSession) {
      return null;
    }

    if (paymentSession.status === "paid") {
      return {
        paymentSession,
        payment: data.payments.find((item) => item.paymentSessionId === paymentSessionId) ?? null,
        caseRecord: data.cases.find((item) => item.id === paymentSession.caseId) ?? null
      };
    }

    paymentSession.status = "paid";
    paymentSession.paidAt = nowIso();

    const caseRecord = data.cases.find((item) => item.id === paymentSession.caseId);
    if (caseRecord) {
      caseRecord.status = "under_medical_review";
      caseRecord.paymentCompletedAt = nowIso();
      caseRecord.updatedAt = nowIso();
      caseRecord.statusSummary = "Pago confirmado. El caso entra en revisión médica.";

      data.caseStatusEvents.unshift({
        id: createId("case_event"),
        caseId: caseRecord.id,
        status: "under_medical_review",
        createdAt: nowIso(),
        actorType: "system",
        note: "Pago confirmado."
      });
    }

    const payment: Payment = {
      id: createId("payment"),
      paymentSessionId: paymentSession.id,
      caseId: paymentSession.caseId,
      amountCents: paymentSession.amountCents,
      currency: paymentSession.currency,
      provider: paymentSession.stripeSessionId ? "stripe" : "demo",
      providerReference,
      status: "paid",
      createdAt: nowIso()
    };

    data.payments.unshift(payment);

    return { paymentSession, payment, caseRecord };
  },
  setStripeSessionReference(paymentSessionId: string, stripeSessionId: string) {
    const session = dataset().paymentSessions.find((item) => item.id === paymentSessionId);
    if (!session) {
      return null;
    }

    session.stripeSessionId = stripeSessionId;
    return session;
  },
  updateCaseStatus(caseId: string, status: CaseStatus, actorType: "doctor" | "admin" | "system", actorId: string | null, note: string) {
    const data = dataset();
    const caseRecord = data.cases.find((item) => item.id === caseId);
    if (!caseRecord) {
      return null;
    }

    caseRecord.status = status;
    caseRecord.updatedAt = nowIso();
    caseRecord.statusSummary = note;
    data.caseStatusEvents.unshift({
      id: createId("case_event"),
      caseId,
      status,
      createdAt: nowIso(),
      actorType,
      actorId: actorId ?? undefined,
      note
    });

    return caseRecord;
  },
  addDoctorNote(note: Omit<DoctorNote, "id" | "createdAt">) {
    const createdNote: DoctorNote = {
      id: createId("doctor_note"),
      createdAt: nowIso(),
      ...note
    };
    dataset().doctorNotes.unshift(createdNote);
    return createdNote;
  },
  createPrescriptionRequest(input: Omit<PrescriptionRequest, "id" | "createdAt" | "updatedAt">) {
    const request: PrescriptionRequest = {
      id: createId("rx"),
      createdAt: nowIso(),
      updatedAt: nowIso(),
      ...input
    };
    dataset().prescriptionRequests.unshift(request);
    dataset().prescriptionStatusEvents.unshift({
      id: createId("rx_event"),
      prescriptionRequestId: request.id,
      status: request.status,
      createdAt: nowIso(),
      note: "Solicitud de receta creada."
    });
    return request;
  },
  updatePrescriptionStatus(id: string, status: PrescriptionStatus, note: string) {
    const request = dataset().prescriptionRequests.find((item) => item.id === id);
    if (!request) {
      return null;
    }
    request.status = status;
    request.updatedAt = nowIso();
    dataset().prescriptionStatusEvents.unshift({
      id: createId("rx_event"),
      prescriptionRequestId: id,
      status,
      createdAt: nowIso(),
      note
    });
    return request;
  },
  listDoctors() {
    return dataset().doctors;
  },
  getDoctorByEmail(email: string) {
    return dataset().doctors.find((item) => item.email === email) ?? null;
  },
  listAdmins() {
    return dataset().adminUsers;
  },
  getAdminByEmail(email: string) {
    return dataset().adminUsers.find((item) => item.email === email) ?? null;
  },
  logNotification(event: Omit<NotificationEvent, "id" | "createdAt">) {
    const notificationEvent: NotificationEvent = {
      id: createId("notification"),
      createdAt: nowIso(),
      ...event
    };
    dataset().notificationEvents.unshift(notificationEvent);
    return notificationEvent;
  },
  createRefund(input: Omit<Refund, "id" | "createdAt">) {
    const refund: Refund = {
      id: createId("refund"),
      createdAt: nowIso(),
      ...input
    };
    dataset().refunds.unshift(refund);
    const payment = dataset().payments.find((item) => item.id === input.paymentId);
    if (payment) {
      payment.status = "refunded";
    }
    return refund;
  },
  addAuditLog(entry: AppDataset["auditLogs"][number]) {
    dataset().auditLogs.unshift(entry);
  },
  upsertDoctorChecklist(caseId: string, doctorId: string, payload: Partial<AppDataset["doctorReviewChecklists"][number]>) {
    const data = dataset();
    const existing = data.doctorReviewChecklists.find((item) => item.caseId === caseId && item.doctorId === doctorId);
    if (existing) {
      Object.assign(existing, payload);
      return existing;
    }

    const created = {
      id: createId("checklist"),
      caseId,
      doctorId,
      patientIdentityVerified: false,
      ageConfirmed: false,
      weightAndHeightReviewed: false,
      bmiReviewed: false,
      indicationReviewed: false,
      comorbidityDocumentedIfRequired: false,
      noObviousHardStop: false,
      medicationHistoryReviewed: false,
      allergyHistoryReviewed: false,
      pregnancyReviewed: false,
      pancreatitisReviewed: false,
      gallbladderReviewed: false,
      giDiseaseReviewed: false,
      diabetesReviewed: false,
      concomitantMedicationsReviewed: false,
      adjunctLifestyleCounselingConfirmed: false,
      administrationCapabilityConfirmed: false,
      followUpPlanDocumented: false,
      rationaleStructuredNote: "",
      counselingChecklistCompleted: false,
      completedAt: null,
      ...payload
    };
    data.doctorReviewChecklists.unshift(created);
    return created;
  },
  getPaymentSessionById(id: string) {
    return dataset().paymentSessions.find((item) => item.id === id) ?? null;
  },
  getPatientStatusLinkByCaseId(caseId: string) {
    return dataset().patientStatusLinks.find((item) => item.caseId === caseId) ?? null;
  },
  getDoctorCaseView(doctorId: string) {
    const data = dataset();
    return data.cases
      .filter((item) => item.assignedDoctorId === doctorId)
      .map((caseRecord) => ({
        caseRecord,
        intake: data.intakeSubmissions.find((item) => item.id === caseRecord.intakeSubmissionId)!,
        checklist: data.doctorReviewChecklists.find((item) => item.caseId === caseRecord.id) ?? null,
        notes: data.doctorNotes.filter((item) => item.caseId === caseRecord.id)
      }));
  },
  getCaseBundle(caseId: string) {
    const data = dataset();
    const caseRecord = data.cases.find((item) => item.id === caseId);
    if (!caseRecord) {
      return null;
    }
    return {
      caseRecord,
      intake: data.intakeSubmissions.find((item) => item.id === caseRecord.intakeSubmissionId) ?? null,
      doctor: caseRecord.assignedDoctorId
        ? data.doctors.find((item) => item.id === caseRecord.assignedDoctorId) ?? null
        : null,
      checklist: data.doctorReviewChecklists.find((item) => item.caseId === caseId) ?? null,
      notes: data.doctorNotes.filter((item) => item.caseId === caseId),
      paymentSession: caseRecord.paymentSessionId
        ? data.paymentSessions.find((item) => item.id === caseRecord.paymentSessionId) ?? null
        : null,
      prescription: data.prescriptionRequests.find((item) => item.caseId === caseId) ?? null,
      statusLink: data.patientStatusLinks.find((item) => item.caseId === caseId) ?? null,
      statusEvents: data.caseStatusEvents.filter((item) => item.caseId === caseId)
    };
  },
  assignDoctor(caseId: string, doctorId: string, adminUserId: string) {
    const data = dataset();
    const caseRecord = data.cases.find((item) => item.id === caseId);
    if (!caseRecord) {
      return null;
    }
    caseRecord.assignedDoctorId = doctorId;
    caseRecord.updatedAt = nowIso();
    data.doctorAssignments.unshift({
      id: createId("assignment"),
      caseId,
      doctorId,
      assignedAt: nowIso(),
      assignedByAdminId: adminUserId
    });
    return caseRecord;
  },
  setDoctorSuspension(doctorId: string, suspended: boolean) {
    const doctor = dataset().doctors.find((item) => item.id === doctorId);
    if (!doctor) {
      return null;
    }
    doctor.suspendedFromNewAssignments = suspended;
    return doctor;
  },
  verifyDoctor(doctorId: string, adminUserId: string) {
    const data = dataset();
    const doctor = data.doctors.find((item) => item.id === doctorId);
    if (!doctor) {
      return null;
    }
    doctor.isVerified = true;
    data.doctorVerifications.unshift({
      id: createId("doctor_ver"),
      doctorId,
      verifiedAt: nowIso(),
      verifiedByAdminId: adminUserId,
      verificationNotes: "Verificación actualizada desde portal admin."
    });
    return doctor;
  }
};
