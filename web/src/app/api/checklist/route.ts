import { NextRequest, NextResponse } from "next/server";
import {
  addSpec,
  flattenActiveSpecs,
  getChecklist,
  resetChecklistFromSeed,
  setCategoryActive,
  setSpecActive,
  updateSpec,
} from "@/lib/checklist/store";

export async function GET(req: NextRequest) {
  const includeInactive = req.nextUrl.searchParams.get("all") === "1";
  const categories = await getChecklist(includeInactive);
  const specs = includeInactive
    ? (await getChecklist(true)).flatMap((c) =>
        c.specs.map((s) => ({
          ...s,
          categorySlug: c.slug,
          categoryName: c.name,
        })),
      )
    : await flattenActiveSpecs();

  return NextResponse.json({
    ok: true,
    categories,
    specs,
    count: specs.filter((s) => ("isActive" in s ? s.isActive : true)).length,
  });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const action = String(body.action || "");

  try {
    if (action === "toggle_spec") {
      const spec = await setSpecActive(String(body.specId), Boolean(body.isActive));
      if (!spec) return NextResponse.json({ ok: false, error: "Spec no encontrada" }, { status: 404 });
      return NextResponse.json({ ok: true, spec });
    }
    if (action === "toggle_category") {
      const category = await setCategoryActive(String(body.categoryId), Boolean(body.isActive));
      if (!category)
        return NextResponse.json({ ok: false, error: "Categoría no encontrada" }, { status: 404 });
      return NextResponse.json({ ok: true, category });
    }
    if (action === "update_spec") {
      const spec = await updateSpec(String(body.specId), body.patch || {});
      if (!spec) return NextResponse.json({ ok: false, error: "Spec no encontrada" }, { status: 404 });
      return NextResponse.json({ ok: true, spec });
    }
    if (action === "add_spec") {
      const spec = await addSpec(String(body.categoryId), body.spec || {});
      if (!spec)
        return NextResponse.json({ ok: false, error: "Categoría no encontrada" }, { status: 404 });
      return NextResponse.json({ ok: true, spec });
    }
    if (action === "reset_seed") {
      const categories = await resetChecklistFromSeed();
      return NextResponse.json({ ok: true, categories });
    }
    return NextResponse.json({ ok: false, error: "Acción no válida" }, { status: 400 });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : String(e) },
      { status: 400 },
    );
  }
}
