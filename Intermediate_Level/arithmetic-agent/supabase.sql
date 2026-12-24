create extension if not exists vector;

create table calculations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  expression text not null,
  result text not null,
  note text default '',
  created_at timestamptz default now(),
  embedding vector
);
create table arithmetic_messages (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null
);

alter table calculations enable row level security;
alter table arithmetic_messages enable row level security;
create policy own on calculations for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own on arithmetic_messages for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create function match_calculations(query_embedding vector, match_count int)
returns table (id uuid, expression text, result text, note text, created_at timestamptz)
language sql stable security invoker as $$
  select id, expression, result, note, created_at from calculations
  where embedding is not null order by embedding <=> query_embedding limit match_count
$$;
