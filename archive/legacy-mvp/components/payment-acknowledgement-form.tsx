"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export function PaymentAcknowledgementForm({
  paymentSessionId
}: {
  paymentSessionId: string;
}) {
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      <label className="flex items-start gap-3 rounded-[1.5rem] border border-border/70 bg-white/75 p-4 text-sm leading-7">
        <Checkbox checked={accepted} onCheckedChange={(checked) => setAccepted(Boolean(checked))} />
        <span>Entiendo que el pago corresponde a la evaluación médica y no garantiza la emisión de una receta.</span>
      </label>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          size="lg"
          disabled={!accepted || isPending}
          onClick={() =>
            startTransition(async () => {
              setError(null);
              const response = await fetch("/api/payments/create-session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ paymentSessionId, acknowledgementAccepted: accepted })
              });

              const payload = (await response.json()) as { redirectTo?: string; error?: string };
              if (!response.ok || !payload.redirectTo) {
                setError(payload.error ?? "No se pudo iniciar el pago.");
                return;
              }
              if (payload.redirectTo.startsWith("http")) {
                window.location.assign(payload.redirectTo);
                return;
              }
              window.location.assign(payload.redirectTo);
            })
          }
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Preparando pago
            </>
          ) : (
            "Continuar al pago"
          )}
        </Button>
        <p className="text-xs text-muted-foreground">La medicación, si procede, nunca se compra en esta plataforma.</p>
      </div>
    </div>
  );
}
