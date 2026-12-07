# Lintel — Extractor de especificaciones RFP (InnovaLab)

**Proyecto CLA:** Lintel — Revisión inteligente de RFP  
**Carpeta:** `lintel/`  
**Fecha:** 2 dic 2026 (México)  
**Fuente:** Spec MVP Traductor Dev (`extractor-especificaciones-rfp-lintel-spec-mvp.md` / mensaje del equipo)

## Qué es (en una frase)

Herramienta web para que Lintel **suba RFP** (PDF/Word/Excel), los compare con su **checklist interno ~45 specs** de construcción, y sepa **qué ya trajo el cliente, qué falta y qué vino de más**, con evidencia y historial por proyecto/cliente.

## Actores que importan al MVP

| Actor | Qué hace en el MVP |
|-------|-------------------|
| Analista de propuestas | Alta proyecto/cliente, carga archivos, corre análisis, ve resultados/faltantes/adicionales |
| Motor IA | Extrae texto + evalúa checklist campo a campo (Claude) |
| Admin checklist | CRUD mínimo del checklist (categorías + specs activas) — seed inicial ~45 |
| Arquitecto | Misma vista de resultados filtrada a categorías arquitectónicas (+ export) |

## Stack propuesto (alineado al Spec)

| Pieza | Tecnología |
|-------|------------|
| App | **Next.js** (App Router) |
| Datos / auth / storage | **Supabase** (Postgres + Storage) |
| IA | **Anthropic Claude** |
| Extracción | PDF/DOCX/XLSX → texto; OCR **Tesseract** (sin IA) en imágenes / escaneos |

## Recorte MVP (qué construiremos primero)

El Spec Traductor Dev es amplio (37 HU, 31 entidades, admin completo, versiones, historial de checklist, etc.). Para un primer entregable usable:

1. **Proyecto + cliente** (alta y listado/historial simple)  
2. **Carga multi-archivo** PDF / DOCX / XLSX → Storage  
3. **Checklist seed** (~45 specs en categorías: áreas, estructura, iluminación, eléctrica, andenes, piso, HVAC, incendio, especiales…)  
4. **Pipeline análisis:** extraer texto → Claude evalúa cada campo → estados `encontrado` / `no_encontrado` / `ambiguo` + valor/unidad + evidencia + adicionales  
5. **UI resultados:** filtros encontrados/faltantes/ambiguos, evidencia, observaciones básicas  
6. **Persistencia** en Supabase por proyecto/análisis  

### Fuera del primer corte (fase 2)

- Admin exhaustivo (historial de cambios del checklist, duplicar, validación avanzada)  
- Diff entre versiones de RFP  
- Roles/auth multi-perfil completo (empezamos con un usuario interno)  
- Export arquitectónico pulido (puede ser CSV/Markdown simple al final del MVP)  
- Modelo de datos Traductor con 31 tablas → **se colapsa** a un esquema lean

## Esquema lean (vs 31 objetos del Spec)

- `clients` (opcional embebido en project al inicio)  
- `projects`  
- `rfp_files`  
- `analyses` (+ status)  
- `checklist_categories` / `checklist_specs` (+ criteria JSON)  
- `analysis_results` (por spec: status, value, unit, evidence, file_id)  
- `additional_findings`  
- `observations`  

## Riesgos a cuidar

- RFP escaneados (PDF imagen) → OCR o marcar “no extraíble”  
- Alucinaciones de IA → siempre mostrar evidencia / marcar ambiguo  
- Costo/tokens Claude → checklist por lotes, no un prompt gigante ciego  
- No tocar otros proyectos InnovaLab  

## Relación con CLA

Misma línea que Merkatics/Rodadora: cuando el MVP esté listo → tareas ~10 h + capturas visuales en Community Lab.
