-- ============================================================
-- IT Inbox Dashboard – Initial Schema
-- ============================================================
-- Run this in your Supabase SQL editor or via the Supabase CLI:
--   supabase db push
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── users ───────────────────────────────────────────────────────────────────
-- Mirrors the NextAuth user session; populated on first sign-in.
create table if not exists users (
  id          uuid primary key default uuid_generate_v4(),
  email       text unique not null,
  name        text,
  avatar_url  text,
  created_at  timestamptz not null default now()
);

-- ─── tickets ─────────────────────────────────────────────────────────────────
create table if not exists tickets (
  id                uuid primary key default uuid_generate_v4(),
  gmail_thread_id   text unique not null,   -- Gmail thread ID (deduplication key)
  subject           text not null,
  requester_email   text not null,
  requester_name    text,
  participants      text[] not null default '{}',
  status            text not null default 'open'
                    check (status in ('open','in_progress','waiting','resolved','closed')),
  priority          text not null default 'normal'
                    check (priority in ('low','normal','high','urgent')),
  category          text
                    check (category in ('hardware','software','network','access','printer','phone','pos','other')),
  assignee_id       uuid references users(id) on delete set null,
  store_location    text,
  snippet           text,
  unread            boolean not null default true,
  message_count     integer not null default 1,
  last_message_at   timestamptz not null default now(),
  last_synced_at    timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists tickets_status_idx         on tickets(status);
create index if not exists tickets_priority_idx       on tickets(priority);
create index if not exists tickets_requester_idx      on tickets(requester_email);
create index if not exists tickets_last_message_idx   on tickets(last_message_at desc);
create index if not exists tickets_store_idx          on tickets(store_location);

-- ─── ticket_notes ─────────────────────────────────────────────────────────────
create table if not exists ticket_notes (
  id          uuid primary key default uuid_generate_v4(),
  ticket_id   uuid not null references tickets(id) on delete cascade,
  author_id   uuid references users(id) on delete set null,
  content     text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists ticket_notes_ticket_idx on ticket_notes(ticket_id);

-- ─── gmail_threads_cache ──────────────────────────────────────────────────────
-- Stores a JSON snapshot of the full thread so the UI can render email history
-- without re-fetching from the Gmail API on every page load.
create table if not exists gmail_threads_cache (
  id                uuid primary key default uuid_generate_v4(),
  gmail_thread_id   text unique not null,
  ticket_id         uuid references tickets(id) on delete cascade,
  messages          jsonb not null default '[]',
  raw_subject       text,
  synced_at         timestamptz not null default now()
);

create index if not exists gmail_cache_ticket_idx on gmail_threads_cache(ticket_id);

-- ─── sync_logs ────────────────────────────────────────────────────────────────
create table if not exists sync_logs (
  id               uuid primary key default uuid_generate_v4(),
  started_at       timestamptz not null default now(),
  completed_at     timestamptz,
  status           text not null default 'running'
                   check (status in ('running','success','error')),
  threads_found    integer not null default 0,
  tickets_created  integer not null default 0,
  tickets_updated  integer not null default 0,
  error_message    text
);

-- ─── updated_at trigger ───────────────────────────────────────────────────────
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger tickets_updated_at
  before update on tickets
  for each row execute function set_updated_at();

create trigger ticket_notes_updated_at
  before update on ticket_notes
  for each row execute function set_updated_at();

-- ─── Row Level Security ───────────────────────────────────────────────────────
-- For MVP with a single coordinator, RLS is intentionally permissive.
-- Tighten these policies when adding multi-user team support.

alter table users              enable row level security;
alter table tickets            enable row level security;
alter table ticket_notes       enable row level security;
alter table gmail_threads_cache enable row level security;
alter table sync_logs          enable row level security;

-- Allow all operations for authenticated requests (service-role key bypasses RLS).
-- The app server uses the service-role key so these policies protect direct client access.
create policy "authenticated read users"        on users              for select using (true);
create policy "authenticated read tickets"      on tickets            for select using (true);
create policy "authenticated write tickets"     on tickets            for all    using (true);
create policy "authenticated read notes"        on ticket_notes       for select using (true);
create policy "authenticated write notes"       on ticket_notes       for all    using (true);
create policy "authenticated read thread cache" on gmail_threads_cache for select using (true);
create policy "authenticated write thread cache" on gmail_threads_cache for all   using (true);
create policy "authenticated read sync logs"    on sync_logs          for select using (true);
create policy "authenticated write sync logs"   on sync_logs          for all    using (true);
