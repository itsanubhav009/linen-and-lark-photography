-- Linen & Lark: tables for real galleries and enquiries (Supabase / Postgres).
-- Each gallery has a Supabase Auth user (access_email) whose password is the gallery password.
-- Photos live in the private storage bucket "galleries" under <slug>/<file>.

create table if not exists galleries (
  slug text primary key,
  couple text not null,
  access_email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists gallery_photos (
  slug text not null references galleries(slug) on delete cascade,
  path text not null,            -- e.g. maya-and-theo/0142.jpg in the galleries bucket
  width int not null,
  height int not null,
  alt text,
  position int not null default 0,
  primary key (slug, path)
);

create table if not exists enquiries (
  id text primary key,
  created_at timestamptz not null default now(),
  names text not null,
  email text not null,
  phone text,
  wedding_date date,
  date_state text,
  venue text,
  guests text,
  package text,
  addons text[],
  heard_from text,
  message text,
  status text not null default 'new'
);

-- Only the server (service role) reads or writes these tables.
alter table galleries enable row level security;
alter table gallery_photos enable row level security;
alter table enquiries enable row level security;
