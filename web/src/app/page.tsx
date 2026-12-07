"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type { Project } from "@/lib/db/types";

export default function HomePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [clientName, setClientName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [envHint, setEnvHint] = useState("");

  async function load() {
    const res = await fetch("/api/projects");
    const json = await res.json();
    setProjects(json.projects || []);
  }

  useEffect(() => {
    void load();
    void fetch("/api/status")
      .then((r) => r.json())
      .then((j) => {
        const parts = [
          j.anthropic ? "Claude OK" : "Claude: falta ANTHROPIC_API_KEY",
          `backend=${j.dataBackend}`,
          j.supabaseConfigured
            ? j.supabaseActive
              ? "Supabase activo"
              : "Supabase env listo (DATA_BACKEND=local)"
            : "Supabase: pendiente",
        ];
        setEnvHint(`${j.envFile} · ${parts.join(" · ")}`);
      })
      .catch(() => undefined);
  }, []);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== "todos" && p.status !== statusFilter) return false;
      if (!needle) return true;
      return (
        p.name.toLowerCase().includes(needle) ||
        p.clientName.toLowerCase().includes(needle) ||
        (p.description || "").toLowerCase().includes(needle)
      );
    });
  }, [projects, q, statusFilter]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, clientName, description }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Error al crear");
      setName("");
      setClientName("");
      setDescription("");
      await load();
      window.location.href = `/projects/${json.project.id}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="hero">
        <h1>Extractor de especificaciones RFP</h1>
        <p className="muted">
          Sube el RFP del cliente, compáralo con el checklist interno de Lintel y ve qué ya está
          definido, qué falta y qué vino de más. OCR con Tesseract (sin IA); evaluación con Claude
          cuando hay API key.
        </p>
        {envHint ? (
          <p className="muted" style={{ fontSize: "0.85rem", marginTop: "0.75rem" }}>
            Env: {envHint}
          </p>
        ) : null}
      </section>

      <div className="grid-2">
        <section className="panel">
          <h2>Nuevo proyecto</h2>
          <form onSubmit={onCreate}>
            <div className="field">
              <label htmlFor="project-name">Nombre del proyecto</label>
              <input
                id="project-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="project-client">Cliente</label>
              <input
                id="project-client"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="project-desc">Descripción (opcional)</label>
              <textarea
                id="project-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            {error ? <p style={{ color: "var(--danger)" }}>{error}</p> : null}
            <button className="btn" disabled={busy} type="submit">
              {busy ? "Creando…" : "Crear proyecto"}
            </button>
          </form>
        </section>

        <section className="panel">
          <h2>Historial</h2>
          <div className="grid-2" style={{ marginBottom: "0.85rem" }}>
            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="hist-search">Buscar</label>
              <input
                id="hist-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Proyecto o cliente…"
              />
            </div>
            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="hist-status">Estado</label>
              <select
                id="hist-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="todos">Todos</option>
                <option value="activo">Activo</option>
                <option value="cerrado">Cerrado</option>
                <option value="archivado">Archivado</option>
              </select>
            </div>
          </div>
          {filtered.length === 0 ? (
            <p className="muted">
              {projects.length === 0 ? "Aún no hay proyectos." : "Sin coincidencias con el filtro."}
            </p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Proyecto</th>
                  <th>Cliente</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/projects/${p.id}`}>
                        <strong>{p.name}</strong>
                      </Link>
                    </td>
                    <td>{p.clientName}</td>
                    <td className="muted">{p.status}</td>
                    <td className="muted">{new Date(p.createdAt).toLocaleString("es-MX")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </>
  );
}
