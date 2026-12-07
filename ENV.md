# Variables de entorno — Lintel

**Archivo a completar:** [`web/.env`](web/.env)  
**Plantilla documentada:** [`web/.env.example`](web/.env.example)

```bash
cd lintel/web
cp .env.example .env   # si aún no existe
# edita .env con tus keys
```

| Variable | Para qué |
|---|---|
| `ANTHROPIC_API_KEY` | Evaluación Claude del checklist |
| `ANTHROPIC_MODEL` | Modelo (default sonnet) |
| `DATA_BACKEND` | `local` (JSON) o `supabase` |
| `NEXT_PUBLIC_SUPABASE_URL` | Proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo servidor |
| `SUPABASE_STORAGE_BUCKET` | Bucket RFP (`rfp-files`) |
| `OCR_PDF_MAX_PAGES` | Límite OCR PDF escaneado |

Estado en vivo: `GET /api/status` con el servidor en marcha.

Schema SQL: [`web/sql/schema.supabase.sql`](web/sql/schema.supabase.sql)
