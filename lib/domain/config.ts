import { MedicationCatalogItem, MedicationRule, PricingConfig, ProviderConfig } from "@/lib/domain/types";

export const SPAIN_PROVINCES = [
  "A Coruña",
  "Álava",
  "Albacete",
  "Alicante",
  "Almería",
  "Asturias",
  "Ávila",
  "Badajoz",
  "Barcelona",
  "Burgos",
  "Cáceres",
  "Cádiz",
  "Cantabria",
  "Castellón",
  "Ceuta",
  "Ciudad Real",
  "Córdoba",
  "Cuenca",
  "Girona",
  "Granada",
  "Guadalajara",
  "Guipúzcoa",
  "Huelva",
  "Huesca",
  "Illes Balears",
  "Jaén",
  "La Rioja",
  "Las Palmas",
  "León",
  "Lleida",
  "Lugo",
  "Madrid",
  "Málaga",
  "Melilla",
  "Murcia",
  "Navarra",
  "Ourense",
  "Palencia",
  "Pontevedra",
  "Salamanca",
  "Santa Cruz de Tenerife",
  "Segovia",
  "Sevilla",
  "Soria",
  "Tarragona",
  "Teruel",
  "Toledo",
  "Valencia",
  "Valladolid",
  "Vizcaya",
  "Zamora",
  "Zaragoza"
] as const;

export const defaultPricingConfig: PricingConfig = {
  id: "pricing-review-1",
  name: "Evaluación médica del caso",
  amountCents: 7900,
  currency: "EUR",
  stripePriceId: null,
  active: true,
  description: "Pago único por revisión médica asíncrona del caso. No incluye ni garantiza receta."
};

export const providerConfigs: ProviderConfig[] = [
  {
    id: "provider-mock-1",
    providerKey: "mock-private-erx",
    displayName: "Mock Private eRx",
    mode: "mock",
    baseUrl: "https://mock-erx.local",
    active: true
  }
];

export const medicationCatalogSeed: MedicationCatalogItem[] = [
  {
    id: "med-wegovy",
    activeIngredient: "Semaglutida",
    brandName: "Wegovy",
    route: "Subcutánea",
    pharmaceuticalForm: "solución inyectable en pluma precargada",
    approvedIndicationSummary:
      "Control del peso en adultos con obesidad o sobrepeso con comorbilidad, junto con dieta y actividad física.",
    bmiThreshold: 30,
    comorbidityRequiredIfBmi27To30: true,
    pregnancyNotes:
      "No usar en embarazo. Si se planifica embarazo, documentar washout de al menos 2 meses. TODO: validar con guía local y ficha técnica actual.",
    pancreatitisCaution: "Requiere revisión médica reforzada si hay antecedente o sospecha de pancreatitis.",
    gallbladderCaution: "Requiere cautela y valoración si hay litiasis o enfermedad biliar.",
    giCaution: "Escalar si hay enfermedad GI grave o gastroparesia.",
    renalHepaticCaution: "Revisar función renal/hepática y considerar llamada si hay deterioro severo.",
    diabetesRetinopathyCaution:
      "En diabetes o retinopatía inestable, considerar valoración adicional y seguimiento.",
    cimaUrl: "https://cima.aemps.es/cima/publico/lista.html",
    availabilityFlag: "medical_review_only",
    ePrescriptionEnabled: true,
    defaultDosage: "0,25 mg con escalado progresivo",
    defaultPosology: "Administración semanal según pauta médica individualizada.",
    treatmentDuration: "Inicial 4 semanas con reevaluación",
    brandSelectionJustificationRequired: true
  },
  {
    id: "med-mounjaro",
    activeIngredient: "Tirzepatida",
    brandName: "Mounjaro",
    route: "Subcutánea",
    pharmaceuticalForm: "solución inyectable en pluma precargada",
    approvedIndicationSummary:
      "Uso sujeto a criterio médico y a la indicación autorizada vigente en España; confirmar ficha CIMA antes de activación comercial.",
    bmiThreshold: 30,
    comorbidityRequiredIfBmi27To30: true,
    pregnancyNotes:
      "No usar en embarazo. Si se planifica embarazo, documentar washout de al menos 1 mes. TODO: confirmar versión CIMA y protocolo médico.",
    pancreatitisCaution: "Antecedente o sospecha de pancreatitis obliga a escalado clínico.",
    gallbladderCaution: "Revisar riesgo biliar y documentar plan de seguridad.",
    giCaution: "Escalar por enfermedad GI grave o gastroparesia severa.",
    renalHepaticCaution: "Requiere revisión de función renal/hepática si hay deterioro relevante.",
    diabetesRetinopathyCaution: "Valorar contexto diabético y riesgo ocular si aplica.",
    cimaUrl: "https://cima.aemps.es/cima/publico/lista.html",
    availabilityFlag: "medical_review_only",
    ePrescriptionEnabled: true,
    defaultDosage: "2,5 mg con escalado progresivo",
    defaultPosology: "Administración semanal según criterio médico.",
    treatmentDuration: "Inicial 4 semanas con reevaluación",
    brandSelectionJustificationRequired: true
  },
  {
    id: "med-saxenda",
    activeIngredient: "Liraglutida",
    brandName: "Saxenda",
    route: "Subcutánea",
    pharmaceuticalForm: "solución inyectable en pluma precargada",
    approvedIndicationSummary:
      "Control del peso en adultos con obesidad o sobrepeso con comorbilidad, junto con dieta y ejercicio.",
    bmiThreshold: 30,
    comorbidityRequiredIfBmi27To30: true,
    pregnancyNotes: "No usar en embarazo o lactancia. TODO: validar con ficha técnica CIMA vigente.",
    pancreatitisCaution: "Escalar ante antecedente de pancreatitis.",
    gallbladderCaution: "Precaución en patología biliar y colelitiasis.",
    giCaution: "Evitar aprobación rápida si existe enfermedad GI grave.",
    renalHepaticCaution: "Valorar función renal y hepática según situación clínica.",
    diabetesRetinopathyCaution: "Documentar contexto de diabetes y seguimiento necesario.",
    cimaUrl: "https://cima.aemps.es/cima/publico/lista.html",
    availabilityFlag: "medical_review_only",
    ePrescriptionEnabled: true,
    defaultDosage: "0,6 mg diarios con escalado progresivo",
    defaultPosology: "Administración diaria según pauta médica.",
    treatmentDuration: "Inicial 4 semanas con reevaluación",
    brandSelectionJustificationRequired: true
  }
];

export const medicationRulesSeed: MedicationRule[] = [
  {
    id: "rule-pregnancy-global",
    medicationId: "global",
    name: "Embarazo",
    description: "Escalada obligatoria por embarazo declarado.",
    triggerField: "pregnancyStatus",
    triggerValues: ["pregnant"],
    outcome: "decline",
    active: true,
    requiresMedicalLeadSignOff: true,
    requiresLegalSignOff: true
  },
  {
    id: "rule-breastfeeding-global",
    medicationId: "global",
    name: "Lactancia activa",
    description: "Solicita revisión reforzada si existe lactancia activa.",
    triggerField: "breastfeedingStatus",
    triggerValues: ["yes"],
    outcome: "live_call_required",
    active: true,
    requiresMedicalLeadSignOff: true,
    requiresLegalSignOff: true
  },
  {
    id: "rule-pancreatitis",
    medicationId: "global",
    name: "Pancreatitis",
    description: "Antecedente o sospecha de pancreatitis requiere escalado clínico.",
    triggerField: "pancreatitisHistory",
    triggerValues: ["sí", "si", "previa", "antecedente", "actual"],
    outcome: "live_call_required",
    active: true,
    requiresMedicalLeadSignOff: true,
    requiresLegalSignOff: false
  },
  {
    id: "rule-gastroparesis",
    medicationId: "global",
    name: "Gastroparesia grave",
    description: "La gastroparesia o enfermedad GI grave obliga a revisión adicional.",
    triggerField: "gastroparesisHistory",
    triggerValues: ["sí", "si", "grave", "diagnosticada"],
    outcome: "decline",
    active: true,
    requiresMedicalLeadSignOff: true,
    requiresLegalSignOff: false
  },
  {
    id: "rule-high-risk-symptoms",
    medicationId: "global",
    name: "Síntomas de alto riesgo",
    description: "Síntomas de alarma requieren contacto síncrono o derivación.",
    triggerField: "highRiskSymptoms",
    triggerValues: ["dolor torácico", "disnea", "desmayo", "vómitos persistentes", "ictericia"],
    outcome: "live_call_required",
    active: true,
    requiresMedicalLeadSignOff: true,
    requiresLegalSignOff: false
  }
];
