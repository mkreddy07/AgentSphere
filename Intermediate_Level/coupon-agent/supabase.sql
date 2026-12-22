create extension if not exists vector;

create table coupons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  code text not null,
  description text default '', discount text default '',
  audience text not null default 'everyone' check (audience in ('everyone','user')),
  assigned_to text default '',
  max_uses int not null default 1 check (max_uses > 0),
  used int not null default 0,
  expires_at date,
  status text not null default 'active' check (status in ('active','locked')),
  created_at timestamptz default now(),
  embedding vector,
  unique (user_id, code)
);
create table redemptions (
  id bigint generated always as identity primary key,
  coupon_id uuid not null references coupons on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  customer text default '',
  outcome text not null check (outcome in ('accepted','rejected')),
  reason text default '',
  created_at timestamptz default now()
);
create table coupon_messages (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null
);

alter table coupons enable row level security;
alter table redemptions enable row level security;
alter table coupon_messages enable row level security;
create policy own on coupons for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own on redemptions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own on coupon_messages for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Every use is checked here, in one locked step, so two people cannot spend the last use together.
create function redeem_coupon(p_code text, p_customer text) returns jsonb
language plpgsql security invoker as $$
declare c coupons; why text;
begin
  select * into c from coupons where code = upper(trim(p_code)) and user_id = auth.uid() for update;
  if not found then return jsonb_build_object('ok', false, 'message', 'No such coupon'); end if;
  if c.status = 'locked' or c.used >= c.max_uses then why := 'Locked: all uses are taken';
  elsif c.expires_at is not null and c.expires_at < current_date then why := 'This coupon has expired';
  elsif c.audience = 'user' and lower(trim(c.assigned_to)) <> lower(trim(p_customer)) then why := 'This coupon belongs to someone else';
  end if;
  if why is not null then
    insert into redemptions (coupon_id, customer, outcome, reason) values (c.id, p_customer, 'rejected', why);
    return jsonb_build_object('ok', false, 'message', why);
  end if;
  update coupons set used = used + 1,
    status = case when used + 1 >= max_uses then 'locked' else 'active' end where id = c.id;
  insert into redemptions (coupon_id, customer, outcome) values (c.id, p_customer, 'accepted');
  return jsonb_build_object('ok', true, 'message', 'Accepted. ' || (c.max_uses - c.used - 1) || ' use(s) left');
end $$;

create function match_coupons(query_embedding vector, match_count int)
returns table (id uuid, code text, description text, discount text, audience text, assigned_to text,
               max_uses int, used int, expires_at date, status text)
language sql stable security invoker as $$
  select id, code, description, discount, audience, assigned_to, max_uses, used, expires_at, status
  from coupons where embedding is not null order by embedding <=> query_embedding limit match_count
$$;
