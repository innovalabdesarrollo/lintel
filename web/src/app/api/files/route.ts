import { NextResponse } from "next/server";
import path from "node:path";
import { promises as fs } from "node:fs";
import { randomUUID } from "node:crypto";
import { addFile, getProject, updateFile, uploadsDir } from "@/lib/db/store";
import { extractFile } from "@/lib/extract";
import { config } from "@/lib/config";
import { uploadToSupabaseStorage } from "@/lib/supabase/server";

export const runtime = "nodejs";

const ALLOWED = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "text/csv",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/tiff",
]);

export async function POST(req: Request) {
  const form = await req.formData();
  const projectId = String(form.get("projectId") || "");
  const project = await getProject(projectId);
  if (!project) return NextResponse.json({ ok: false, error: "Proyecto inválido" }, { status: 400 });

  const files = form.getAll("files").filter((x): x is File => x instanceof File);
  if (!files.length) {
    return NextResponse.json({ ok: false, error: "Sin archivos" }, { status: 400 });
  }

  const saved = [];
  for (const file of files) {
    const ext = path.extname(file.name).toLowerCase();
    const okExt = [".pdf", ".docx", ".xlsx", ".xls", ".csv", ".png", ".jpg", ".jpeg", ".webp", ".tif", ".tiff"].includes(
      ext,
    );
    if (!okExt && file.type && !ALLOWED.has(file.type)) {
      return NextResponse.json(
        { ok: false, error: `Formato no permitido: ${file.name}` },
        { status: 400 },
      );
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const storageName = `${randomUUID()}${ext || ""}`;
    const storagePath = path.join(uploadsDir(), storageName);
    await fs.writeFile(storagePath, buf);

    // Espejo opcional a Supabase Storage cuando DATA_BACKEND=supabase y hay keys
    if (config.useSupabase) {
      const remotePath = `${projectId}/${storageName}`;
      const mime = file.type || "application/octet-stream";
      await uploadToSupabaseStorage(remotePath, buf, mime);
    }

    const row = await addFile({
      projectId,
      fileName: file.name,
      fileType: file.type || ext,
      storagePath,
      sizeBytes: buf.length,
      processingStatus: "pending",
      extractedText: "",
      extractionMethod: "",
    });

    try {
      const extracted = await extractFile(storagePath, file.name);
      await updateFile(row.id, {
        extractedText: extracted.text,
        extractionMethod: extracted.method,
        processingStatus: extracted.text || extracted.warning ? "extracted" : "failed",
      });
      saved.push({
        ...row,
        extractedText: extracted.text,
        extractionMethod: extracted.method,
        processingStatus: "extracted",
        warning: extracted.warning,
      });
    } catch (e) {
      await updateFile(row.id, {
        processingStatus: "failed",
        extractionMethod: "error",
        extractedText: "",
      });
      saved.push({
        ...row,
        processingStatus: "failed",
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }

  return NextResponse.json({ ok: true, files: saved });
}
