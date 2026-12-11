import { Link } from "@tanstack/react-router";
import { Search, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ThemeToggle } from "@/components/theme-toggle";
import { currencies, type Currency } from "@/lib/kitflow-data";

export function TopBar({ currency, onCurrency }: { currency: Currency; onCurrency: (c: Currency) => void }) {
  return (
    <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link to="/" className="flex shrink-0 items-center gap-2 font-bold text-primary">
          <span className="grid size-8 place-items-center rounded-md bg-action text-action-foreground"><ShieldCheck className="size-5" /></span>
          <span className="hidden sm:inline">KitFlow <span className="font-normal text-muted-foreground">/ SpecProof</span></span>
        </Link>
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search 'gym hoodie 350 GSM', 'cowhide jacket', 'boxing gloves'…" />
        </div>
        <Select value={currency} onValueChange={(v) => onCurrency(v as Currency)}>
          <SelectTrigger className="w-20 shrink-0 sm:w-28" aria-label="Currency"><SelectValue /></SelectTrigger>
          <SelectContent>
            {(Object.keys(currencies) as Currency[]).map((c) => (
              <SelectItem key={c} value={c}>{c} {currencies[c].symbol}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <ThemeToggle />
        <Button size="sm" className="shrink-0" onClick={() => toast.success("RFQ draft started — verified makers will quote within 24h.")}>Post RFQ</Button>
      </div>
    </header>
  );
}
