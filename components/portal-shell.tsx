import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PortalShell({
  title,
  subtitle,
  children,
  role
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  role: "doctor" | "admin";
}) {
  return (
    <main className="min-h-screen bg-muted/40">
      <div className="container-shell py-8">
        <div className="mb-8 flex flex-col gap-4 rounded-[1.75rem] border bg-card p-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">{role === "doctor" ? "Portal médico" : "Portal admin"}</p>
            <h1 className="mt-2 text-3xl font-semibold">{title}</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <Link href="/">Sitio público</Link>
            </Button>
            <form action="/api/auth/logout" method="post">
              <Button variant="secondary" type="submit">
                Cerrar sesión
              </Button>
            </form>
          </div>
        </div>
        {children}
      </div>
    </main>
  );
}
