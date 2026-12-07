import { NextResponse } from "next/server";
import { getProject, listAnalyses, listFiles } from "@/lib/db/store";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const project = await getProject(id);
  if (!project) return NextResponse.json({ ok: false, error: "No encontrado" }, { status: 404 });
  const files = await listFiles(id);
  const analyses = await listAnalyses(id);
  return NextResponse.json({ ok: true, project, files, analyses });
}
