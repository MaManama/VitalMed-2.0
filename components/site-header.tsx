import Link from "next/link";
import { HeartPulse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { brand } from "@/lib/marketing-content";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border/60 bg-background/92 backdrop-blur-xl">
      <div className="container-shell flex h-20 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-glow">
            <HeartPulse className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="display-font block text-3xl leading-none">{brand.name}</span>
            <span className="block text-xs text-muted-foreground">{brand.tagline}</span>
          </span>
        </Link>

        <Button asChild size="sm">
          <Link href="/intake">Abrir formulario</Link>
        </Button>
      </div>
    </header>
  );
}
