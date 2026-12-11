import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BadgeCheck, Camera, Factory } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { CameraProof } from "@/components/camera-proof";
import { ThemeToggle } from "@/components/theme-toggle";
import { acceptJob, setMachinesFree } from "@/lib/kitflow.functions";
import { makerPortalQuery } from "@/lib/kitflow-queries";

export const Route = createFileRoute("/maker")({
  head: () => ({ meta: [{ title: "Karigar Portal — KitFlow" }, { name: "description", content: "Mobile job sheets for Sialkot makers." }, { property: "og:title", content: "Karigar Portal — KitFlow" }, { property: "og:description", content: "Urdu job sheets and live proof for local makers." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(makerPortalQuery()),
  component: Maker,
  errorComponent: MakerError,
  notFoundComponent: () => <p className="p-8">Not found.</p>,
});

function MakerError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return <div className="p-8 text-center"><p>Couldn't load your jobs.</p><Button className="mt-3" onClick={() => { void router.invalidate(); reset(); }}>Try again</Button></div>;
}

function Maker() {
  const { data } = useSuspenseQuery(makerPortalQuery());
  const qc = useQueryClient();
  const [cam, setCam] = useState<string | null>(null);
  const setFreeFn = useServerFn(setMachinesFree);
  const acceptFn = useServerFn(acceptJob);
  const refresh = () => qc.invalidateQueries({ queryKey: ["maker-portal"] });
  const toggle = useMutation({ mutationFn: setFreeFn, onSettled: refresh, onError: () => toast.error("Couldn't save. Try again.") });
  const accept = useMutation({ mutationFn: acceptFn, onSuccess: () => toast.success("Job accepted · کام قبول"), onSettled: refresh, onError: () => toast.error("Couldn't accept. Try again.") });
  const [pendingFree, setPendingFree] = useState<boolean | null>(null);
  const free = toggle.isPending && pendingFree !== null ? pendingFree : data.maker.machines_free;
  return (
    <div className="mx-auto min-h-screen max-w-md px-4 py-6">
      <div className="flex items-center justify-between"><Link to="/" className="text-sm text-muted-foreground">← KitFlow</Link><div className="flex items-center gap-2"><ThemeToggle /><Badge className="bg-success text-success-foreground"><BadgeCheck className="mr-1 size-3.5" />Verified Franking {data.maker.franking_score}/100</Badge></div></div>
      <h1 className="mt-4 flex items-center gap-2 text-xl font-semibold text-primary"><Factory className="size-5" />{data.maker.name}</h1>
      <p className="font-urdu text-sm text-muted-foreground" dir="rtl">اگوکی روڈ، سیالکوٹ</p>
      <label className={`mt-5 flex cursor-pointer items-center justify-between rounded-2xl p-5 transition ${free ? "bg-action text-action-foreground" : "bg-muted text-muted-foreground"}`}>
        <div><p className="text-lg font-bold">{free ? "Machines Free Today" : "Machines Busy"}</p><p className="text-sm opacity-90">Capacity: {data.maker.capacity_per_day} pcs/day</p><p className="font-urdu text-sm" dir="rtl">{free ? "آج مشینیں فارغ ہیں" : "آج مشینیں مصروف ہیں"}</p></div>
        <Switch checked={free} onCheckedChange={(v) => { setPendingFree(v); toggle.mutate({ data: { free: v } }); }} aria-label="Machines free today" className="scale-150" />
      </label>
      <h2 className="mt-6 text-sm font-semibold">Incoming job sheets · <span className="font-urdu">نئے کام</span></h2>
      <div className="mt-3 space-y-3">
        {data.jobs.map((j) => {
          const accepted = j.status === "accepted";
          return (
            <div key={j.id} className="rounded-xl border bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between text-xs text-muted-foreground"><span>#{j.code} · {j.from_company}</span><span className="font-semibold text-primary">{j.pay}</span></div>
              <p dir="rtl" className="mt-2 font-urdu text-base leading-loose">{j.task_ur}</p>
              <p className="text-xs text-muted-foreground">{j.task_en}</p>
              <p dir="rtl" className="font-urdu text-xs text-warning">آخری تاریخ: {j.due_ur}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button size="lg" disabled={accepted || accept.isPending} onClick={() => accept.mutate({ data: { id: j.id } })}>{accepted ? "✓ Accepted · قبول شدہ" : "قبول · Accept"}</Button>
                <Button size="lg" variant="outline" onClick={() => setCam(j.code)}><Camera className="mr-1 size-4" />Proof</Button>
              </div>
            </div>
          );
        })}
      </div>
      <CameraProof open={cam !== null} onOpenChange={(o) => !o && setCam(null)} orderCode={cam ?? "KF-104"} />
    </div>
  );
}
