import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/buyer")({
  head: () => ({ meta: [{ title: "Buyer Magic Link — KitFlow" }, { name: "description", content: "Global buyers sign in with a magic link." }, { property: "og:title", content: "Buyer Magic Link — KitFlow" }, { property: "og:description", content: "Passwordless buyer access." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Buyer,
});

function Buyer() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b bg-card px-4 py-3">
        <Link to="/" className="font-bold text-primary">KitFlow <span className="font-normal text-muted-foreground">/ SpecProof</span></Link>
        <ThemeToggle />
      </header>
      <main className="grid flex-1 place-items-center px-4 py-8">
        <div className="w-full max-w-md rounded-xl border bg-card p-8 shadow-sm">
          <Mail className="size-8 text-primary" />
          <h1 className="mt-4 text-2xl font-semibold text-primary">Door B — Global Buyer</h1>
          <p className="mt-1 text-sm text-muted-foreground">Your magic link from Apex Sportswear opens the order portal. No password, ever.</p>
          <Input className="mt-6" placeholder="sourcing@yourbrand.co.uk" />
          <Button asChild className="mt-3 w-full"><Link to="/portal">Enter →</Link></Button>
          <Badge className="mt-4 bg-success text-success-foreground hover:bg-success/90"><BadgeCheck className="mr-1 size-4" />Every supplier is SpecProof-audited</Badge>
        </div>
      </main>
    </div>
  );
}
