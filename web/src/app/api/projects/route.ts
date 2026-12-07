import { NextResponse } from "next/server";
import { createProject, listProjects } from "@/lib/db/store";

export const runtime = "nodejs";

export async function GET() {
  const projects = await listProjects();
  return NextResponse.json({ ok: true, projects });
}

export async function POST(req: Request) {
  const body = await req.json();
  const name = String(body.name || "").trim();
  const clientName = String(body.clientName || "").trim();
  if (!name || !clientName) {
    return NextResponse.json(
      { ok: false, error: "Proyecto y cliente son obligatorios" },
      { status: 400 },
    );
  }
  const project = await createProject({
    name,
    clientName,
    description: String(body.description || ""),
  });
  return NextResponse.json({ ok: true, project });
}
