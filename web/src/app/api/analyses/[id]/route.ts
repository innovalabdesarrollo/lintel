import { NextResponse } from "next/server";
import { getAnalysisDetail, setObservation } from "@/lib/db/store";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const detail = await getAnalysisDetail(id);
  if (!detail) return NextResponse.json({ ok: false, error: "No encontrado" }, { status: 404 });
  return NextResponse.json({ ok: true, ...detail });
}

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  await ctx.params;
  const body = await req.json();
  if (body.resultId && typeof body.observation === "string") {
    const row = await setObservation(String(body.resultId), body.observation);
    if (!row) return NextResponse.json({ ok: false, error: "Resultado no encontrado" }, { status: 404 });
    return NextResponse.json({ ok: true, result: row });
  }
  return NextResponse.json({ ok: false, error: "Payload inválido" }, { status: 400 });
}
