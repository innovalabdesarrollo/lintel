import Anthropic from "@anthropic-ai/sdk";
import { flattenActiveSpecs } from "@/lib/checklist/store";
import { config } from "@/lib/config";
import type { AdditionalFinding, AnalysisResult, ResultStatus, RfpFile } from "@/lib/db/types";
import { randomUUID } from "node:crypto";

type EvalItem = {
  specId: string;
  status: ResultStatus;
  value: string;
  unit: string;
  evidence: string;
  sourceFileName: string;
  sourceRef: string;
  confidence: number | null;
};

type EvalPayload = {
  results: EvalItem[];
  additional: Array<{
    description: string;
    value: string;
    sourceFileName: string;
    sourceRef: string;
  }>;
  summary: string;
};

async function heuristicFallback(files: RfpFile[]): Promise<EvalPayload> {
  const specs = await flattenActiveSpecs();
  const corpus = files.map((f) => ({ name: f.fileName, text: (f.extractedText || "").toLowerCase() }));
  const results: EvalItem[] = specs.map((s) => {
    const needles = [s.name, s.key, ...s.synonyms].map((x) => x.toLowerCase());
    let hit: { name: string; snippet: string } | null = null;
    for (const c of corpus) {
      for (const n of needles) {
        const idx = c.text.indexOf(n.toLowerCase());
        if (idx >= 0) {
          hit = {
            name: c.name,
            snippet: c.text.slice(Math.max(0, idx - 40), idx + n.length + 80),
          };
          break;
        }
      }
      if (hit) break;
    }
    if (!hit) {
      return {
        specId: s.id,
        status: "no_encontrado",
        value: "",
        unit: s.unit,
        evidence: "",
        sourceFileName: "",
        sourceRef: "",
        confidence: 0.2,
      };
    }
    return {
      specId: s.id,
      status: "ambiguo",
      value: "(heurística local — configura ANTHROPIC_API_KEY para evaluación Claude)",
      unit: s.unit,
      evidence: hit.snippet,
      sourceFileName: hit.name,
      sourceRef: "coincidencia léxica",
      confidence: 0.35,
    };
  });
  return {
    results,
    additional: [],
    summary:
      "Análisis heurístico local (sin Claude). Resultados marcados como ambiguos cuando hubo coincidencia de palabras.",
  };
}

async function callClaude(files: RfpFile[]): Promise<EvalPayload> {
  if (!config.hasAnthropic) return heuristicFallback(files);

  const specs = await flattenActiveSpecs();
  const client = new Anthropic({ apiKey: config.anthropicApiKey });
  const docBlock = files
    .map(
      (f) =>
        `### Archivo: ${f.fileName}\nMétodo extracción: ${f.extractionMethod}\n\n${(f.extractedText || "").slice(0, 28000)}`,
    )
    .join("\n\n---\n\n");

  const checklistBlock = specs
    .map(
      (s) =>
        `- id: ${s.id}\n  name: ${s.name}\n  unit: ${s.unit || "(n/a)"}\n  criteria: ${s.criteria}\n  synonyms: ${s.synonyms.join(", ")}`,
    )
    .join("\n");

  const prompt = `Eres un analista técnico de construcción para Lintel (México).
Evalúa el RFP contra el checklist. Responde SOLO JSON válido con esta forma:
{
  "summary": "string",
  "results": [
    {
      "specId": "slug:key",
      "status": "encontrado" | "no_encontrado" | "ambiguo",
      "value": "string",
      "unit": "string",
      "evidence": "fragmento textual corto del RFP",
      "sourceFileName": "nombre archivo",
      "sourceRef": "página/sección si se conoce",
      "confidence": 0.0
    }
  ],
  "additional": [
    { "description": "string", "value": "string", "sourceFileName": "string", "sourceRef": "string" }
  ]
}

Reglas:
- Debes incluir TODOS los specId del checklist (sin omitir).
- "encontrado" solo con evidencia textual real del documento.
- "ambiguo" si hay mención contradictoria o incompleta.
- "no_encontrado" si no hay evidencia.
- Detecta requisitos técnicos adicionales fuera del checklist.
- No inventes números.

CHECKLIST:
${checklistBlock}

DOCUMENTOS:
${docBlock}`;

  const msg = await client.messages.create({
    model: config.anthropicModel,
    max_tokens: 8192,
    messages: [{ role: "user", content: prompt }],
  });

  const text = msg.content
    .filter((b) => b.type === "text")
    .map((b) => (b as { type: "text"; text: string }).text)
    .join("\n");

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Claude no devolvió JSON parseable");
  const parsed = JSON.parse(jsonMatch[0]) as EvalPayload;

  // Completar specs faltantes
  const byId = new Map(parsed.results.map((r) => [r.specId, r]));
  for (const s of specs) {
    if (!byId.has(s.id)) {
      parsed.results.push({
        specId: s.id,
        status: "no_encontrado",
        value: "",
        unit: s.unit,
        evidence: "",
        sourceFileName: "",
        sourceRef: "",
        confidence: null,
      });
    }
  }
  return parsed;
}

export async function runAnalysisEvaluation(
  analysisId: string,
  files: RfpFile[],
): Promise<{
  results: Omit<AnalysisResult, "id">[];
  additional: Omit<AdditionalFinding, "id">[];
  summary: string;
}> {
  const specs = await flattenActiveSpecs();
  const bySpec = new Map(specs.map((s) => [s.id, s]));
  const fileByName = new Map(files.map((f) => [f.fileName, f]));

  const payload = await callClaude(files);

  const results: Omit<AnalysisResult, "id">[] = payload.results.map((r) => {
    const spec = bySpec.get(r.specId);
    const file = fileByName.get(r.sourceFileName || "") || null;
    return {
      analysisId,
      specId: r.specId,
      specName: spec?.name || r.specId,
      categorySlug: spec?.categorySlug || "otros",
      categoryName: spec?.categoryName || "Otros",
      isArchitectural: !!spec?.architectural,
      status: r.status,
      value: r.value || "",
      unit: r.unit || spec?.unit || "",
      evidence: r.evidence || "",
      sourceFileId: file?.id || null,
      sourceFileName: r.sourceFileName || "",
      sourceRef: r.sourceRef || "",
      confidence: r.confidence ?? null,
      observation: "",
    };
  });

  const additional: Omit<AdditionalFinding, "id">[] = (payload.additional || []).map((a) => {
    const file = fileByName.get(a.sourceFileName || "") || null;
    return {
      analysisId,
      description: a.description,
      value: a.value || "",
      sourceFileId: file?.id || null,
      sourceFileName: a.sourceFileName || "",
      sourceRef: a.sourceRef || "",
    };
  });

  return {
    results,
    additional,
    summary: payload.summary || `Análisis ${randomUUID().slice(0, 8)}`,
  };
}
