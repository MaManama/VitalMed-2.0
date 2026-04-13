"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PortalLoginForm({ role }: { role: "doctor" | "admin" }) {
  const router = useRouter();
  const [email, setEmail] = useState(role === "doctor" ? "elena@clarasalud.demo" : "admin@clarasalud.demo");
  const [password, setPassword] = useState(role === "doctor" ? "doctor123" : "admin123");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Email</Label>
        <Input value={email} onChange={(event) => setEmail(event.target.value)} />
      </div>
      <div className="space-y-2">
        <Label>Contraseña</Label>
        <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button
        className="w-full"
        onClick={() =>
          startTransition(async () => {
            setError(null);
            const response = await fetch("/api/auth/login", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email, password, role })
            });

            if (!response.ok) {
              const payload = (await response.json()) as { error?: string };
              setError(payload.error ?? "No se pudo iniciar sesión.");
              return;
            }

            router.push(role === "doctor" ? "/doctor/casos" : "/admin");
          })
        }
        disabled={isPending}
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Entrando
          </>
        ) : (
          "Entrar"
        )}
      </Button>
      <p className="text-xs leading-6 text-muted-foreground">
        Acceso restringido. En producción, sustituir por autenticación real con verificación profesional y sesiones seguras.
      </p>
    </div>
  );
}
