import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export type TechPackDetails = {
  sourceFile: string;
  garmentType: string | null;
  fabric: string | null;
  gsm: string | null;
  colors: string[];
  measurements: string[];
  sizeBreakdown: Record<string, number>;
  placements: string[];
  instructions: string[];
  rawText: string;
};

const SIZE_ALIASES: Record<string, string> = {
  "2XL": "XXL",
  "3XL": "XXXL",
};

export function parseTechPackText(text: string, sourceFile = "Uploaded PDF"): TechPackDetails {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const fullText = lines.join("\n");
  const garmentType =
    fullText.match(
      /\b(hoodie|sweatshirt|jersey|t[\s-]?shirt|tee|track jacket|compression top)\b/i,
    )?.[0] ?? null;
  const fabricLine = lines.find((line) =>
    /\b(fabric|material|composition|polyester|cotton|interlock|mesh|fleece|spandex|terry)\b/i.test(
      line,
    ),
  );
  const gsm = fullText.match(/\b(\d{2,3}\s?GSM)\b/i)?.[1]?.replace(/\s+/g, " ") ?? null;
  const colors = [...new Set(lines.filter((line) => /\b(colou?r|pantone|PMS)\b/i.test(line)))];
  const measurements = [
    ...new Set(
      lines.filter(
        (line) =>
          !/\bplacement\b/i.test(line) &&
          /\b(measurements?|chest|body length|sleeve length|waist|hip|tolerance|width)\b/i.test(
            line,
          ),
      ),
    ),
  ];
  const placements = [
    ...new Set(
      lines.filter(
        (line) =>
          !/\bmeasurements?\s*:/i.test(line) &&
          /\b(placement|left chest|right chest|sleeve|back print|logo|embroid|print position)\b/i.test(
            line,
          ),
      ),
    ),
  ];
  const instructions = [
    ...new Set(
      lines.filter((line) =>
        /\b(stitch|seam|hem|overlock|coverstitch|flatlock|needle|SPI|cutting|cut and sew|tolerance|reinforce|rib|topstitch)\b/i.test(
          line,
        ),
      ),
    ),
  ];
  const sizeBreakdown: Record<string, number> = {};
  const sizePattern = /\b(XXXL|XXL|2XL|3XL|XL|XS|S|M|L)\s*(?:[:=x-]|\s)\s*(\d{1,5})\b/gi;
  for (const match of fullText.matchAll(sizePattern)) {
    const rawSize = match[1]?.toUpperCase();
    const quantity = Number(match[2]);
    if (rawSize && Number.isSafeInteger(quantity)) {
      const size = SIZE_ALIASES[rawSize] ?? rawSize;
      sizeBreakdown[size] = (sizeBreakdown[size] ?? 0) + quantity;
    }
  }
  return {
    sourceFile,
    garmentType,
    fabric: fabricLine ?? null,
    gsm,
    colors,
    measurements,
    sizeBreakdown,
    placements,
    instructions,
    rawText: fullText.slice(0, 40_000),
  };
}

export async function extractTechPackPdf(file: File): Promise<TechPackDetails> {
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Choose a PDF tech pack.");
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error("Tech pack PDFs must be 15 MB or smaller.");
  }
  const loadingTask = getDocument({ data: await file.arrayBuffer() });
  try {
    const document = await loadingTask.promise;
    if (document.numPages > 50) {
      throw new Error("Tech pack PDFs must contain 50 pages or fewer.");
    }
    const pages: string[] = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      pages.push(
        content.items
          .map((item) =>
            "str" in item ? `${item.str}${"hasEOL" in item && item.hasEOL ? "\n" : " "}` : "",
          )
          .join(""),
      );
    }
    const details = parseTechPackText(pages.join("\n"), file.name);
    if (!details.rawText) {
      throw new Error(
        "No selectable text was found. Scanned PDFs need OCR before they can be imported.",
      );
    }
    return details;
  } finally {
    await loadingTask.destroy();
  }
}
