import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/buyer")({
  head: () => ({ meta: [{ title: "Buyer Magic Link — KitFlow" }, { name: "description", content: "Global buyers sign in with a magic link." }, { property: "og:title", content: "Buyer Magic Link — KitFlow" }, { property: "og:description", content: "Passwordless buyer access." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Buyer,
});

function Buyer() {
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-md rounded-xl border bg-card p-8 shadow-sm">
        <Mail className="size-8 text-primary" />
        <h1 className="mt-4 text-2xl font-semibold text-primary">Door B — Global Buyer</h1>
        <p className="mt-1 text-sm text-muted-foreground">Enter your work email and we'll send a magic link. No password, ever.</p>
        <Input className="mt-6" placeholder="sourcing@yourbrand.co.uk" />
        <Button asChild className="mt-3 w-full"><Link to="/exporter">Continue as demo buyer → view Apex storefront</Link></Button>
        <p className="mt-4 flex items-center text-xs text-success"><BadgeCheck className="mr-1 size-4" /> Every supplier is SpecProof-audited</p>
      </div>
    </div>
  );
}
