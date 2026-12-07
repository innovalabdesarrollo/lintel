import { describe, expect, it } from "vitest";
import path from "node:path";
import { extractFile } from "./index";

describe("extract xlsx", () => {
  it("extrae texto del fixture sample-rfp-lintel.xlsx", async () => {
    const file = path.join(process.cwd(), "fixtures", "sample-rfp-lintel.xlsx");
    const res = await extractFile(file, "sample-rfp-lintel.xlsx");
    expect(res.method).toContain("xlsx");
    expect(res.text.length).toBeGreaterThan(20);
    expect(res.text.toLowerCase()).toMatch(/área|altura|m2|m²|lintel|rfp|nave|oficina/i);
  });
});
