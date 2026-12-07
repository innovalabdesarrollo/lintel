# Lintel — Extractor de especificaciones RFP (MVP)

Next.js app para subir RFP (PDF/DOCX/XLSX/imágenes), extraer texto, evaluar contra checklist ~45 specs y guardar historial.

## OCR (sin IA)

- Imágenes (PNG/JPG/TIFF/WEBP): **Tesseract.js** (`spa` + `eng`)
- PDF digital: capa de texto con `pdf-parse`
- PDF escaneado: hoy avisa si hay poco texto; para OCR de páginas instala `poppler` (`pdftoppm`) + `tesseract` CLI, o sube capturas de página como imagen

## Evaluación

- Con `ANTHROPIC_API_KEY`: Claude evalúa el checklist
- Sin key: heurística léxica local (demo)

## Arranque

```bash
cd lintel/web
cp .env.example .env   # opcional: ANTHROPIC_API_KEY
npm install
npm run dev
```

Abrir http://localhost:3000

Datos locales en `data/db.json` + `data/uploads/`.  
Schema Supabase futuro: `sql/schema.supabase.sql`.
