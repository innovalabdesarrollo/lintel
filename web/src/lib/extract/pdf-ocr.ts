import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { config } from "@/lib/config";
import { ocrImageBuffer } from "./ocr";

function run(cmd: string, args: string[]): Promise<{ code: number; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.on("data", (d) => {
      stderr += String(d);
    });
    child.on("error", (err) => {
      resolve({ code: 127, stderr: err.message });
    });
    child.on("close", (code) => {
      resolve({ code: code ?? 1, stderr });
    });
  });
}

async function hasPdftoppm(): Promise<boolean> {
  const r = await run("pdftoppm", ["-v"]);
  // pdftoppm imprime versión en stderr y sale ≠0 a veces; basta con que exista
  return r.code !== 127;
}

/**
 * Convierte páginas PDF → PNG con poppler y OCR con Tesseract.js.
 * Requiere `pdftoppm` en PATH (`brew install poppler`).
 */
export async function ocrPdfWithPoppler(
  pdfBuffer: Buffer,
): Promise<{ text: string; method: string; warning?: string; pages: number }> {
  const maxPages = config.ocrPdfMaxPages;

  if (!(await hasPdftoppm())) {
    return {
      text: "",
      method: "pdf-ocr(unavailable)",
      pages: 0,
      warning:
        "PDF con poco texto digital. Instala poppler (`brew install poppler`) para OCR de páginas, o sube PNG/JPG.",
    };
  }

  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "lintel-pdf-"));
  const pdfPath = path.join(tmp, "input.pdf");
  const prefix = path.join(tmp, "page");

  try {
    await fs.writeFile(pdfPath, pdfBuffer);
    const conv = await run("pdftoppm", [
      "-png",
      "-r",
      "200",
      "-f",
      "1",
      "-l",
      String(maxPages),
      pdfPath,
      prefix,
    ]);
    if (conv.code !== 0) {
      return {
        text: "",
        method: "pdf-ocr(pdftoppm-failed)",
        pages: 0,
        warning: `pdftoppm falló: ${conv.stderr.slice(0, 200) || "sin detalle"}`,
      };
    }

    const files = (await fs.readdir(tmp))
      .filter((f) => f.startsWith("page") && f.endsWith(".png"))
      .sort();

    if (files.length === 0) {
      return {
        text: "",
        method: "pdf-ocr(no-pages)",
        pages: 0,
        warning: "pdftoppm no generó páginas (¿PDF vacío o protegido?).",
      };
    }

    const parts: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const buf = await fs.readFile(path.join(tmp, files[i]));
      const { text } = await ocrImageBuffer(buf, "image/png");
      if (text) parts.push(`--- Página ${i + 1} ---\n${text}`);
    }

    return {
      text: parts.join("\n\n").trim(),
      method: `tesseract.js+pdftoppm(${files.length}p)`,
      pages: files.length,
      warning:
        files.length >= maxPages
          ? `OCR limitado a las primeras ${maxPages} páginas (OCR_PDF_MAX_PAGES).`
          : undefined,
    };
  } finally {
    await fs.rm(tmp, { recursive: true, force: true }).catch(() => undefined);
  }
}
