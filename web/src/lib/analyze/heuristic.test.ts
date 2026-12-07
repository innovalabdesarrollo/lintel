import { describe, expect, it } from "vitest";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { runAnalysisEvaluation } from "./claude";
import type { RfpFile } from "@/lib/db/types";

describe("análisis heurístico (sin Anthropic)", () => {
  it("marca specs con coincidencia léxica como ambiguo", async () => {
    const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "lintel-an-"));
    process.env.LINTEL_DATA_DIR = tmp;
    delete process.env.ANTHROPIC_API_KEY;

    const files: RfpFile[] = [
      {
        id: "f1",
        projectId: "p1",
        fileName: "rfp.txt",
        fileType: "text/plain",
        storagePath: "",
        sizeBytes: 100,
        processingStatus: "extracted",
        extractedText:
          "El proyecto contempla área total construida de 4500 m2 y clear height / altura libre de 10 m en la nave.",
        extractionMethod: "test",
        uploadedAt: new Date().toISOString(),
      },
    ];

    const out = await runAnalysisEvaluation("a1", files);
    expect(out.results.length).toBeGreaterThan(10);
    const hits = out.results.filter((r) => r.status === "ambiguo");
    expect(hits.length).toBeGreaterThan(0);
    expect(out.summary.toLowerCase()).toMatch(/heurístic/);

    await fs.rm(tmp, { recursive: true, force: true });
    delete process.env.LINTEL_DATA_DIR;
  });
});
