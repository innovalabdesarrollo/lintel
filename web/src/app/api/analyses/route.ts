import { NextResponse } from "next/server";
import { runAnalysisEvaluation } from "@/lib/analyze/claude";
import {
  createAnalysis,
  listFiles,
  saveAnalysisPayload,
  updateAnalysis,
} from "@/lib/db/store";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: Request) {
  const body = await req.json();
  const projectId = String(body.projectId || "");
  const files = (await listFiles(projectId)).filter((f) => f.processingStatus === "extracted");
  if (!files.length) {
    return NextResponse.json(
      { ok: false, error: "Se necesita al menos un archivo extraído" },
      { status: 400 },
    );
  }

  const analysis = await createAnalysis(projectId);
  await updateAnalysis(analysis.id, {
    status: "processing",
    startedAt: new Date().toISOString(),
  });

  try {
    const withText = files.filter((f) => (f.extractedText || "").trim().length > 0);
    if (!withText.length) {
      throw new Error("Los archivos no tienen texto extraíble (¿PDF escaneado sin OCR de páginas?)");
    }
    const evaled = await runAnalysisEvaluation(analysis.id, withText);
    await saveAnalysisPayload({
      analysisId: analysis.id,
      results: evaled.results,
      additional: evaled.additional,
    });
    const done = await updateAnalysis(analysis.id, {
      status: "completed",
      summary: evaled.summary,
      completedAt: new Date().toISOString(),
      errorMessage: "",
    });
    return NextResponse.json({ ok: true, analysis: done });
  } catch (e) {
    const failed = await updateAnalysis(analysis.id, {
      status: "failed",
      errorMessage: e instanceof Error ? e.message : String(e),
      completedAt: new Date().toISOString(),
    });
    return NextResponse.json({ ok: false, analysis: failed, error: failed?.errorMessage }, { status: 500 });
  }
}
