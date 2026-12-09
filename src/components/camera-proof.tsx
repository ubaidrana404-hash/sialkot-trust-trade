import { useEffect, useRef, useState } from "react";
import { Camera, MapPin, ShieldCheck, X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { saveProof } from "@/lib/kitflow.functions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const SIALKOT = { lat: 32.4945, lng: 74.5229 };

export function CameraProof({ open, onOpenChange, orderCode = "KF-104" }: { open: boolean; onOpenChange: (o: boolean) => void; orderCode?: string }) {
  const qc = useQueryClient();
  const save = useServerFn(saveProof);
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: () => { toast.success("Proof saved"); void qc.invalidateQueries({ queryKey: ["proofs", orderCode] }); onOpenChange(false); },
    onError: () => toast.error("Couldn't save the proof. Please try again."),
  });
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [shot, setShot] = useState<{ url: string; stamp: string; coords: string } | null>(null);
  const [kind, setKind] = useState<"GSM scale" | "Leather mm gauge">("GSM scale");
  const [pos, setPos] = useState(SIALKOT);

  useEffect(() => {
    if (!open) return;
    setShot(null); setError(null);
    navigator.geolocation?.getCurrentPosition((p) => setPos({ lat: p.coords.latitude, lng: p.coords.longitude }), () => setPos(SIALKOT));
    if (!navigator.mediaDevices?.getUserMedia) { setError("This device has no live camera access."); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then((s) => { streamRef.current = s; if (videoRef.current) { videoRef.current.srcObject = s; void videoRef.current.play(); } })
      .catch(() => setError("Camera permission was denied. Live capture is required — gallery uploads are blocked."));
    return () => { streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current = null; };
  }, [open]);

  function snap() {
    const v = videoRef.current; if (!v || !v.videoWidth) return;
    const scale = Math.min(1, 1024 / v.videoWidth);
    const c = document.createElement("canvas"); c.width = Math.round(v.videoWidth * scale); c.height = Math.round(v.videoHeight * scale);
    const ctx = c.getContext("2d"); if (!ctx) return;
    ctx.drawImage(v, 0, 0, c.width, c.height);
    const coords = `${pos.lat.toFixed(4)}° N, ${pos.lng.toFixed(4)}° E · Sialkot, PK`;
    const stamp = new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";
    const h = Math.max(70, c.height * 0.14);
    ctx.fillStyle = "rgba(10,20,50,0.75)"; ctx.fillRect(0, c.height - h, c.width, h);
    ctx.fillStyle = "#fff"; ctx.font = `bold ${h * 0.28}px sans-serif`;
    ctx.fillText(`SpecProof · ${kind} · ${orderCode}`, 16, c.height - h * 0.58);
    ctx.font = `${h * 0.22}px monospace`; ctx.fillText(`${coords}  |  ${stamp}`, 16, c.height - h * 0.2);
    setShot({ url: c.toDataURL("image/jpeg", 0.8), stamp, coords });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Camera className="size-5" />Live Quality Proof</DialogTitle></DialogHeader>
        <div className="flex gap-2">
          {(["GSM scale", "Leather mm gauge"] as const).map((k) => <Button key={k} size="sm" variant={kind === k ? "default" : "outline"} onClick={() => setKind(k)}>{k}</Button>)}
        </div>
        <p className="flex items-center gap-1 text-xs text-muted-foreground"><X className="size-3.5 text-destructive" />Gallery uploads blocked — live camera capture only.</p>
        {error ? <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{error}</div> : shot ? (
          <div className="overflow-hidden rounded-lg border">
            <img src={shot.url} alt={`${kind} proof photo`} className="w-full" />
            <div className="space-y-1 p-3 text-sm">
              <p className="flex items-center gap-1 font-medium text-success"><ShieldCheck className="size-4" />Proof card sealed</p>
              <p className="flex items-center gap-1 text-muted-foreground"><MapPin className="size-3.5" />{shot.coords}</p>
              <p className="font-mono text-xs text-muted-foreground">{shot.stamp}</p>
            </div>
          </div>
        ) : <video ref={videoRef} playsInline muted className="aspect-video w-full rounded-lg bg-muted object-cover" />}
        <div className="flex gap-2">
          {shot ? <><Button variant="outline" className="flex-1" onClick={() => { onOpenChange(false); setTimeout(() => onOpenChange(true), 50); }}>Retake</Button><Button className="flex-1 bg-success text-success-foreground hover:bg-success/90" disabled={mutation.isPending} onClick={() => mutation.mutate({ data: { orderCode, kind, lat: pos.lat, lng: pos.lng, imageData: shot.url } })}>{mutation.isPending ? "Saving…" : "Save Proof"}</Button></>
            : <Button className="w-full" disabled={!!error} onClick={snap}><Camera className="mr-1 size-4" />Snap proof</Button>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
