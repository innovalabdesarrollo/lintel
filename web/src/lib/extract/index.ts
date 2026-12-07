import { promises as fs } from "node:fs";
import path from "node:path";
import mammoth from "mammoth";
import * as XLSX from "xlsx";
import { ocrImageBuffer } from "./ocr";
import { ocrPdfWithPoppler } from "./pdf-ocr";

export type ExtractResult = {
  text: string;
  method: string;
  warning?: string;
};

const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".tif", ".tiff", ".webp", ".bmp"]);

async function extractPdf(buffer: Buffer): Promise<ExtractResult> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pdfParse = require("pdf-parse") as (b: Buffer) => Promise<{ text: string; numpages?: number }>;
  const parsed = await pdfParse(buffer);
  const digital = (parsed.text || "").replace(/\s+/g, " ").trim();

  if (digital.length >= 120) {
    return { text: parsed.text.trim(), method: "pdf-parse(text-layer)" };
  }

  const ocr = await ocrPdfWithPoppler(buffer);
  const merged = [parsed.text?.trim(), ocr.text].filter(Boolean).join("\n\n").trim();

  if (merged) {
    return {
      text: merged,
      method: ocr.text ? ocr.method : "pdf-parse(thin-text)+empty-ocr",
      warning: ocr.warning,
    };
  }

  return {
    text: "",
    method: ocr.method || "pdf-parse(thin-text)",
    warning:
      ocr.warning ||
      "PDF sin texto útil. Instala poppler (`brew install poppler`) o sube PNG/JPG del documento.",
  };
}

async function extractDocx(buffer: Buffer): Promise<ExtractResult> {
  const res = await mammoth.extractRawText({ buffer });
  return { text: (res.value || "").trim(), method: "mammoth(docx)" };
}

async function extractXlsx(buffer: Buffer): Promise<ExtractResult> {
  const wb = XLSX.read(buffer, { type: "buffer" });
  const parts: string[] = [];
  for (const name of wb.SheetNames) {
    const sheet = wb.Sheets[name];
    parts.push(`# Hoja: ${name}`);
    parts.push(XLSX.utils.sheet_to_csv(sheet));
  }
  return { text: parts.join("\n\n").trim(), method: "xlsx(sheet_to_csv)" };
}

export async function extractFile(filePath: string, originalName: string): Promise<ExtractResult> {
  const buffer = await fs.readFile(filePath);
  const ext = path.extname(originalName || filePath).toLowerCase();

  if (ext === ".pdf") return extractPdf(buffer);
  if (ext === ".docx" || ext === ".doc") {
    if (ext === ".doc") {
      return {
        text: "",
        method: "unsupported",
        warning: "Formato .doc antiguo no soportado; convierte a .docx o PDF.",
      };
    }
    return extractDocx(buffer);
  }
  if (ext === ".xlsx" || ext === ".xls" || ext === ".csv") {
    return extractXlsx(buffer);
  }
  if (IMAGE_EXT.has(ext)) {
    const mime =
      ext === ".png"
        ? "image/png"
        : ext === ".webp"
          ? "image/webp"
          : ext === ".tif" || ext === ".tiff"
            ? "image/tiff"
            : "image/jpeg";
    const ocr = await ocrImageBuffer(buffer, mime);
    return { ...ocr, warning: ocr.text ? undefined : "OCR no detectó texto en la imagen." };
  }

  return {
    text: "",
    method: "unsupported",
    warning: `Extensión no soportada: ${ext || "(sin extensión)"}`,
  };
}
