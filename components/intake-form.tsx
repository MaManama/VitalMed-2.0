"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import type { UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Loader2 } from "lucide-react";
import { SPAIN_PROVINCES, simpleIntakeSchema, type SimpleIntakeFormValues } from "@/lib/simple-intake";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

function bmiPreview(heightCm?: number, weightKg?: number) {
  if (!heightCm || !weightKg) {
    return "Tu IMC aparecerá aquí de forma orientativa.";
  }

  const meters = heightCm / 100;
  return `IMC estimado: ${(weightKg / (meters * meters)).toFixed(1)}`;
}

export function IntakeForm() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<SimpleIntakeFormValues>({
    resolver: zodResolver(simpleIntakeSchema),
    defaultValues: {
      sex: "female",
      documentType: "dni",
      pregnancyStatus: "not_pregnant",
      breastfeedingStatus: "no",
      plansForPregnancy: "later",
      recentLabWork: "unknown",
      marketingConsent: false
    }
  });

  const values = form.watch();

  const onSubmit = form.handleSubmit((submittedValues) => {
    setError(null);

    startTransition(async () => {
      const formPayload = new FormData();
      Object.entries(submittedValues).forEach(([key, value]) => {
        formPayload.append(key, String(value));
      });

      const response = await fetch("/api/intake", {
        method: "POST",
        body: formPayload
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        setError(payload.error ?? "No se pudo guardar el formulario.");
        return;
      }

      const payload = (await response.json()) as { redirectTo: string };
      window.location.assign(payload.redirectTo);
    });
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Card className="soft-panel border-white/70">
        <CardHeader className="pb-3">
          <CardTitle>Datos personales</CardTitle>
          <CardDescription>Necesarios para identificarte y contactarte si tu caso sigue adelante.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field label="Nombre" error={form.formState.errors.firstName?.message}>
            <Input {...form.register("firstName")} />
          </Field>
          <Field label="Apellido" error={form.formState.errors.lastName?.message}>
            <Input {...form.register("lastName")} />
          </Field>
          <Field label="Email" error={form.formState.errors.email?.message}>
            <Input type="email" {...form.register("email")} />
          </Field>
          <Field label="Teléfono móvil" error={form.formState.errors.mobilePhone?.message}>
            <Input {...form.register("mobilePhone")} />
          </Field>
          <Field label="Fecha de nacimiento" error={form.formState.errors.dateOfBirth?.message}>
            <Input type="date" {...form.register("dateOfBirth")} />
          </Field>
          <Field label="Franja horaria preferida" error={form.formState.errors.preferredContactTime?.message}>
            <Input placeholder="Ej. 16:00 a 20:00" {...form.register("preferredContactTime")} />
          </Field>
          <SelectField
            label="Sexo"
            value={values.sex}
            onChange={(value) =>
              form.setValue("sex", value as SimpleIntakeFormValues["sex"], { shouldValidate: true, shouldDirty: true })
            }
          >
            <SelectItem value="female">Mujer</SelectItem>
            <SelectItem value="male">Hombre</SelectItem>
            <SelectItem value="other">Otro</SelectItem>
            <SelectItem value="prefer_not_to_say">Prefiero no decirlo</SelectItem>
          </SelectField>
          <SelectField
            label="Provincia"
            value={values.province}
            onChange={(value) => form.setValue("province", value, { shouldValidate: true, shouldDirty: true })}
            error={form.formState.errors.province?.message}
          >
            {SPAIN_PROVINCES.map((province) => (
              <SelectItem key={province} value={province}>
                {province}
              </SelectItem>
            ))}
          </SelectField>
          <SelectField
            label="Tipo de documento"
            value={values.documentType}
            onChange={(value) =>
              form.setValue("documentType", value as SimpleIntakeFormValues["documentType"], {
                shouldValidate: true,
                shouldDirty: true
              })
            }
          >
            <SelectItem value="dni">DNI</SelectItem>
            <SelectItem value="nie">NIE</SelectItem>
            <SelectItem value="passport">Pasaporte</SelectItem>
            <SelectItem value="other">Otro</SelectItem>
          </SelectField>
          <Field label="Número de documento" error={form.formState.errors.documentNumber?.message}>
            <Input {...form.register("documentNumber")} />
          </Field>
        </CardContent>
      </Card>

      <Card className="soft-panel border-white/70">
        <CardHeader className="pb-3">
          <CardTitle>Peso y objetivo</CardTitle>
          <CardDescription>Esto ayuda a valorar si GLP-1 puede tener sentido dentro de tu caso.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <Field label="Altura (cm)" error={form.formState.errors.heightCm?.message}>
            <Input type="number" {...form.register("heightCm", { valueAsNumber: true })} />
          </Field>
          <Field label="Peso actual (kg)" error={form.formState.errors.currentWeightKg?.message}>
            <Input type="number" step="0.1" {...form.register("currentWeightKg", { valueAsNumber: true })} />
          </Field>
          <Field label="Peso objetivo (kg)" error={form.formState.errors.targetWeightKg?.message}>
            <Input type="number" step="0.1" {...form.register("targetWeightKg", { valueAsNumber: true })} />
          </Field>
          <div className="rounded-[1.5rem] border border-dashed border-primary/20 bg-primary/5 p-4 text-sm text-primary md:col-span-3">
            {bmiPreview(values.heightCm, values.currentWeightKg)}
          </div>
        </CardContent>
      </Card>

      <Card className="soft-panel border-white/70">
        <CardHeader className="pb-3">
          <CardTitle>Tratamientos y antecedentes</CardTitle>
          <CardDescription>Preguntas clave para una posible valoración médica de GLP-1.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <LongField
            label="Medicaciones actuales"
            register={form.register("currentMedications")}
            error={form.formState.errors.currentMedications?.message}
          />
          <LongField
            label="Alergias"
            register={form.register("allergies")}
            error={form.formState.errors.allergies?.message}
          />
          <LongField
            label="Uso previo de GLP-1"
            register={form.register("previousGlp1Use")}
            error={form.formState.errors.previousGlp1Use?.message}
          />
          <LongField
            label="Otros tratamientos para perder peso"
            register={form.register("previousWeightLossTreatments")}
            error={form.formState.errors.previousWeightLossTreatments?.message}
          />
          <LongField
            label="Diabetes o prediabetes"
            register={form.register("diabetesHistory")}
            error={form.formState.errors.diabetesHistory?.message}
          />
          <LongField
            label="Hipertensión"
            register={form.register("hypertensionHistory")}
            error={form.formState.errors.hypertensionHistory?.message}
          />
          <LongField
            label="Tiroides"
            register={form.register("thyroidHistory")}
            error={form.formState.errors.thyroidHistory?.message}
          />
          <LongField
            label="Pancreatitis"
            register={form.register("pancreatitisHistory")}
            error={form.formState.errors.pancreatitisHistory?.message}
          />
          <LongField
            label="Vesícula o cálculos biliares"
            register={form.register("gallbladderHistory")}
            error={form.formState.errors.gallbladderHistory?.message}
          />
          <LongField
            label="Riñón"
            register={form.register("kidneyDiseaseHistory")}
            error={form.formState.errors.kidneyDiseaseHistory?.message}
          />
          <LongField
            label="Hígado"
            register={form.register("liverDiseaseHistory")}
            error={form.formState.errors.liverDiseaseHistory?.message}
          />
          <LongField
            label="Problemas digestivos importantes"
            register={form.register("giDiseaseHistory")}
            error={form.formState.errors.giDiseaseHistory?.message}
          />
        </CardContent>
      </Card>

      <Card className="soft-panel border-white/70">
        <CardHeader className="pb-3">
          <CardTitle>Seguridad y contexto clínico</CardTitle>
          <CardDescription>Campos importantes antes de valorar medicamentos inyectables o diarios.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <SelectField
            label="Embarazo"
            value={values.pregnancyStatus}
            onChange={(value) =>
              form.setValue("pregnancyStatus", value as SimpleIntakeFormValues["pregnancyStatus"], {
                shouldValidate: true,
                shouldDirty: true
              })
            }
          >
            <SelectItem value="not_pregnant">No embarazada</SelectItem>
            <SelectItem value="pregnant">Embarazada</SelectItem>
            <SelectItem value="unknown">No lo sé</SelectItem>
            <SelectItem value="not_applicable">No aplica</SelectItem>
          </SelectField>
          <SelectField
            label="Lactancia"
            value={values.breastfeedingStatus}
            onChange={(value) =>
              form.setValue("breastfeedingStatus", value as SimpleIntakeFormValues["breastfeedingStatus"], {
                shouldValidate: true,
                shouldDirty: true
              })
            }
          >
            <SelectItem value="no">No</SelectItem>
            <SelectItem value="yes">Sí</SelectItem>
            <SelectItem value="unknown">No lo sé</SelectItem>
            <SelectItem value="not_applicable">No aplica</SelectItem>
          </SelectField>
          <SelectField
            label="Planes de embarazo"
            value={values.plansForPregnancy}
            onChange={(value) =>
              form.setValue("plansForPregnancy", value as SimpleIntakeFormValues["plansForPregnancy"], {
                shouldValidate: true,
                shouldDirty: true
              })
            }
          >
            <SelectItem value="no">No</SelectItem>
            <SelectItem value="within_1_month">En 1 mes</SelectItem>
            <SelectItem value="within_2_months">En 2 meses</SelectItem>
            <SelectItem value="later">Más adelante</SelectItem>
            <SelectItem value="unknown">No lo sé</SelectItem>
            <SelectItem value="not_applicable">No aplica</SelectItem>
          </SelectField>
          <SelectField
            label="Analíticas recientes"
            value={values.recentLabWork}
            onChange={(value) =>
              form.setValue("recentLabWork", value as SimpleIntakeFormValues["recentLabWork"], {
                shouldValidate: true,
                shouldDirty: true
              })
            }
          >
            <SelectItem value="yes">Sí</SelectItem>
            <SelectItem value="no">No</SelectItem>
            <SelectItem value="unknown">No estoy seguro</SelectItem>
          </SelectField>
          <div className="md:col-span-2">
            <LongField
              label="Objetivo y situación actual"
              register={form.register("symptomsAndGoals")}
              error={form.formState.errors.symptomsAndGoals?.message}
            />
          </div>
          <div className="md:col-span-2">
            <LongField
              label="Información adicional que el médico debería conocer"
              register={form.register("medicalHistory")}
              error={form.formState.errors.medicalHistory?.message}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="soft-panel border-white/70">
        <CardHeader className="pb-3">
          <CardTitle>Consentimientos</CardTitle>
          <CardDescription>Sin casillas marcadas por defecto.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ConsentRow
            checked={Boolean(values.consentMedicalReview)}
            onCheckedChange={(checked) =>
              form.setValue("consentMedicalReview", Boolean(checked), { shouldValidate: true, shouldDirty: true })
            }
            label="Acepto que guardéis mi información para valorar si una revisión médica de GLP-1 puede tener sentido en mi caso."
          />
          <ConsentRow
            checked={Boolean(values.consentPrivacy)}
            onCheckedChange={(checked) =>
              form.setValue("consentPrivacy", Boolean(checked), { shouldValidate: true, shouldDirty: true })
            }
            label="He leído y acepto la información básica de privacidad."
          />
          <ConsentRow
            checked={Boolean(values.marketingConsent)}
            onCheckedChange={(checked) => form.setValue("marketingConsent", Boolean(checked), { shouldDirty: true })}
            label="Acepto recibir novedades por email de forma opcional."
          />

          <div className="rounded-[1.5rem] bg-white/70 p-4 text-sm leading-7 text-muted-foreground">
            No vendemos medicamentos. Este formulario no garantiza receta. Si alguna vez hay valoración médica, la
            decisión clínica corresponde siempre a un médico independiente.
          </div>

          {error ? (
            <div className="flex items-start gap-2 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
              <AlertTriangle className="mt-0.5 h-4 w-4" />
              <p>{error}</p>
            </div>
          ) : null}

          <Button type="submit" size="lg" className="w-full md:w-auto" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Guardando
              </>
            ) : (
              "Enviar formulario"
            )}
          </Button>
        </CardContent>
      </Card>
    </form>
  );
}

function Field({
  label,
  error,
  children
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

function LongField({
  label,
  register,
  error
}: {
  label: string;
  register: UseFormRegisterReturn;
  error?: string;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Textarea rows={4} {...register} />
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  children,
  error
}: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
  error?: string;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder="Selecciona una opción" />
        </SelectTrigger>
        <SelectContent>{children}</SelectContent>
      </Select>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

function ConsentRow({
  checked,
  onCheckedChange,
  label
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex items-start gap-3 rounded-[1.25rem] bg-white/70 px-4 py-4">
      <Checkbox checked={checked} onCheckedChange={(value) => onCheckedChange(Boolean(value))} />
      <span className="text-sm leading-6 text-foreground">{label}</span>
    </label>
  );
}
