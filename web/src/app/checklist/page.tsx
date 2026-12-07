"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type Spec = {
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

type Category = {
  id: string;
  slug: string;
  name: string;
  isActive: boolean;
  specs: Spec[];
};

export default function ChecklistPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [count, setCount] = useState(0);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [addCatId, setAddCatId] = useState("");
  const [newKey, setNewKey] = useState("");
  const [newName, setNewName] = useState("");
  const [newUnit, setNewUnit] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/checklist?all=1");
    const json = await res.json();
    setCategories(json.categories || []);
    setCount(json.count || 0);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function patch(body: Record<string, unknown>) {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/checklist", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Error");
      await load();
      setMsg("Guardado");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onAdd(e: FormEvent) {
    e.preventDefault();
    if (!addCatId) return;
    await patch({
      action: "add_spec",
      categoryId: addCatId,
      spec: { key: newKey, name: newName, unit: newUnit },
    });
    setNewKey("");
    setNewName("");
    setNewUnit("");
  }

  const activeCount = categories.reduce(
    (n, c) => n + (c.isActive ? c.specs.filter((s) => s.isActive).length : 0),
    0,
  );

  return (
    <>
      <section className="hero">
        <h1>Checklist interno</h1>
        <p className="muted">
          {activeCount} activas de {count} totales. Activa/desactiva specs o agrega nuevas. Persistido
          en <code>data/checklist.json</code>.
        </p>
        {msg ? <p className="muted">{msg}</p> : null}
      </section>

      <section className="panel" style={{ marginBottom: "1.25rem" }}>
        <h2>Agregar especificación</h2>
        <form onSubmit={onAdd} className="stack" style={{ gap: "0.75rem" }}>
          <div className="field">
            <label htmlFor="spec-category">Categoría</label>
            <select
              id="spec-category"
              value={addCatId}
              onChange={(e) => setAddCatId(e.target.value)}
              required
            >
              <option value="">Selecciona…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="spec-key">Clave (snake_case)</label>
              <input
                id="spec-key"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="spec-name">Nombre</label>
              <input
                id="spec-name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="spec-unit">Unidad</label>
            <input
              id="spec-unit"
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value)}
              placeholder="m², kW…"
            />
          </div>
          <button className="btn" type="submit" disabled={busy}>
            Agregar
          </button>
        </form>
        <p style={{ marginTop: "1rem" }}>
          <button
            className="btn btn-ghost"
            type="button"
            disabled={busy}
            onClick={() => {
              if (confirm("¿Restablecer checklist al seed original?")) {
                void patch({ action: "reset_seed" });
              }
            }}
          >
            Restablecer seed
          </button>
        </p>
      </section>

      <div className="stack">
        {categories.map((cat) => (
          <section className="panel" key={cat.id}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center" }}>
              <h2 style={{ margin: 0 }}>
                {cat.name}{" "}
                <span className="muted" style={{ fontSize: "0.9rem" }}>
                  ({cat.specs.length})
                </span>
              </h2>
              <label className="muted" style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
                <input
                  type="checkbox"
                  checked={cat.isActive}
                  disabled={busy}
                  onChange={(e) =>
                    void patch({
                      action: "toggle_category",
                      categoryId: cat.id,
                      isActive: e.target.checked,
                    })
                  }
                />
                Categoría activa
              </label>
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>Activa</th>
                  <th>Especificación</th>
                  <th>Unidad</th>
                  <th>Criterio / sinónimos</th>
                </tr>
              </thead>
              <tbody>
                {cat.specs.map((s) => (
                  <tr key={s.id} style={{ opacity: s.isActive && cat.isActive ? 1 : 0.45 }}>
                    <td>
                      <input
                        type="checkbox"
                        checked={s.isActive}
                        disabled={busy}
                        onChange={(e) =>
                          void patch({
                            action: "toggle_spec",
                            specId: s.id,
                            isActive: e.target.checked,
                          })
                        }
                      />
                    </td>
                    <td>
                      <strong>{s.name}</strong>
                      <div className="muted">{s.description || s.key}</div>
                    </td>
                    <td>{s.unit || "—"}</td>
                    <td className="muted">
                      {s.criteria}
                      <div>{(s.synonyms || []).join(" · ")}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>
    </>
  );
}
