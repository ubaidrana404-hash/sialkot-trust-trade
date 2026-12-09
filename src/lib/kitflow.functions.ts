import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const MAKER_ID = "00000000-0000-0000-0000-0000000000a1";
const admin = async () => (await import("@/integrations/supabase/client.server")).supabaseAdmin;

export const getMakerPortal = createServerFn({ method: "GET" }).handler(async () => {
  const db = await admin();
  const [m, j] = await Promise.all([
    db.from("makers").select("id,name,machines_free,capacity_per_day,franking_score").eq("id", MAKER_ID).single(),
    db.from("karigar_jobs").select("id,code,from_company,task_ur,task_en,due_ur,pay,status").order("sort"),
  ]);
  if (m.error) throw new Error("Could not load maker");
  if (j.error) throw new Error("Could not load jobs");
  return { maker: m.data, jobs: j.data };
});

export const setMachinesFree = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ free: z.boolean() }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { error } = await db.from("makers").update({ machines_free: data.free, updated_at: new Date().toISOString() }).eq("id", MAKER_ID);
    if (error) throw new Error("Could not save capacity");
    return { ok: true };
  });

export const acceptJob = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { error } = await db.from("karigar_jobs").update({ status: "accepted", accepted_at: new Date().toISOString() }).eq("id", data.id);
    if (error) throw new Error("Could not accept job");
    return { ok: true };
  });

export const getOrders = createServerFn({ method: "GET" }).handler(async () => {
  const db = await admin();
  const { data, error } = await db.from("orders").select("id,code,buyer,exporter,product,qty,spec,status,due_date").order("code");
  if (error) throw new Error("Could not load orders");
  return data;
});

export const listProofs = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ orderCode: z.string().max(20) }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: rows, error } = await db.from("proof_logs").select("id,order_code,kind,lat,lng,captured_at,image_data").eq("order_code", data.orderCode).order("captured_at", { ascending: false }).limit(6);
    if (error) throw new Error("Could not load proofs");
    return rows;
  });

export const saveProof = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({
    orderCode: z.string().max(20),
    kind: z.enum(["GSM scale", "Leather mm gauge"]),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    imageData: z.string().startsWith("data:image/jpeg;base64,").max(1_500_000),
  }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { error } = await db.from("proof_logs").insert({ order_code: data.orderCode, kind: data.kind, lat: data.lat, lng: data.lng, image_data: data.imageData, captured_at: new Date().toISOString() });
    if (error) throw new Error("Could not save proof");
    return { ok: true };
  });
