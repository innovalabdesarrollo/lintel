import { describe, expect, it } from "vitest";
import { CHECKLIST_SEED, flattenSpecs } from "./seed";

describe("checklist seed", () => {
  it("tiene categorías y specs con id estable slug:key", () => {
    expect(CHECKLIST_SEED.length).toBeGreaterThan(3);
    const specs = flattenSpecs();
    expect(specs.length).toBeGreaterThan(20);
    for (const s of specs) {
      expect(s.id).toBe(`${s.categorySlug}:${s.key}`);
      expect(s.name.trim()).not.toBe("");
    }
  });

  it("no duplica ids", () => {
    const specs = flattenSpecs();
    const ids = specs.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
