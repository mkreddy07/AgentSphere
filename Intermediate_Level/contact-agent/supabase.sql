create extension if not exists vector;
create table contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null, phone text default '', email text default '', notes text default '',
  embedding vector
);
create table messages (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null
);
alter table contacts enable row level security;
alter table messages enable row level security;
create policy own on contacts for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own on messages for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create function match_contacts(query_embedding vector, match_count int)
returns table (id uuid, name text, phone text, email text, notes text)
language sql stable security invoker as $$
  select id, name, phone, email, notes from contacts
  where embedding is not null
  order by embedding <=> query_embedding limit match_count
$$;
