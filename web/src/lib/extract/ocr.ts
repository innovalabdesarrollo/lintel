import { createWorker } from "tesseract.js";

/**
 * OCR con Tesseract (WASM). Sin IA.
 * Idiomas: español + inglés (RFP mixtos).
 */
export async function ocrImageBuffer(
  buffer: Buffer,
  mimeHint = "image/png",
): Promise<{ text: string; method: string }> {
  const worker = await createWorker(["spa", "eng"]);
  try {
    const {
      data: { text },
    } = await worker.recognize(buffer);
    return {
      text: (text || "").trim(),
      method: `tesseract.js(${mimeHint};spa+eng)`,
    };
  } finally {
    await worker.terminate();
  }
}
