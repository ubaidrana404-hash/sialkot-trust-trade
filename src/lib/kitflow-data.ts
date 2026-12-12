export type Currency = "USD" | "GBP" | "EUR" | "PKR";
export const currencies: Record<Currency, { symbol: string; rate: number }> = {
  USD: { symbol: "$", rate: 1 },
  GBP: { symbol: "£", rate: 0.79 },
  EUR: { symbol: "€", rate: 0.92 },
  PKR: { symbol: "Rs", rate: 278 },
};
export function formatPrice(usd: number, c: Currency) {
  const cur = currencies[c];
  const v = usd * cur.rate;
  return `${cur.symbol}${c === "PKR" ? Math.round(v).toLocaleString() : v.toFixed(2)}`;
}

export type Lead = { id: number; brand: string; country: "UK" | "US"; niche: string; city: string; ig: string; followers: string; moq: string; status: "New" | "Queued" | "Sent" | "Replied" };
export const leads: Lead[] = [
  { id: 1, brand: "Ironclad Athletics", country: "UK", niche: "Gymwear", city: "Manchester", ig: "@ironclad.ath", followers: "84k", moq: "300 pcs", status: "New" },
  { id: 2, brand: "Northbound Leather Co.", country: "UK", niche: "Leather", city: "Leeds", ig: "@northboundleather", followers: "22k", moq: "100 pcs", status: "Queued" },
  { id: 3, brand: "Liftlab Supply", country: "US", niche: "Gymwear", city: "Austin, TX", ig: "@liftlab", followers: "140k", moq: "500 pcs", status: "Sent" },
  { id: 4, brand: "Concrete Saints", country: "US", niche: "Streetwear", city: "Brooklyn, NY", ig: "@concretesaints", followers: "61k", moq: "250 pcs", status: "Replied" },
  { id: 5, brand: "Kinetic Combat", country: "UK", niche: "Combat Sports", city: "Birmingham", ig: "@kineticcombat", followers: "37k", moq: "200 pcs", status: "New" },
  { id: 6, brand: "Saddle & Stitch", country: "US", niche: "Leather", city: "Nashville, TN", ig: "@saddleandstitch", followers: "19k", moq: "50 pcs", status: "New" },
  { id: 7, brand: "Repz Collective", country: "UK", niche: "Gymwear", city: "London", ig: "@repzcollective", followers: "210k", moq: "1,000 pcs", status: "Queued" },
  { id: 8, brand: "Westside Hoops", country: "US", niche: "Teamwear", city: "Los Angeles, CA", ig: "@westsidehoops", followers: "45k", moq: "300 pcs", status: "New" },
];

export type Product = { id: string; name: string; category: string; description: string; usd: number; moq: number; options: { label: string; usd: number }[] };
export const products: Product[] = [
  { id: "p1", name: "Heavyweight Oversized Hoodie", category: "Streetwear", description: "Brushed fleece with reinforced seams and a clean, premium oversized fit.\nCustom colors, labels, and export-ready packing available.", usd: 11.5, moq: 100, options: [{ label: "280 GSM Fleece", usd: 0 }, { label: "350 GSM Fleece", usd: 1.8 }, { label: "400 GSM French Terry", usd: 2.6 }] },
  { id: "p2", name: "Café Racer Biker Jacket", category: "Leather", description: "Hand-finished Sialkot leather with a durable lining and classic racer profile.\nCustom hardware, sizing, and private-label details available.", usd: 68, moq: 50, options: [{ label: "1.2mm Cowhide", usd: 0 }, { label: "1.0mm Lambskin", usd: 14 }, { label: "1.4mm Buffalo", usd: 6 }] },
  { id: "p3", name: "Seamless Training Leggings", category: "Gymwear", description: "Stretch nylon-spandex construction for supportive, sweat-ready training.\nSquat-proof options with custom colors and branded trims.", usd: 6.2, moq: 200, options: [{ label: "240 GSM Nylon-Spandex", usd: 0 }, { label: "280 GSM Squat-proof", usd: 0.9 }] },
  { id: "p4", name: "Pro Boxing Gloves 12oz", category: "Combat", description: "Impact-absorbing training gloves with secure wrist support and clean finishing.\nChoose genuine leather or synthetic material for your market.", usd: 14.8, moq: 100, options: [{ label: "1.2mm Cowhide", usd: 0 }, { label: "PU Synthetic", usd: -4.5 }] },
  { id: "p5", name: "Sublimated Football Kit", category: "Teamwear", description: "Breathable interlock teamwear with vivid, wash-fast sublimated artwork.\nMade to your club colors, sizing chart, and crest placement.", usd: 9.4, moq: 150, options: [{ label: "140 GSM Interlock", usd: 0 }, { label: "160 GSM Birdseye Mesh", usd: 0.7 }] },
  { id: "p6", name: "Pump Cover Tee", category: "Gymwear", description: "Soft cotton training tee with a relaxed cut for gym and everyday wear.\nCustom wash, screen print, and woven-label options for your brand.", usd: 4.9, moq: 200, options: [{ label: "220 GSM Cotton", usd: 0 }, { label: "280 GSM Acid Wash", usd: 1.4 }] },
];

export const productImages: Record<string, { src: string; alt: string; label: string; tier: string }> = {
  p1: { src: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=85", alt: "Premium heavyweight sportswear hoodie", label: "280–400 GSM", tier: "500+ pcs" },
  p2: { src: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=85", alt: "Crafted black leather biker jacket", label: "Genuine leather", tier: "500+ pcs" },
  p3: { src: "https://images.unsplash.com/photo-1506629905607-d9c297d49d7d?auto=format&fit=crop&w=1000&q=85", alt: "Performance training apparel", label: "240 GSM", tier: "500+ pcs" },
  p4: { src: "https://images.unsplash.com/photo-1517438322307-e67111335449?auto=format&fit=crop&w=1000&q=85", alt: "Boxing and combat sports training gear", label: "12 oz · Cowhide", tier: "500+ pcs" },
  p5: { src: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=85", alt: "Football teamwear ready for custom production", label: "Custom team kits", tier: "500+ pcs" },
  p6: { src: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=85", alt: "Premium cotton compression training tee", label: "220–280 GSM", tier: "500+ pcs" },
};

export type MarginInput = { qty: number; fabricPerPc: number; cmtPerPc: number; printPerPc: number; freightTotal: number; sellPerPc: number };
export function calcMargin(m: MarginInput) {
  const cost = m.qty * (m.fabricPerPc + m.cmtPerPc + m.printPerPc) + m.freightTotal;
  const revenue = m.qty * m.sellPerPc;
  const profit = revenue - cost;
  return { cost, revenue, profit, marginPct: revenue > 0 ? (profit / revenue) * 100 : 0 };
}

export type ShipMode = "sample-dhl" | "bulk-air" | "bulk-sea";
export const shipModes: Record<ShipMode, { label: string; qty: number; perKg: number; days: string; dutyPct: number }> = {
  "sample-dhl": { label: "Sample + DHL Express", qty: 3, perKg: 14, days: "3–5 days", dutyPct: 12 },
  "bulk-air": { label: "Bulk + Air Freight", qty: 500, perKg: 4.2, days: "7–10 days", dutyPct: 12 },
  "bulk-sea": { label: "Bulk + Sea Freight", qty: 500, perKg: 0.9, days: "28–35 days", dutyPct: 12 },
};
/** DDP landed cost: (unit + freight/pc) plus import duty on that subtotal. */
export function landedQuote(unitUsd: number, kgPerPc: number, mode: ShipMode) {
  const m = shipModes[mode];
  const freightPerPc = kgPerPc * m.perKg;
  const duty = (unitUsd + freightPerPc) * (m.dutyPct / 100);
  const landedPerPc = unitUsd + freightPerPc + duty;
  return { qty: m.qty, freightPerPc, duty, landedPerPc, total: landedPerPc * m.qty };
}
