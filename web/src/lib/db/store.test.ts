import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

describe("db store", () => {
  let tmp: string;

  beforeEach(async () => {
    tmp = await fs.mkdtemp(path.join(os.tmpdir(), "lintel-db-"));
    process.env.LINTEL_DATA_DIR = tmp;
  });

  afterEach(async () => {
    delete process.env.LINTEL_DATA_DIR;
    await fs.rm(tmp, { recursive: true, force: true });
  });

  it("crea proyecto y lista en orden reciente", async () => {
    const mod = await import("./store");
    const a = await mod.createProject({ name: "Alpha", clientName: "Cliente A" });
    await new Promise((r) => setTimeout(r, 5));
    const b = await mod.createProject({ name: "Beta", clientName: "Cliente B" });
    const list = await mod.listProjects();
    expect(list.map((p) => p.id)).toEqual([b.id, a.id]);
    expect(await mod.getProject(a.id)).toMatchObject({ name: "Alpha" });
  });

  it("persiste archivo y análisis", async () => {
    const mod = await import("./store");
    const p = await mod.createProject({ name: "RFP", clientName: "X" });
    const file = await mod.addFile({
      projectId: p.id,
      fileName: "rfp.pdf",
      fileType: "application/pdf",
      storagePath: path.join(tmp, "dummy.pdf"),
      sizeBytes: 10,
      processingStatus: "extracted",
      extractedText: "altura libre 12 m",
      extractionMethod: "test",
    });
    const analysis = await mod.createAnalysis(p.id);
    await mod.saveAnalysisPayload({
      analysisId: analysis.id,
      results: [
        {
          analysisId: analysis.id,
          specId: "alturas:altura_libre_m",
          specName: "Altura libre",
          categorySlug: "alturas",
          categoryName: "Alturas",
          isArchitectural: true,
          status: "encontrado",
          value: "12",
          unit: "m",
          evidence: "altura libre 12 m",
          sourceFileId: file.id,
          sourceFileName: file.fileName,
          sourceRef: "",
          confidence: 0.9,
          observation: "",
        },
      ],
      additional: [],
    });
    const detail = await mod.getAnalysisDetail(analysis.id);
    expect(detail?.results).toHaveLength(1);
    expect(detail?.results[0].value).toBe("12");
  });
});
