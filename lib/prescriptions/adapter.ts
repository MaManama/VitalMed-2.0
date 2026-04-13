import { PrescriptionPayload, PrescriptionRequest, PrescriptionStatus } from "@/lib/domain/types";

export interface PrescriptionAdapter {
  validatePrescriptionPayload(payload: PrescriptionPayload): Promise<{ valid: boolean; errors: string[] }>;
  createPrescription(payload: PrescriptionPayload): Promise<{ status: PrescriptionStatus; reference: string; patientDeliveryMetadata: Record<string, string> }>;
  getPrescriptionStatus(reference: string): Promise<{ status: PrescriptionStatus; note: string }>;
  getPatientDeliveryDetails(reference: string): Promise<{ accessReference: string; qrPlaceholder: string; instructions: string }>;
  cancelPrescription(reference: string): Promise<{ cancelled: boolean; note: string }>;
}

export class MockPrescriptionAdapter implements PrescriptionAdapter {
  async validatePrescriptionPayload(payload: PrescriptionPayload): Promise<{ valid: boolean; errors: string[] }> {
    const missing = Object.entries(payload)
      .filter(([, value]) => !value)
      .map(([key]) => key);

    return {
      valid: missing.length === 0,
      errors: missing
    };
  }

  async createPrescription(payload: PrescriptionPayload): Promise<{ status: PrescriptionStatus; reference: string; patientDeliveryMetadata: Record<string, string> }> {
    const reference = `MOCK-${payload.patientIdentityDocument}-${Date.now()}`;
    return {
      status: "provider_accepted",
      reference,
      patientDeliveryMetadata: {
        qrPlaceholder: `QR-${reference}`,
        accessReference: reference
      }
    };
  }

  async getPrescriptionStatus(): Promise<{ status: PrescriptionStatus; note: string }> {
    return {
      status: "provider_accepted",
      note: "Proveedor mock acepta la solicitud."
    };
  }

  async getPatientDeliveryDetails(reference: string): Promise<{ accessReference: string; qrPlaceholder: string; instructions: string }> {
    return {
      accessReference: reference,
      qrPlaceholder: `QR-${reference}`,
      instructions:
        "Recibirás el acceso por el flujo externo y podrás presentar la referencia en una farmacia de España."
    };
  }

  async cancelPrescription(reference: string): Promise<{ cancelled: boolean; note: string }> {
    return {
      cancelled: true,
      note: `Receta ${reference} cancelada en entorno mock.`
    };
  }
}

export class ExternalPrivateErxAdapterScaffold implements PrescriptionAdapter {
  async validatePrescriptionPayload(): Promise<{ valid: boolean; errors: string[] }> {
    return {
      valid: false,
      errors: ["TODO: implementar validación contra proveedor privado homologado/REMPE."]
    };
  }

  async createPrescription(): Promise<{ status: PrescriptionStatus; reference: string; patientDeliveryMetadata: Record<string, string> }> {
    throw new Error(
      "TODO: conectar integración real de receta electrónica privada homologada. Este scaffold no representa una integración viva."
    );
  }

  async getPrescriptionStatus(): Promise<{ status: PrescriptionStatus; note: string }> {
    throw new Error("TODO: implementar consulta de estado con proveedor externo.");
  }

  async getPatientDeliveryDetails(): Promise<{ accessReference: string; qrPlaceholder: string; instructions: string }> {
    throw new Error("TODO: implementar detalle de entrega desde proveedor externo.");
  }

  async cancelPrescription(): Promise<{ cancelled: boolean; note: string }> {
    throw new Error("TODO: implementar anulación con proveedor externo.");
  }
}

export function getPrescriptionAdapter(providerKey = "mock-private-erx") {
  if (providerKey === "mock-private-erx") {
    return new MockPrescriptionAdapter();
  }

  return new ExternalPrivateErxAdapterScaffold();
}

export function buildPrescriptionPayload(
  request: Omit<PrescriptionRequest, "id" | "createdAt" | "updatedAt" | "status">
) {
  return request.payload;
}
