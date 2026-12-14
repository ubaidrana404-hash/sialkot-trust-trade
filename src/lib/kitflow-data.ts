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

export type Product = { id: string; name: string; category: "Clothing" | "Sportswear" | "Leather"; garmentId: string; description: string; usd: number; moq: number; options: { label: string; usd: number }[] };
export const products: Product[] = [
  { id: "p1", name: "Heavyweight Pullover Hoodie", category: "Clothing", garmentId: "hoodie", description: "Brushed cotton fleece, ribbed cuffs and waistband, and a front kangaroo pocket.", usd: 11.5, moq: 100, options: [{ label: "280 GSM Cotton Fleece", usd: 0 }, { label: "350 GSM Cotton Fleece", usd: 1.8 }, { label: "400 GSM French Terry", usd: 2.6 }] },
  { id: "p2", name: "Leather Biker / Moto Jacket", category: "Leather", garmentId: "biker-jacket", description: "Sialkot-cut leather with asymmetric front zip and reinforced moto seams.", usd: 68, moq: 50, options: [{ label: "1.2mm Full-Grain Cowhide", usd: 0 }, { label: "1.0mm Lambskin", usd: 14 }, { label: "1.4mm Buffalo", usd: 6 }] },
  { id: "p3", name: "Cargo / Jogger Pants", category: "Clothing", garmentId: "cargo-jogger", description: "Full-length twill joggers with cargo pockets, drawcord waist and ankle cuffs.", usd: 12.2, moq: 100, options: [{ label: "280 GSM Cotton Twill", usd: 0 }, { label: "320 GSM Cotton Twill", usd: 1.1 }] },
  { id: "p4", name: "Leather Boxing Gloves", category: "Leather", garmentId: "boxing-gloves", description: "Anatomical padded gloves with a secure hook-and-loop wrist strap.", usd: 14.8, moq: 100, options: [{ label: "12 oz Cowhide", usd: 0 }, { label: "16 oz Cowhide", usd: 2.5 }] },
  { id: "p5", name: "Football / Soccer Kit", category: "Sportswear", garmentId: "soccer-kit", description: "Breathable jersey-and-shorts kit with custom team colors and crest.", usd: 9.4, moq: 150, options: [{ label: "140 GSM Polyester Interlock", usd: 0 }, { label: "160 GSM Birdseye Mesh", usd: 0.7 }] },
  { id: "p6", name: "Crewneck T-Shirt", category: "Clothing", garmentId: "tee", description: "Classic short-sleeve crew tee with a clean, export-ready cotton jersey finish.", usd: 4.9, moq: 200, options: [{ label: "220 GSM Combed Cotton", usd: 0 }, { label: "280 GSM Heavy Cotton", usd: 1.4 }] },
  { id: "p7", name: "Zip-Up Hoodie", category: "Clothing", garmentId: "zip-hoodie", description: "Full-zip fleece hoodie with split pockets and ribbed trims.", usd: 13.8, moq: 100, options: [{ label: "350 GSM Cotton Fleece", usd: 0 }] },
  { id: "p8", name: "Cotton Pique Polo Shirt", category: "Clothing", garmentId: "polo", description: "Collared polo with two-button placket and reinforced knit trims.", usd: 6.8, moq: 150, options: [{ label: "220 GSM Cotton Pique", usd: 0 }, { label: "240 GSM Cotton Pique", usd: 0.8 }] },
  { id: "p9", name: "Rib-Trim Fleece Sweatshirt", category: "Clothing", garmentId: "sweatshirt", description: "Long-sleeve fleece pullover with ribbed crew collar, cuffs and waistband.", usd: 10.4, moq: 100, options: [{ label: "320 GSM Cotton Fleece", usd: 0 }, { label: "360 GSM French Terry", usd: 1.2 }] },
  { id: "p10", name: "Basketball Jersey + Shorts Set", category: "Sportswear", garmentId: "basketball-set", description: "Sleeveless mesh jersey and matching shorts with custom team trims.", usd: 12.8, moq: 100, options: [{ label: "160 GSM Birdseye Mesh", usd: 0 }, { label: "180 GSM Performance Mesh", usd: 0.9 }] },
  { id: "p11", name: "Full Tracksuit", category: "Sportswear", garmentId: "track", description: "Full-zip track jacket paired with matching tapered track pants.", usd: 24.5, moq: 100, options: [{ label: "220 GSM Polyester Tricot", usd: 0 }, { label: "260 GSM Interlock", usd: 1.5 }] },
  { id: "p12", name: "Compression Rashguard / Gym Top", category: "Sportswear", garmentId: "compression", description: "Fitted stretch top with ergonomic raglan seams and flatlock stitching.", usd: 7.2, moq: 200, options: [{ label: "240 GSM Nylon-Spandex", usd: 0 }, { label: "280 GSM Nylon-Spandex", usd: 0.9 }] },
  { id: "p13", name: "American Football / Ice Hockey Jersey", category: "Sportswear", garmentId: "hockey-jersey", description: "Broad-shoulder mesh jersey with a contrast yoke and team stripe options.", usd: 24.5, moq: 100, options: [{ label: "220 GSM Polyester Mesh", usd: 0 }, { label: "240 GSM Heavy Mesh", usd: 1.4 }] },
  { id: "p14", name: "Leather Varsity / Bomber Jacket", category: "Leather", garmentId: "varsity-jacket", description: "Leather sleeves, knit trims and a snap-button front for private labels.", usd: 72, moq: 50, options: [{ label: "1.0mm Cowhide", usd: 0 }, { label: "1.2mm Cowhide", usd: 4.5 }] },
  { id: "p15", name: "Motorbike Leather Racing Suit", category: "Leather", garmentId: "racing-suit", description: "One-piece race suit with reinforced shoulder and knee armor panels.", usd: 245, moq: 25, options: [{ label: "1.2mm Race-Grade Cowhide", usd: 0 }, { label: "1.4mm Race-Grade Cowhide", usd: 18 }] },
  { id: "p16", name: "Leather Gym / Duffel Bag", category: "Leather", garmentId: "duffel", description: "Structured barrel bag with carry handles, strap rings and logo panel.", usd: 48, moq: 50, options: [{ label: "Full-Grain Cowhide", usd: 0 }, { label: "Premium Buffalo Leather", usd: 8 }] },
  { id: "p17", name: "Classic Football Jersey", category: "Sportswear", garmentId: "football", description: "Short-sleeve team jersey with collar trim, numbers and custom branding.", usd: 8.6, moq: 150, options: [{ label: "140 GSM Polyester Interlock", usd: 0 }, { label: "160 GSM Birdseye Mesh", usd: 0.7 }] },
  { id: "p18", name: "Oversized Drop-Shoulder Hoodie", category: "Clothing", garmentId: "oversized-hoodie", description: "Relaxed heavyweight fleece hoodie with a dropped shoulder and oversized fit.", usd: 16.5, moq: 100, options: [{ label: "380 GSM Cotton Fleece", usd: 0 }] },
  { id: "p19", name: "Oversized Heavyweight Tee", category: "Clothing", garmentId: "oversized-tee", description: "Boxy heavyweight cotton tee with a reinforced rib neck and wide sleeves.", usd: 7.4, moq: 150, options: [{ label: "280 GSM Combed Cotton", usd: 0 }] },
  { id: "p20", name: "Raglan T-Shirt", category: "Clothing", garmentId: "raglan-tee", description: "Two-tone raglan tee with contrast sleeves and reinforced seams.", usd: 6.2, moq: 150, options: [{ label: "220 GSM Cotton Jersey", usd: 0 }] },
  { id: "p21", name: "Track Pants", category: "Clothing", garmentId: "track-pants", description: "Tapered performance track pants with side pockets and elastic cuffs.", usd: 10.8, moq: 100, options: [{ label: "220 GSM Polyester Tricot", usd: 0 }] },
  { id: "p22", name: "Athletic Shorts", category: "Clothing", garmentId: "shorts", description: "Lightweight training shorts with an elastic waist and mesh lining.", usd: 6.8, moq: 150, options: [{ label: "140 GSM Polyester Mesh", usd: 0 }] },
  { id: "p23", name: "Cricket Kit", category: "Sportswear", garmentId: "cricket-kit", description: "Team cricket shirt and trousers with breathable panels and custom crest.", usd: 18.5, moq: 100, options: [{ label: "160 GSM Performance Polyester", usd: 0 }] },
  { id: "p24", name: "Baseball Jersey", category: "Sportswear", garmentId: "baseball-jersey", description: "Button-front baseball jersey with contrast piping and custom lettering.", usd: 15.2, moq: 100, options: [{ label: "180 GSM Polyester Mesh", usd: 0 }] },
  { id: "p25", name: "Ice Hockey Jersey", category: "Sportswear", garmentId: "ice-hockey-jersey", description: "Heavy mesh hockey jersey with reinforced yoke and team striping.", usd: 27, moq: 75, options: [{ label: "240 GSM Heavy Polyester Mesh", usd: 0 }] },
  { id: "p26", name: "American Football Jersey", category: "Sportswear", garmentId: "american-football-jersey", description: "Durable padded-fit team jersey with reinforced shoulder panels.", usd: 29, moq: 75, options: [{ label: "240 GSM Performance Mesh", usd: 0 }] },
  { id: "p27", name: "Windbreaker Jacket", category: "Sportswear", garmentId: "windbreaker", description: "Lightweight wind-resistant jacket with zip pockets and elastic cuffs.", usd: 19.5, moq: 100, options: [{ label: "Ripstop Polyester Shell", usd: 0 }] },
  { id: "p28", name: "MMA Fight Shorts", category: "Sportswear", garmentId: "mma-fight-shorts", description: "Flexible fight shorts with reinforced seams and secure hook-and-loop closure.", usd: 12.5, moq: 100, options: [{ label: "Microfiber Polyester", usd: 0 }] },
  { id: "p29", name: "MMA Sparring Gloves", category: "Leather", garmentId: "mma-gloves", description: "Padded open-finger sparring gloves with reinforced leather palm.", usd: 18, moq: 100, options: [{ label: "Premium Cowhide", usd: 0 }] },
  { id: "p30", name: "Weightlifting Belt", category: "Leather", garmentId: "weightlifting-belt", description: "Structured leather lifting belt with reinforced buckle and stitched edges.", usd: 22, moq: 50, options: [{ label: "4 mm Full-Grain Leather", usd: 0 }] },
  { id: "p31", name: "Leather Moto Racing Jacket", category: "Leather", garmentId: "moto-racing-jacket", description: "Pre-curved race-grade leather jacket with reinforced safety seams and armor-ready panels.", usd: 92, moq: 50, options: [{ label: "1.3mm Race-Grade Cowhide", usd: 0 }] },
];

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
