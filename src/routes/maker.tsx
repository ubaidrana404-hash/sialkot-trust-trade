import { createFileRoute, Link } from "@tanstack/react-router";
import { Camera, Hammer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/maker")({
  head: () => ({ meta: [{ title: "Karigar Jobs — KitFlow" }, { name: "description", content: "Job cards for Sialkot makers." }, { property: "og:title", content: "Karigar Jobs — KitFlow" }, { property: "og:description", content: "Job cards and proof uploads for local makers." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Maker,
});

const jobs = [
  { id: "JC-2291", task: "Stitch 120 boxing gloves (1.2mm cowhide)", due: "14 Dec", pay: "Rs 36,000", status: "In progress" },
  { id: "JC-2304", task: "Embroider logo on 300 hoodies", due: "18 Dec", pay: "Rs 27,000", status: "New" },
  { id: "JC-2287", task: "Cut panels — 60 biker jackets", due: "Done", pay: "Rs 42,000", status: "Proof approved" },
];

function Maker() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/" className="text-sm text-muted-foreground">← Back</Link>
      <h1 className="mt-2 flex items-center gap-2 text-2xl font-semibold text-primary"><Hammer className="size-6" /> Door C — Karigar Job Cards</h1>
      <p className="text-sm text-muted-foreground">Ustad Rashid Workshop · Ugoki Road, Sialkot</p>
      <div className="mt-6 space-y-3">
        {jobs.map((j) => (
          <div key={j.id} className="rounded-lg border bg-card p-4">
            <div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">{j.id}</span><Badge className={j.status === "Proof approved" ? "bg-success text-success-foreground" : ""} variant={j.status === "New" ? "secondary" : "default"}>{j.status}</Badge></div>
            <p className="mt-2 font-medium">{j.task}</p>
            <div className="mt-2 flex items-center justify-between text-sm"><span>Due {j.due} · <b>{j.pay}</b></span><Button size="sm" variant="outline"><Camera className="mr-1 size-4" />Upload proof</Button></div>
          </div>
        ))}
      </div>
    </div>
  );
}
