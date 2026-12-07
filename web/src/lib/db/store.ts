import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type {
  AdditionalFinding,
  Analysis,
  AnalysisResult,
  DbShape,
  Project,
  RfpFile,
} from "./types";

function dataDir() {
  return process.env.LINTEL_DATA_DIR || path.join(process.cwd(), "data");
}

function dbPath() {
  return path.join(dataDir(), "db.json");
}

function uploadsPath() {
  return path.join(dataDir(), "uploads");
}

const emptyDb = (): DbShape => ({
  projects: [],
  files: [],
  analyses: [],
  results: [],
  additional: [],
});

async function ensure() {
  await fs.mkdir(uploadsPath(), { recursive: true });
  try {
    await fs.access(dbPath());
  } catch {
    await fs.writeFile(dbPath(), JSON.stringify(emptyDb(), null, 2), "utf8");
  }
}

async function readDb(): Promise<DbShape> {
  await ensure();
  const raw = await fs.readFile(dbPath(), "utf8");
  return JSON.parse(raw) as DbShape;
}

async function writeDb(db: DbShape) {
  await ensure();
  await fs.writeFile(dbPath(), JSON.stringify(db, null, 2), "utf8");
}

export function uploadsDir() {
  return uploadsPath();
}

export async function listProjects() {
  const db = await readDb();
  return [...db.projects].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getProject(id: string) {
  const db = await readDb();
  return db.projects.find((p) => p.id === id) ?? null;
}

export async function createProject(input: {
  name: string;
  clientName: string;
  description?: string;
}): Promise<Project> {
  const db = await readDb();
  const project: Project = {
    id: randomUUID(),
    name: input.name.trim(),
    clientName: input.clientName.trim(),
    description: (input.description || "").trim(),
    status: "activo",
    createdAt: new Date().toISOString(),
  };
  db.projects.push(project);
  await writeDb(db);
  return project;
}

export async function listFiles(projectId: string) {
  const db = await readDb();
  return db.files
    .filter((f) => f.projectId === projectId)
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
}

export async function addFile(meta: Omit<RfpFile, "id" | "uploadedAt">): Promise<RfpFile> {
  const db = await readDb();
  const file: RfpFile = {
    ...meta,
    id: randomUUID(),
    uploadedAt: new Date().toISOString(),
  };
  db.files.push(file);
  await writeDb(db);
  return file;
}

export async function updateFile(id: string, patch: Partial<RfpFile>) {
  const db = await readDb();
  const idx = db.files.findIndex((f) => f.id === id);
  if (idx < 0) return null;
  db.files[idx] = { ...db.files[idx], ...patch };
  await writeDb(db);
  return db.files[idx];
}

export async function deleteFile(id: string) {
  const db = await readDb();
  const file = db.files.find((f) => f.id === id);
  if (!file) return false;
  db.files = db.files.filter((f) => f.id !== id);
  await writeDb(db);
  try {
    await fs.unlink(file.storagePath);
  } catch {
    /* ignore */
  }
  return true;
}

export async function getFile(id: string) {
  const db = await readDb();
  return db.files.find((f) => f.id === id) ?? null;
}

export async function listAnalyses(projectId: string) {
  const db = await readDb();
  return db.analyses
    .filter((a) => a.projectId === projectId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createAnalysis(projectId: string): Promise<Analysis> {
  const db = await readDb();
  const analysis: Analysis = {
    id: randomUUID(),
    projectId,
    status: "pending",
    summary: "",
    errorMessage: "",
    startedAt: null,
    completedAt: null,
    createdAt: new Date().toISOString(),
  };
  db.analyses.push(analysis);
  await writeDb(db);
  return analysis;
}

export async function updateAnalysis(id: string, patch: Partial<Analysis>) {
  const db = await readDb();
  const idx = db.analyses.findIndex((a) => a.id === id);
  if (idx < 0) return null;
  db.analyses[idx] = { ...db.analyses[idx], ...patch };
  await writeDb(db);
  return db.analyses[idx];
}

export async function getAnalysis(id: string) {
  const db = await readDb();
  return db.analyses.find((a) => a.id === id) ?? null;
}

export async function saveAnalysisPayload(input: {
  analysisId: string;
  results: Omit<AnalysisResult, "id">[];
  additional: Omit<AdditionalFinding, "id">[];
}) {
  const db = await readDb();
  db.results = db.results.filter((r) => r.analysisId !== input.analysisId);
  db.additional = db.additional.filter((a) => a.analysisId !== input.analysisId);
  for (const r of input.results) {
    db.results.push({ ...r, id: randomUUID() });
  }
  for (const a of input.additional) {
    db.additional.push({ ...a, id: randomUUID() });
  }
  await writeDb(db);
}

export async function getAnalysisDetail(analysisId: string) {
  const db = await readDb();
  const analysis = db.analyses.find((a) => a.id === analysisId) ?? null;
  if (!analysis) return null;
  return {
    analysis,
    results: db.results.filter((r) => r.analysisId === analysisId),
    additional: db.additional.filter((a) => a.analysisId === analysisId),
  };
}

export async function setObservation(resultId: string, observation: string) {
  const db = await readDb();
  const idx = db.results.findIndex((r) => r.id === resultId);
  if (idx < 0) return null;
  db.results[idx].observation = observation;
  await writeDb(db);
  return db.results[idx];
}
