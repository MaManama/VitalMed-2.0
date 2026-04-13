import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { calculateBmi, type SimpleIntakeFormValues } from "@/lib/simple-intake";
import { env } from "@/lib/env";
import { getSupabaseServerClient } from "@/lib/supabase/server";

type SavedIntakeSubmission = SimpleIntakeFormValues & {
  id: string;
  createdAt: string;
  bmi: number;
  source: "website";
  ipAddress: string;
  userAgent: string;
  storage: "supabase" | "local";
};

export class IntakeStorageUnavailableError extends Error {
  constructor() {
    super("No secure intake storage provider is configured.");
    this.name = "IntakeStorageUnavailableError";
  }
}

function getLocalStorageFilePath() {
  return env.localIntakeStoragePath || path.join(homedir(), ".vitalmed", "intake-submissions.json");
}

function logSupabaseFailure(message: string, error: unknown) {
  const fallbackMode = env.allowLocalIntakeStorage ? "Explicit local fallback is enabled." : "Local fallback is disabled.";
  console.error(`${message} ${fallbackMode}`, error);
}

async function saveToLocalFile(record: SavedIntakeSubmission) {
  const filePath = getLocalStorageFilePath();
  const dataDirectory = path.dirname(filePath);
  await mkdir(dataDirectory, { recursive: true });

  let existing: SavedIntakeSubmission[] = [];
  try {
    const raw = await readFile(filePath, "utf8");
    existing = JSON.parse(raw) as SavedIntakeSubmission[];
  } catch {
    existing = [];
  }

  existing.unshift(record);
  await writeFile(filePath, JSON.stringify(existing, null, 2), "utf8");
}

export async function saveSimpleIntakeSubmission(
  values: SimpleIntakeFormValues,
  meta: { ipAddress: string; userAgent: string }
) {
  const id = randomUUID();
  const createdAt = new Date().toISOString();
  const bmi = calculateBmi(values.heightCm, values.currentWeightKg);

  const baseRecord: Omit<SavedIntakeSubmission, "storage"> = {
    id,
    createdAt,
    bmi,
    source: "website",
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
    ...values
  };

  const supabase = getSupabaseServerClient();

  if (supabase) {
    try {
      const { error } = await supabase.from("simple_intake_submissions").insert({
        id,
        created_at: createdAt,
        first_name: values.firstName,
        last_name: values.lastName,
        email: values.email,
        mobile_phone: values.mobilePhone,
        province: values.province,
        bmi,
        payload: values,
        source: "website",
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent
      });

      if (!error) {
        return {
          id,
          storage: "supabase" as const
        };
      }

      logSupabaseFailure("Supabase save failed.", error);
    } catch (error) {
      logSupabaseFailure("Supabase save threw.", error);
    }
  }

  if (!env.allowLocalIntakeStorage) {
    throw new IntakeStorageUnavailableError();
  }

  await saveToLocalFile({
    ...baseRecord,
    storage: "local"
  });

  return {
    id,
    storage: "local" as const
  };
}
