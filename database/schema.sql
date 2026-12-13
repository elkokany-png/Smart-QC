-- Smart-QC multi-user schema (PostgreSQL / Supabase / Oracle-compatible design)
-- Supports 10, 40, 100+ inspectors sharing one database.
create table if not exists profiles (
  id uuid primary key,
  full_name text not null,
  role text not null default 'inspector' check (role in ('inspector','supervisor','admin')),
  shift text check (shift in ('صباحية','مسائية','ليلية')),
  created_at timestamptz default now()
);
create table if not exists inspections (
  id bigint generated always as identity primary key,
  inspector_id uuid references profiles(id),
  inspector_name text,
  date date not null default current_date,
  industry text, department text, shift text, product text,
  checked_qty int not null default 0, accepted_qty int not null default 0,
  defect_type text, checks jsonb default '[]', result text,
  created_at timestamptz default now()
);
create table if not exists ncr_reports (
  id bigint generated always as identity primary key,
  ncr_number text unique not null,
  created_by uuid references profiles(id),
  department text, shift text, source text, product text,
  problem text not null, root_cause text, corrective_action text,
  owner text, due_date date, status text default 'مفتوح',
  created_at timestamptz default now()
);
create index if not exists idx_inspections_date on inspections(date);
create index if not exists idx_inspections_inspector on inspections(inspector_id);
create index if not exists idx_ncr_status on ncr_reports(status);
-- Shared visibility: every signed-in inspector can read all records;
-- only the owner or a supervisor/admin may update or delete.
