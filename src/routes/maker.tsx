import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BadgeCheck, Camera, Factory } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { CameraProof } from "@/components/camera-proof";

export const Route = createFileRoute("/maker")({
  head: () => ({ meta: [{ title: "Karigar Portal — KitFlow" }, { name: "description", content: "Mobile job sheets for Sialkot makers." }, { property: "og:title", content: "Karigar Portal — KitFlow" }, { property: "og:description", content: "Urdu job sheets and live proof for local makers." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Maker,
});

const jobs = [
  { id: "KF-104", from: "Apex Sportswear", ur: "500 ہوڈی · 420 جی ایس ایم فلیس · ڈبل نیڈل · پف پرنٹ فرنٹ", en: "500 Puff-Print Hoodies, 420 GSM", due: "28 دسمبر", pay: "Rs 1,25,000" },
  { id: "KF-109", from: "Apex Sportswear", ur: "120 باکسنگ دستانے · 1.2 ملی میٹر گائے کا چمڑا", en: "120 Boxing Gloves, 1.2mm cowhide", due: "20 دسمبر", pay: "Rs 36,000" },
  { id: "KF-112", from: "Northstar Leather", ur: "60 بائیکر جیکٹ · کٹنگ اور سلائی", en: "60 Biker Jackets — cut & stitch", due: "5 جنوری", pay: "Rs 84,000" },
];

function Maker() {
  const [free, setFree] = useState(true);
  const [cam, setCam] = useState(false);
  return (
    <div className="mx-auto min-h-screen max-w-md px-4 py-6">
      <div className="flex items-center justify-between"><Link to="/" className="text-sm text-muted-foreground">← KitFlow</Link><Badge className="bg-success text-success-foreground"><BadgeCheck className="mr-1 size-3.5" />Verified Franking 96/100</Badge></div>
      <h1 className="mt-4 flex items-center gap-2 text-xl font-semibold text-primary"><Factory className="size-5" />Ustad Rashid Workshop</h1>
      <p className="font-urdu text-sm text-muted-foreground" dir="rtl">اگوکی روڈ، سیالکوٹ</p>
      <label className={`mt-5 flex cursor-pointer items-center justify-between rounded-2xl p-5 transition ${free ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"}`}>
        <div><p className="text-lg font-bold">{free ? "Machines Free Today" : "Machines Busy"}</p><p className="text-sm opacity-90">Capacity: 350 pcs/day</p><p className="font-urdu text-sm" dir="rtl">{free ? "آج مشینیں فارغ ہیں" : "آج مشینیں مصروف ہیں"}</p></div>
        <Switch checked={free} onCheckedChange={setFree} aria-label="Machines free today" className="scale-150" />
      </label>
      <h2 className="mt-6 text-sm font-semibold">Incoming job sheets · <span className="font-urdu">نئے کام</span></h2>
      <div className="mt-3 space-y-3">
        {jobs.map((j) => (
          <div key={j.id} className="rounded-xl border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground"><span>#{j.id} · {j.from}</span><span className="font-semibold text-primary">{j.pay}</span></div>
            <p dir="rtl" className="mt-2 font-urdu text-base leading-loose">{j.ur}</p>
            <p className="text-xs text-muted-foreground">{j.en}</p>
            <p dir="rtl" className="font-urdu text-xs text-warning-foreground">آخری تاریخ: {j.due}</p>
            <div className="mt-3 grid grid-cols-2 gap-2"><Button size="lg" className="bg-success text-success-foreground hover:bg-success/90">قبول · Accept</Button><Button size="lg" variant="outline" onClick={() => setCam(true)}><Camera className="mr-1 size-4" />Proof</Button></div>
          </div>
        ))}
      </div>
      <CameraProof open={cam} onOpenChange={setCam} />
    </div>
  );
}
