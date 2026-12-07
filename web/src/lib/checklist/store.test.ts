import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

describe("checklist store", () => {
  let tmp: string;

  beforeEach(async () => {
    tmp = await fs.mkdtemp(path.join(os.tmpdir(), "lintel-cl-"));
    process.env.LINTEL_DATA_DIR = tmp;
    // Forzar re-evaluación de módulo con nuevo DATA_DIR
    await fs.rm(path.join(tmp, "checklist.json"), { force: true });
  });

  afterEach(async () => {
    delete process.env.LINTEL_DATA_DIR;
    await fs.rm(tmp, { recursive: true, force: true });
  });

  it("siembra desde seed y permite activar/desactivar", async () => {
    const mod = await import("./store");
    const cats = await mod.getChecklist(true);
    expect(cats.length).toBeGreaterThan(0);
    const first = cats[0].specs[0];
    expect(first.isActive).toBe(true);

    await mod.setSpecActive(first.id, false);
    const active = await mod.flattenActiveSpecs();
    expect(active.find((s) => s.id === first.id)).toBeUndefined();

    await mod.setSpecActive(first.id, true);
    const again = await mod.flattenActiveSpecs();
    expect(again.some((s) => s.id === first.id)).toBe(true);
  });

  it("agrega spec y rechaza clave duplicada", async () => {
    const mod = await import("./store");
    const [cat] = await mod.getChecklist(true);
    const created = await mod.addSpec(cat.id, {
      key: "unit_test_spec",
      name: "Spec de prueba",
      unit: "m",
    });
    expect(created?.id).toBe(`${cat.slug}:unit_test_spec`);

    await expect(
      mod.addSpec(cat.id, { key: "unit_test_spec", name: "otra" }),
    ).rejects.toThrow(/Ya existe/);
  });
});
