import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="container-shell flex min-h-screen flex-col items-center justify-center py-16 text-center">
      <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">404</p>
      <h1 className="mt-4 text-4xl font-semibold">No encontramos esta página</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        La versión activa de esta web es muy simple y sólo tiene portada, formulario y página de gracias.
      </p>
      <div className="mt-8 flex gap-3">
        <Button asChild>
          <Link href="/">Volver al inicio</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/intake">Abrir formulario</Link>
        </Button>
      </div>
    </main>
  );
}
