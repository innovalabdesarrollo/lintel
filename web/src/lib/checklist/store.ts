import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { CHECKLIST_SEED } from "./seed";

export type ChecklistSpec = {
  id: string;
  key: string;
  name: string;
  description: string;
  unit: string;
  criteria: string;
  synonyms: string[];
  architectural: boolean;
  isActive: boolean;
};

export type ChecklistCategory = {
  id: string;
  slug: string;
  name: string;
  displayOrder: number;
  isActive: boolean;
  specs: ChecklistSpec[];
};

type ChecklistDb = {
  version: number;
  categories: ChecklistCategory[];
};

function dataDir() {
  return process.env.LINTEL_DATA_DIR || path.join(process.cwd(), "data");
}

function checklistPath() {
  return path.join(dataDir(), "checklist.json");
}

function seedDb(): ChecklistDb {
  return {
    version: 1,
    categories: CHECKLIST_SEED.map((cat, i) => ({
      id: randomUUID(),
      slug: cat.slug,
      name: cat.name,
      displayOrder: i,
      isActive: true,
      specs: cat.specs.map((s) => ({
        id: `${cat.slug}:${s.key}`,
        key: s.key,
        name: s.name,
        description: s.description,
        unit: s.unit,
        criteria: s.criteria,
        synonyms: [...s.synonyms],
        architectural: !!s.architectural,
        isActive: true,
      })),
    })),
  };
}

async function ensure(): Promise<ChecklistDb> {
  await fs.mkdir(dataDir(), { recursive: true });
  try {
    const raw = await fs.readFile(checklistPath(), "utf8");
    return JSON.parse(raw) as ChecklistDb;
  } catch {
    const db = seedDb();
    await fs.writeFile(checklistPath(), JSON.stringify(db, null, 2), "utf8");
    return db;
  }
}

async function write(db: ChecklistDb) {
  await fs.mkdir(dataDir(), { recursive: true });
  await fs.writeFile(checklistPath(), JSON.stringify(db, null, 2), "utf8");
}

export async function getChecklist(includeInactive = true): Promise<ChecklistCategory[]> {
  const db = await ensure();
  const cats = [...db.categories].sort((a, b) => a.displayOrder - b.displayOrder);
  if (includeInactive) return cats;
  return cats
    .filter((c) => c.isActive)
    .map((c) => ({ ...c, specs: c.specs.filter((s) => s.isActive) }));
}

export async function flattenActiveSpecs() {
  const cats = await getChecklist(false);
  const out: Array<
    ChecklistSpec & { categorySlug: string; categoryName: string }
  > = [];
  for (const cat of cats) {
    for (const s of cat.specs) {
      out.push({
        ...s,
        categorySlug: cat.slug,
        categoryName: cat.name,
      });
    }
  }
  return out;
}

export async function setSpecActive(specId: string, isActive: boolean) {
  const db = await ensure();
  for (const cat of db.categories) {
    const spec = cat.specs.find((s) => s.id === specId);
    if (spec) {
      spec.isActive = isActive;
      await write(db);
      return spec;
    }
  }
  return null;
}

export async function setCategoryActive(categoryId: string, isActive: boolean) {
  const db = await ensure();
  const cat = db.categories.find((c) => c.id === categoryId);
  if (!cat) return null;
  cat.isActive = isActive;
  await write(db);
  return cat;
}

export async function updateSpec(
  specId: string,
  patch: Partial<
    Pick<
      ChecklistSpec,
      "name" | "description" | "unit" | "criteria" | "synonyms" | "architectural" | "isActive"
    >
  >,
) {
  const db = await ensure();
  for (const cat of db.categories) {
    const idx = cat.specs.findIndex((s) => s.id === specId);
    if (idx >= 0) {
      cat.specs[idx] = { ...cat.specs[idx], ...patch };
      await write(db);
      return cat.specs[idx];
    }
  }
  return null;
}

export async function addSpec(
  categoryId: string,
  input: {
    key: string;
    name: string;
    description?: string;
    unit?: string;
    criteria?: string;
    synonyms?: string[];
    architectural?: boolean;
  },
) {
  const db = await ensure();
  const cat = db.categories.find((c) => c.id === categoryId);
  if (!cat) return null;
  const key = input.key.trim().toLowerCase().replace(/\s+/g, "_");
  const id = `${cat.slug}:${key}`;
  if (cat.specs.some((s) => s.id === id || s.key === key)) {
    throw new Error("Ya existe una especificación con esa clave en la categoría");
  }
  const spec: ChecklistSpec = {
    id,
    key,
    name: input.name.trim(),
    description: (input.description || "").trim(),
    unit: (input.unit || "").trim(),
    criteria: (input.criteria || "").trim(),
    synonyms: input.synonyms || [],
    architectural: !!input.architectural,
    isActive: true,
  };
  cat.specs.push(spec);
  await write(db);
  return spec;
}

export async function resetChecklistFromSeed() {
  const db = seedDb();
  await write(db);
  return db.categories;
}
