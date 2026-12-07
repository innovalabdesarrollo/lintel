"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { AdditionalFinding, Analysis, AnalysisResult } from "@/lib/db/types";

type Filter = "todos" | "encontrado" | "no_encontrado" | "ambiguo" | "arquitectura";

export default function AnalysisPage() {
  const params = useParams<{ id: string; analysisId: string }>();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [additional, setAdditional] = useState<AdditionalFinding[]>([]);
  const [filter, setFilter] = useState<Filter>("todos");

  useEffect(() => {
    void fetch(`/api/analyses/${params.analysisId}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) {
          setAnalysis(j.analysis);
          setResults(j.results || []);
          setAdditional(j.additional || []);
        }
      });
  }, [params.analysisId]);

  const filtered = useMemo(() => {
    return results.filter((r) => {
      if (filter === "todos") return true;
      if (filter === "arquitectura") return r.isArchitectural;
      return r.status === filter;
    });
  }, [results, filter]);

  const counts = useMemo(() => {
    return {
      encontrado: results.filter((r) => r.status === "encontrado").length,
      no_encontrado: results.filter((r) => r.status === "no_encontrado").length,
      ambiguo: results.filter((r) => r.status === "ambiguo").length,
    };
  }, [results]);

  async function saveObs(resultId: string, observation: string) {
    await fetch(`/api/analyses/${params.analysisId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resultId, observation }),
    });
  }

  function exportCsv() {
    const rows = [
      ["categoria", "especificacion", "estado", "valor", "unidad", "archivo", "evidencia"],
      ...filtered.map((r) => [
        r.categoryName,
        r.specName,
        r.status,
        r.value,
        r.unit,
        r.sourceFileName,
        (r.evidence || "").replace(/\n/g, " "),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lintel-analisis-${params.analysisId.slice(0, 8)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!analysis) return <p className="muted">Cargando análisis…</p>;

  return (
    <>
      <section className="hero">
        <p className="muted">
          <Link href={`/projects/${params.id}`}>← Volver al proyecto</Link>
        </p>
        <h1>Resultados del análisis</h1>
        <p className="muted">{analysis.summary}</p>
        <p className="muted">
          Encontradas: {counts.encontrado} · Faltantes: {counts.no_encontrado} · Ambiguas:{" "}
          {counts.ambiguo} · Adicionales: {additional.length}
        </p>
      </section>

      <div className="filters">
        {(
          [
            ["todos", "Todos"],
            ["encontrado", "Encontradas"],
            ["no_encontrado", "Faltantes"],
            ["ambiguo", "Ambiguas"],
            ["arquitectura", "Vista arquitecto"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={`chip ${filter === k ? "active" : ""}`}
            onClick={() => setFilter(k)}
          >
            {label}
          </button>
        ))}
        <button className="btn secondary" type="button" onClick={exportCsv}>
          Exportar CSV
        </button>
      </div>

      <section className="panel">
        <table className="table">
          <thead>
            <tr>
              <th>Especificación</th>
              <th>Estado</th>
              <th>Valor</th>
              <th>Evidencia</th>
              <th>Observación</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id}>
                <td>
                  <strong>{r.specName}</strong>
                  <div className="muted">
                    {r.categoryName}
                    {r.isArchitectural ? " · arquitectónico" : ""}
                  </div>
                </td>
                <td>
                  <span
                    className={`pill ${
                      r.status === "encontrado" ? "ok" : r.status === "ambiguo" ? "warn" : "bad"
                    }`}
                  >
                    {r.status}
                  </span>
                </td>
                <td>
                  {r.value || "—"}
                  {r.unit ? ` ${r.unit}` : ""}
                  <div className="muted">{r.sourceFileName || ""}</div>
                </td>
                <td>{r.evidence ? <div className="evidence">{r.evidence}</div> : "—"}</td>
                <td>
                  <textarea
                    rows={2}
                    defaultValue={r.observation}
                    onBlur={(e) => void saveObs(r.id, e.target.value)}
                    placeholder="Nota interna…"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h2>Especificaciones adicionales</h2>
        {additional.length === 0 ? (
          <p className="muted">Sin hallazgos fuera del checklist.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Descripción</th>
                <th>Valor</th>
                <th>Fuente</th>
              </tr>
            </thead>
            <tbody>
              {additional.map((a) => (
                <tr key={a.id}>
                  <td>{a.description}</td>
                  <td>{a.value || "—"}</td>
                  <td className="muted">
                    {a.sourceFileName} {a.sourceRef}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
