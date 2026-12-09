import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Super Admin — KitFlow" }, { name: "description", content: "Owner panel preview." }, { name: "robots", content: "noindex" }, { property: "og:title", content: "Super Admin — KitFlow" }, { property: "og:description", content: "Owner panel preview." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Admin,
});

const initial = [
  { id: "TX-8812", who: "Apex Sportswear", method: "Raast", amount: "Rs 24,900", ref: "RAAST-03xx-7712", plan: "Pro Exporter (monthly)" },
  { id: "TX-8815", who: "Ustad Rashid Workshop", method: "JazzCash", amount: "Rs 2,500", ref: "JC-0300-118843", plan: "Karigar Verified" },
  { id: "TX-8819", who: "Hamza Leather Works", method: "Raast", amount: "Rs 49,900", ref: "RAAST-03xx-9021", plan: "Pro Exporter (yearly)" },
  { id: "TX-8823", who: "Kinetic Combat (UK)", method: "JazzCash", amount: "Rs 24,750", ref: "JC-0321-550192", plan: "QC Inspection ×1" },
];
const inspectors = [
  { name: "Waqas K.", job: "KF-104 · Apex Sportswear", eta: "Tomorrow 10:00", status: "Dispatched" },
  { name: "Ayesha R.", job: "KF-097 · Hamza Leather", eta: "On site", status: "Inspecting" },
  { name: "Bilal M.", job: "KF-091 · Sialkot Gloves Co.", eta: "Report sent", status: "Completed" },
  { name: "Unassigned", job: "KF-112 · Northstar Leather", eta: "—", status: "Pending" },
];

function Admin() {
  const [rows, setRows] = useState(initial);
  const act = (id: string, ok: boolean) => { setRows((r) => r.filter((x) => x.id !== id)); toast[ok ? "success" : "error"](`${id} ${ok ? "approved" : "rejected"}`); };
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/" className="text-sm text-muted-foreground">← KitFlow</Link>
      <h1 className="mt-2 flex items-center gap-2 text-2xl font-semibold text-primary"><ShieldCheck className="size-6" />Super Admin Preview</h1>
      <h2 className="mt-6 font-semibold">Raast / JazzCash manual approval queue <Badge variant="secondary">{rows.length}</Badge></h2>
      <div className="mt-3 overflow-x-auto rounded-xl border bg-card">
        <Table>
          <TableHeader><TableRow><TableHead>Txn</TableHead><TableHead>Account</TableHead><TableHead>Method</TableHead><TableHead>Amount</TableHead><TableHead>Reference</TableHead><TableHead>For</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 && <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">Queue clear.</TableCell></TableRow>}
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono text-xs">{r.id}</TableCell><TableCell className="font-medium">{r.who}</TableCell>
                <TableCell><Badge className={r.method === "Raast" ? "" : "bg-warning text-warning-foreground"}>{r.method}</Badge></TableCell>
                <TableCell>{r.amount}</TableCell><TableCell className="font-mono text-xs">{r.ref}</TableCell><TableCell className="text-muted-foreground">{r.plan}</TableCell>
                <TableCell className="flex gap-2"><Button size="sm" className="bg-success text-success-foreground hover:bg-success/90" onClick={() => act(r.id, true)}>Approve</Button><Button size="sm" variant="outline" onClick={() => act(r.id, false)}>Reject</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <h2 className="mt-8 font-semibold">QC inspector dispatch</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {inspectors.map((i) => (
          <div key={i.job} className="rounded-lg border bg-card p-4">
            <Badge className={i.status === "Completed" ? "bg-success text-success-foreground" : i.status === "Pending" ? "bg-warning text-warning-foreground" : ""} variant={i.status === "Inspecting" ? "secondary" : "default"}>{i.status}</Badge>
            <p className="mt-2 font-medium">{i.name}</p><p className="text-sm text-muted-foreground">{i.job}</p><p className="text-xs">{i.eta}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
