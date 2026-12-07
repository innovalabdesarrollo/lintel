-- Lintel RFP Extractor — schema lean (Supabase / Postgres)
-- Fase local usa JSON; este SQL es para conectar Supabase después.

create extension if not exists "pgcrypto";

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  client_name text not null,
  description text default '',
  status text not null default 'activo',
  created_at timestamptz not null default now()
);

create table if not exists rfp_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  file_name text not null,
  file_type text not null,
  storage_path text not null,
  size_bytes bigint not null default 0,
  processing_status text not null default 'pending',
  extracted_text text default '',
  extraction_method text default '',
  uploaded_at timestamptz not null default now()
);

create table if not exists checklist_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  display_order int not null default 0,
  is_active boolean not null default true
);

create table if not exists checklist_specs (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references checklist_categories(id),
  name text not null,
  description text default '',
  unit text default '',
  extraction_key text not null,
  criteria text default '',
  synonyms text[] default '{}',
  is_active boolean not null default true,
  is_architectural boolean not null default false
);

create table if not exists analyses (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  status text not null default 'pending',
  summary text default '',
  error_message text default '',
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists analysis_results (
  id uuid primary key default gen_random_uuid(),
  analysis_id uuid not null references analyses(id) on delete cascade,
  spec_id uuid not null references checklist_specs(id),
  status text not null, -- encontrado | no_encontrado | ambiguo
  value text default '',
  unit text default '',
  evidence text default '',
  source_file_id uuid references rfp_files(id),
  source_ref text default '',
  confidence numeric,
  observation text default ''
);

create table if not exists additional_findings (
  id uuid primary key default gen_random_uuid(),
  analysis_id uuid not null references analyses(id) on delete cascade,
  description text not null,
  value text default '',
  source_file_id uuid references rfp_files(id),
  source_ref text default ''
);

create index if not exists idx_rfp_files_project on rfp_files(project_id);
create index if not exists idx_analyses_project on analyses(project_id);
create index if not exists idx_results_analysis on analysis_results(analysis_id);
