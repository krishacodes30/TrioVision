create table if not exists repositories (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    language text,
    created_at timestamptz not null default now()
);

create table if not exists reviews (
    id uuid primary key default gen_random_uuid(),
    repository_id uuid references repositories(id),
    diff text not null,
    suggestions jsonb not null default '[]'::jsonb,
    memory_context jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now()
);

create table if not exists feedback (
    id uuid primary key default gen_random_uuid(),
    review_id uuid references reviews(id),
    suggestion_id text not null,
    rule_id text,
    action text not null check (action in ('accept', 'reject', 'modify')),
    note text,
    created_at timestamptz not null default now()
);

create table if not exists team_rules (
    id text primary key,
    title text not null,
    category text not null,
    description text not null,
    accepted integer not null default 0,
    rejected integer not null default 0,
    confidence integer not null default 50,
    evidence jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists analytics (
    id uuid primary key default gen_random_uuid(),
    metric text not null,
    value numeric not null,
    created_at timestamptz not null default now()
);
