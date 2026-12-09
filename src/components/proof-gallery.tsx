import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { proofsQuery } from "@/lib/kitflow-queries";

export function ProofGallery({ orderCode, limit = 6 }: { orderCode: string; limit?: number }) {
  const { data, isPending, isError } = useQuery(proofsQuery(orderCode));
  if (isPending) return <p className="text-sm text-muted-foreground">Loading proofs…</p>;
  if (isError) return <p className="text-sm text-destructive">Couldn't load proofs.</p>;
  if (data.length === 0) return <p className="text-sm text-muted-foreground">No live proofs saved yet for {orderCode}.</p>;
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {data.slice(0, limit).map((p) => (
        <figure key={p.id} className="overflow-hidden rounded-lg border bg-card">
          <img src={p.image_data} alt={`${p.kind} proof for ${p.order_code}`} loading="lazy" className="aspect-video w-full object-cover" />
          <figcaption className="p-2 text-xs"><p className="font-medium">{p.kind}</p><p className="flex items-center gap-1 text-muted-foreground"><MapPin className="size-3" />{p.lat.toFixed(4)}°, {p.lng.toFixed(4)}°</p><p className="font-mono text-muted-foreground">{new Date(p.captured_at).toISOString().replace("T", " ").slice(0, 19)} UTC</p></figcaption>
        </figure>
      ))}
    </div>
  );
}
