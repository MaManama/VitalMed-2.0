export type UUID = string;

export type CaseStatus =
  | "case_received"
  | "awaiting_payment"
  | "under_medical_review"
  | "more_info_required"
  | "live_call_required"
  | "not_approved"
  | "approved"
  | "prescription_sent_externally"
  | "ready_for_pharmacy_redemption"
  | "closed";

export type DoctorOutcome =
  | "approved_for_prescription"
  | "declined"
  | "more_information_required"
  | "live_call_required"
  | "not_eligible_under_current_indication"
  | "referred_to_other_care"
  | "follow_up_needed";

export type PrescriptionStatus =
  | "draft"
  | "validation_failed"
  | "ready_to_send"
  | "sent_to_provider"
  | "provider_accepted"
  | "delivered_to_patient"
  | "dispensed"
  | "cancelled"
  | "expired"
  | "failed";

export type ValidationCategory =
  | "missing_identity_data"
  | "missing_clinical_data"
  | "indication_mismatch"
  | "red_flag_present"
  | "payment_required"
  | "prescription_payload_incomplete"
  | "doctor_counseling_incomplete";

export type ValidationSeverity = "info" | "warning" | "blocking";

export interface ValidationIssue {
  id: string;
  category: ValidationCategory;
  severity: ValidationSeverity;
  title: string;
  detail: string;
  recommendedOutcome?: DoctorOutcome | "block_payment";
}

export interface Lead {
  id: UUID;
  createdAt: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  source: string;
  utmSource?: string;
  utmCampaign?: string;
}

export interface IntakeSubmission {
  id: UUID;
  leadId: UUID;
  createdAt: string;
  updatedAt: string;
  locale: "es-ES";
  firstName: string;
  lastName: string;
  secondSurname?: string;
  mobilePhone: string;
  email: string;
  dateOfBirth: string;
  sex: "female" | "male" | "other" | "prefer_not_to_say";
  heightCm: number | null;
  currentWeightKg: number | null;
  targetWeightKg: number | null;
  bmi: number | null;
  province: string;
  preferredContactTime: string;
  identityDocumentType: "dni" | "nie" | "passport" | "unknown";
  identityDocumentNumber: string;
  identityDocumentExplanationAccepted: boolean;
  currentMedications: string;
  allergies: string;
  previousGlp1Use: string;
  previousWeightLossTreatments: string;
  diabetesHistory: string;
  hypertensionHistory: string;
  dyslipidemiaHistory: string;
  cardiovascularHistory: string;
  sleepApneaHistory: string;
  thyroidHistory: string;
  pancreatitisHistory: string;
  gallbladderHistory: string;
  kidneyDiseaseHistory: string;
  liverDiseaseHistory: string;
  severeGastrointestinalDiseaseHistory: string;
  gastroparesisHistory: string;
  eatingDisorderHistory: string;
  pregnancyStatus: "not_pregnant" | "pregnant" | "unknown" | "not_applicable";
  breastfeedingStatus: "no" | "yes" | "unknown" | "not_applicable";
  plansForPregnancy: "no" | "within_1_month" | "within_2_months" | "later" | "unknown";
  symptomsAndGoals: string;
  hasRecentLabWork: "yes" | "no" | "unknown";
  highRiskSymptoms: string;
  optionalReports: UploadedDocument[];
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  marketingConsent: boolean;
}

export interface ConsentRecord {
  id: UUID;
  intakeSubmissionId: UUID;
  type: "medical_review" | "privacy" | "marketing";
  versionId: UUID;
  accepted: boolean;
  acceptedAt: string;
  ipAddress: string;
  userAgent: string;
}

export interface LegalDocumentVersion {
  id: UUID;
  documentKey:
    | "privacy_notice"
    | "medical_review_consent"
    | "marketing_consent"
    | "payment_acknowledgement"
    | "refund_policy"
    | "no_show_policy";
  version: string;
  language: "es-ES";
  title: string;
  content: string;
  publishedAt: string;
  active: boolean;
}

export interface MarketingConsent {
  id: UUID;
  intakeSubmissionId: UUID;
  consented: boolean;
  consentedAt: string | null;
  versionId: UUID;
}

export interface UploadedDocument {
  id: UUID;
  intakeSubmissionId?: UUID;
  fileName: string;
  contentType: string;
  storagePath: string;
  uploadedAt: string;
  sizeBytes: number;
}

export interface CaseRecord {
  id: UUID;
  leadId: UUID;
  intakeSubmissionId: UUID;
  assignedDoctorId: UUID | null;
  status: CaseStatus;
  paymentRequired: boolean;
  paymentCompletedAt: string | null;
  paymentSessionId: UUID | null;
  statusLinkId: UUID;
  validationIssues: ValidationIssue[];
  createdAt: string;
  updatedAt: string;
  latestDoctorOutcome: DoctorOutcome | null;
  statusSummary: string;
}

export interface CaseStatusEvent {
  id: UUID;
  caseId: UUID;
  status: CaseStatus;
  createdAt: string;
  actorType: "system" | "patient" | "doctor" | "admin";
  actorId?: UUID;
  note?: string;
}

export interface PaymentSession {
  id: UUID;
  caseId: UUID;
  intakeSubmissionId: UUID;
  stripeSessionId: string | null;
  amountCents: number;
  currency: "EUR";
  status: "pending" | "paid" | "cancelled" | "failed";
  acknowledgementAccepted: boolean;
  createdAt: string;
  paidAt: string | null;
  invoiceNumber: string;
}

export interface Payment {
  id: UUID;
  paymentSessionId: UUID;
  caseId: UUID;
  amountCents: number;
  currency: "EUR";
  provider: "stripe" | "demo";
  providerReference: string;
  status: "paid" | "refunded" | "failed";
  createdAt: string;
}

export interface Refund {
  id: UUID;
  paymentId: UUID;
  amountCents: number;
  reason: string;
  createdAt: string;
  adminUserId: UUID;
}

export interface Doctor {
  id: UUID;
  fullName: string;
  email: string;
  passwordHash: string;
  specialty: string;
  qualification: string;
  colegiadoNumber: string;
  professionalAddress: string;
  directContactDetails: string;
  isVerified: boolean;
  suspendedFromNewAssignments: boolean;
  createdAt: string;
}

export interface DoctorVerification {
  id: UUID;
  doctorId: UUID;
  verifiedAt: string;
  verifiedByAdminId: UUID;
  verificationNotes: string;
}

export interface DoctorAssignment {
  id: UUID;
  caseId: UUID;
  doctorId: UUID;
  assignedAt: string;
  assignedByAdminId: UUID;
}

export interface DoctorReviewChecklist {
  id: UUID;
  caseId: UUID;
  doctorId: UUID;
  patientIdentityVerified: boolean;
  ageConfirmed: boolean;
  weightAndHeightReviewed: boolean;
  bmiReviewed: boolean;
  indicationReviewed: boolean;
  comorbidityDocumentedIfRequired: boolean;
  noObviousHardStop: boolean;
  medicationHistoryReviewed: boolean;
  allergyHistoryReviewed: boolean;
  pregnancyReviewed: boolean;
  pancreatitisReviewed: boolean;
  gallbladderReviewed: boolean;
  giDiseaseReviewed: boolean;
  diabetesReviewed: boolean;
  concomitantMedicationsReviewed: boolean;
  adjunctLifestyleCounselingConfirmed: boolean;
  administrationCapabilityConfirmed: boolean;
  followUpPlanDocumented: boolean;
  rationaleStructuredNote: string;
  counselingChecklistCompleted: boolean;
  completedAt: string | null;
}

export interface DoctorNote {
  id: UUID;
  caseId: UUID;
  doctorId: UUID;
  type: "review" | "more_info_request" | "live_call_required" | "decline" | "counseling";
  note: string;
  createdAt: string;
}

export interface MedicationCatalogItem {
  id: UUID;
  activeIngredient: string;
  brandName: string;
  route: string;
  pharmaceuticalForm: string;
  approvedIndicationSummary: string;
  bmiThreshold: number;
  comorbidityRequiredIfBmi27To30: boolean;
  pregnancyNotes: string;
  pancreatitisCaution: string;
  gallbladderCaution: string;
  giCaution: string;
  renalHepaticCaution: string;
  diabetesRetinopathyCaution: string;
  cimaUrl: string;
  availabilityFlag: "available" | "limited" | "medical_review_only";
  ePrescriptionEnabled: boolean;
  defaultDosage: string;
  defaultPosology: string;
  treatmentDuration: string;
  brandSelectionJustificationRequired: boolean;
}

export interface MedicationRule {
  id: UUID;
  medicationId: UUID | "global";
  name: string;
  description: string;
  triggerField: string;
  triggerValues: string[];
  outcome: "decline" | "live_call_required" | "more_information_required";
  active: boolean;
  requiresMedicalLeadSignOff: boolean;
  requiresLegalSignOff: boolean;
}

export interface PrescriptionRequest {
  id: UUID;
  caseId: UUID;
  doctorId: UUID;
  medicationId: UUID;
  status: PrescriptionStatus;
  createdAt: string;
  updatedAt: string;
  payload: PrescriptionPayload;
  providerName: string;
  providerReference: string | null;
  patientDeliveryInstructions: string;
}

export interface PrescriptionStatusEvent {
  id: UUID;
  prescriptionRequestId: UUID;
  status: PrescriptionStatus;
  createdAt: string;
  note?: string;
}

export interface PatientStatusLink {
  id: UUID;
  caseId: UUID;
  token: string;
  expiresAt: string;
  lastAccessedAt: string | null;
}

export interface NotificationEvent {
  id: UUID;
  caseId: UUID;
  channel: "email" | "sms_placeholder";
  templateKey:
    | "case_received"
    | "payment_link"
    | "payment_confirmed"
    | "more_info_required"
    | "live_call_required"
    | "prescription_sent"
    | "status_link";
  recipient: string;
  createdAt: string;
  providerReference?: string;
  payload: Record<string, string>;
}

export interface AdminUser {
  id: UUID;
  fullName: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface AuditLog {
  id: UUID;
  actorType: "system" | "doctor" | "admin";
  actorId: UUID | null;
  action: string;
  entityType: string;
  entityId: UUID;
  metadata: Record<string, string>;
  createdAt: string;
}

export interface PricingConfig {
  id: UUID;
  name: string;
  amountCents: number;
  currency: "EUR";
  stripePriceId: string | null;
  active: boolean;
  description: string;
}

export interface ProviderConfig {
  id: UUID;
  providerKey: string;
  displayName: string;
  mode: "mock" | "external";
  baseUrl: string;
  active: boolean;
}

export interface PrescriptionPayload {
  patientFirstName: string;
  patientSurnameOne: string;
  patientSurnameTwo?: string;
  patientDateOfBirth: string;
  patientIdentityDocument: string;
  activeIngredient: string;
  brandName?: string;
  dosage: string;
  pharmaceuticalForm: string;
  route?: string;
  packFormat?: string;
  quantityPacks?: string;
  posology: string;
  treatmentDuration: string;
  prescriberFullName: string;
  prescriberDirectContactDetails: string;
  professionalAddressSpain: string;
  qualification: string;
  colegiadoNumber: string;
  prescriptionDate: string;
  electronicSignatureMetadataPlaceholder: string;
  patientInformationSheetOutput: string;
  brandSelectionJustification?: string;
  externalProviderReference?: string;
  pharmacyRedemptionInstructions: string;
}

export interface CounselingChecklist {
  reasonExplained: boolean;
  adjunctLifestyleDiscussed: boolean;
  resultsVaryExplained: boolean;
  doseEscalationExplained: boolean;
  administrationExplained: boolean;
  commonGiEffectsExplained: boolean;
  dehydrationAdviceGiven: boolean;
  pancreatitisWarningExplained: boolean;
  gallbladderWarningExplained: boolean;
  pregnancyRestrictionsExplained: boolean;
  washoutExplained: boolean;
  severeSideEffectsGuidanceGiven: boolean;
  urgentCareGuidanceGiven: boolean;
  followUpNeedExplained: boolean;
  pharmacyDispensingExplained: boolean;
  productSpecificNotes: string[];
}

export interface AppDataset {
  leads: Lead[];
  intakeSubmissions: IntakeSubmission[];
  consentRecords: ConsentRecord[];
  legalDocumentVersions: LegalDocumentVersion[];
  marketingConsents: MarketingConsent[];
  uploadedDocuments: UploadedDocument[];
  cases: CaseRecord[];
  caseStatusEvents: CaseStatusEvent[];
  paymentSessions: PaymentSession[];
  payments: Payment[];
  refunds: Refund[];
  doctors: Doctor[];
  doctorVerifications: DoctorVerification[];
  doctorAssignments: DoctorAssignment[];
  doctorReviewChecklists: DoctorReviewChecklist[];
  doctorNotes: DoctorNote[];
  medicationCatalog: MedicationCatalogItem[];
  medicationRules: MedicationRule[];
  prescriptionRequests: PrescriptionRequest[];
  prescriptionStatusEvents: PrescriptionStatusEvent[];
  patientStatusLinks: PatientStatusLink[];
  notificationEvents: NotificationEvent[];
  adminUsers: AdminUser[];
  auditLogs: AuditLog[];
  pricingConfigs: PricingConfig[];
  providerConfigs: ProviderConfig[];
}
