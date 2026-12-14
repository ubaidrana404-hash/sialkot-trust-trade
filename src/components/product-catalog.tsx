import { useState } from "react";
import { Copy, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProductThumbnail } from "@/components/portal-ui";
import { currencies, formatPrice, products, type Currency } from "@/lib/kitflow-data";

const buyerLink = "https://kitflow.com/apex-sportswear";

export function ProductCatalog({ editable = false }: { editable?: boolean }) {
  const [currency, setCurrency] = useState<Currency>("USD");
  const [specs, setSpecs] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const editingProduct = products.find((product) => product.id === editingId);

  const shareBuyerLink = async () => {
    try {
      await navigator.clipboard.writeText(buyerLink);
      toast.success("Buyer catalog link copied");
    } catch {
      toast.error("Clipboard access is unavailable in this browser.");
    }
  };

  return (
    <section aria-labelledby="product-catalog-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF6A00]">Apex Sportswear · Sialkot</p>
          <h1 id="product-catalog-heading" className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">Product Catalog</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">31 export styles · reference photos where available, studio assets pending on remaining styles · FOB specs</p>
        </div>
        <Select value={currency} onValueChange={(value) => setCurrency(value as Currency)}>
          <SelectTrigger className="w-28" aria-label="Catalog currency"><SelectValue /></SelectTrigger>
          <SelectContent>{(Object.keys(currencies) as Currency[]).map((value) => <SelectItem key={value} value={value}>{value} {currencies[value].symbol}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => {
          const option = product.options.find((item) => item.label === specs[product.id]) ?? product.options[0];
          return (
            <article key={product.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
              <ProductThumbnail productId={product.id} />
              <div className="p-4">
                <Badge variant="secondary">{product.category}</Badge>
                <h2 className="mt-2 text-base font-bold text-slate-950 dark:text-white">{product.name}</h2>
                <p className="mt-1 min-h-10 text-sm leading-5 text-slate-600 dark:text-slate-300">{product.description}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Spec</span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-100">{option?.label}</span>
                </div>
                <p className="mt-3 text-lg font-extrabold tabular-nums text-slate-950 dark:text-white">
                  {formatPrice(product.usd + (option?.usd ?? 0), currency)}
                  <span className="ml-1 text-xs font-medium text-slate-500 dark:text-slate-400">FOB / pc · MOQ {product.moq}</span>
                </p>
                <div className="mt-4 flex gap-2">
                  {editable && <Button type="button" size="sm" variant="outline" className="min-w-0 flex-1" onClick={() => setEditingId(product.id)}><Pencil className="mr-1 size-4 shrink-0" />Edit Spec</Button>}
                  <Button type="button" size="sm" className="min-w-0 flex-1 bg-[#FF6A00] text-white hover:bg-orange-500" onClick={() => void shareBuyerLink()}><Copy className="mr-1 size-4 shrink-0" />Share Buyer Link</Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <Dialog open={editingId !== null} onOpenChange={(open) => !open && setEditingId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit {editingProduct?.name} spec</DialogTitle></DialogHeader>
          {editingProduct && (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Choose the fabric or material specification for this export listing.</p>
              {editingProduct.options.map((option) => (
                <button
                  type="button"
                  key={option.label}
                  onClick={() => { setSpecs((current) => ({ ...current, [editingProduct.id]: option.label })); setEditingId(null); toast.success("Product spec updated"); }}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm ${((specs[editingProduct.id] ?? editingProduct.options[0]?.label) === option.label) ? "border-[#FF6A00] bg-orange-50 dark:bg-orange-950/30" : "hover:bg-muted"}`}
                >
                  {option.label}<span className="font-semibold tabular-nums">{formatPrice(editingProduct.usd + option.usd, currency)} FOB</span>
                </button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
