"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { Analysis, Project, RfpFile } from "@/lib/db/types";

export default function ProjectPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [project, setProject] = useState<Project | null>(null);
  const [files, setFiles] = useState<RfpFile[]>([]);
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/projects/${id}`);
    const json = await res.json();
    if (json.ok) {
      setProject(json.project);
      setFiles(json.files || []);
      setAnalyses(json.analyses || []);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function onUpload(list: FileList | null) {
    if (!list?.length) return;
    setBusy(true);
    setMsg("Extrayendo texto / OCR…");
    try {
      const fd = new FormData();
      fd.append("projectId", id);
      Array.from(list).forEach((f) => fd.append("files", f));
      const res = await fetch("/api/files", { method: "POST", body: fd });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Error al subir");
      const warns = (json.files || [])
        .map((f: { warning?: string; fileName: string }) => f.warning && `${f.fileName}: ${f.warning}`)
        .filter(Boolean);
      setMsg(warns.length ? warns.join(" | ") : "Archivos cargados y extraídos.");
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(fileId: string) {
    await fetch(`/api/files/${fileId}`, { method: "DELETE" });
    await load();
  }

  async function onAnalyze() {
    setBusy(true);
    setMsg("Analizando contra checklist…");
    try {
      const res = await fetch("/api/analyses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: id }),
      });
      const json = await res.json();
      if (!json.ok && !json.analysis) throw new Error(json.error || "Falló el análisis");
      await load();
      if (json.analysis?.id) {
        window.location.href = `/projects/${id}/analyses/${json.analysis.id}`;
      }
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  if (!project) return <p className="muted">Cargando proyecto…</p>;

  return (
    <>
      <section className="hero">
        <p className="muted">
          <Link href="/">← Proyectos</Link>
        </p>
        <h1>{project.name}</h1>
        <p className="muted">
          Cliente: <strong>{project.clientName}</strong>
          {project.description ? ` · ${project.description}` : ""}
        </p>
      </section>

      <section className="panel">
        <h2>Archivos RFP</h2>
        <p className="muted">
          PDF, Word (.docx), Excel o imágenes (PNG/JPG) para OCR Tesseract. Máx. varios archivos por
          carga.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", margin: "0.75rem 0" }}>
          <label className="btn secondary" style={{ cursor: "pointer" }}>
            {busy ? "Procesando…" : "Seleccionar archivos"}
            <input
              type="file"
              multiple
              hidden
              disabled={busy}
              accept=".pdf,.docx,.xlsx,.xls,.csv,.png,.jpg,.jpeg,.webp,.tif,.tiff"
              onChange={(e) => void onUpload(e.target.files)}
            />
          </label>
          <button
            className="btn"
            type="button"
            disabled={busy || files.filter((f) => f.processingStatus === "extracted").length === 0}
            onClick={() => void onAnalyze()}
          >
            Ejecutar análisis
          </button>
        </div>
        {msg ? <p className="muted">{msg}</p> : null}

        <table className="table">
          <thead>
            <tr>
              <th>Archivo</th>
              <th>Estado</th>
              <th>Método</th>
              <th>Chars</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {files.map((f) => (
              <tr key={f.id}>
                <td>{f.fileName}</td>
                <td>
                  <span
                    className={`pill ${
                      f.processingStatus === "extracted"
                        ? "ok"
                        : f.processingStatus === "failed"
                          ? "bad"
                          : "neutral"
                    }`}
                  >
                    {f.processingStatus}
                  </span>
                </td>
                <td className="muted">{f.extractionMethod || "—"}</td>
                <td>{(f.extractedText || "").length}</td>
                <td>
                  <button className="btn secondary" type="button" onClick={() => void onDelete(f.id)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
            {!files.length ? (
              <tr>
                <td colSpan={5} className="muted">
                  Sin archivos todavía.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h2>Análisis</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Estado</th>
              <th>Inicio</th>
              <th>Resumen</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {analyses.map((a) => (
              <tr key={a.id}>
                <td>
                  <span
                    className={`pill ${
                      a.status === "completed" ? "ok" : a.status === "failed" ? "bad" : "warn"
                    }`}
                  >
                    {a.status}
                  </span>
                </td>
                <td className="muted">
                  {a.startedAt ? new Date(a.startedAt).toLocaleString("es-MX") : "—"}
                </td>
                <td>{a.errorMessage || a.summary || "—"}</td>
                <td>
                  {a.status === "completed" ? (
                    <Link className="btn secondary" href={`/projects/${id}/analyses/${a.id}`}>
                      Ver resultados
                    </Link>
                  ) : null}
                </td>
              </tr>
            ))}
            {!analyses.length ? (
              <tr>
                <td colSpan={4} className="muted">
                  Aún no hay análisis.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>
    </>
  );
}
