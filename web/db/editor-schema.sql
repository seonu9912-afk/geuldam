begin;
create schema if not exists eohwi_private;
revoke all on schema eohwi_private from public, anon, authenticated;

-- Provisioned by the project owner; no self-registration or self-promotion.
create table public.eohwi_editors (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null check (role in ('admin','editor'))
);
alter table public.eohwi_editors enable row level security;
revoke all on public.eohwi_editors from public, anon, authenticated;
grant select on public.eohwi_editors to authenticated;
create policy own_editor_role on public.eohwi_editors for select to authenticated using (user_id=(select auth.uid()));

create table eohwi_private.word_registry (
 word_id text primary key check (word_id ~ '^tb-[0-9a-f-]{36}$')
);
create function eohwi_private.valid_word_content(c jsonb) returns boolean
language sql immutable set search_path='' as $$
 select coalesce(
 jsonb_typeof(c)='object'
 and (c - array['pos','hanja','definition','examples','explanation','synonyms','antonyms','related']) = '{}'::jsonb
 and jsonb_typeof(c->'pos')='string' and length(btrim(c->>'pos')) between 1 and 100
 and jsonb_typeof(c->'hanja')='string' and length(c->>'hanja')<=200
 and jsonb_typeof(c->'definition')='string' and length(btrim(c->>'definition')) between 1 and 4000
 and jsonb_typeof(c->'explanation')='string' and length(c->>'explanation')<=12000
 and case when jsonb_typeof(c->'examples')='array' then jsonb_array_length(c->'examples')=2
 and not exists(select 1 from jsonb_array_elements(c->'examples') x(v) where jsonb_typeof(v)<>'string' or length(btrim(v#>>'{}')) not between 1 and 4000) else false end
 and not exists(select 1 from unnest(array['synonyms','antonyms','related']) as keys(k) where
 case when jsonb_typeof(c->k)='array' then jsonb_array_length(c->k)>100 or exists(select 1 from jsonb_array_elements(c->k) x(v) where jsonb_typeof(v)<>'string' or length(btrim(v#>>'{}')) not between 1 and 200) else true end)
 ,false)
$$;
-- Validation helper used by CHECK constraints; not a public REST endpoint.
revoke all on function eohwi_private.valid_word_content(jsonb) from public;
grant execute on function eohwi_private.valid_word_content(jsonb) to authenticated;

-- Only approved content, no contributor identity or unpublished text.
create table public.eohwi_word_updates (
 word_id text primary key references eohwi_private.word_registry(word_id),
 revision integer not null check (revision>0),
 content jsonb not null check (eohwi_private.valid_word_content(content)),
 updated_at timestamptz not null default now()
);
alter table public.eohwi_word_updates enable row level security;
revoke all on public.eohwi_word_updates from public, anon, authenticated;
grant select on public.eohwi_word_updates to anon, authenticated;
create policy public_approved_read on public.eohwi_word_updates for select to anon, authenticated using (true);

create table public.eohwi_word_proposals (
 id uuid primary key default gen_random_uuid(),
 word_id text not null references eohwi_private.word_registry(word_id),
 base_revision integer not null check (base_revision>=0),
 content jsonb not null check (eohwi_private.valid_word_content(content)),
 submitted_by uuid default auth.uid() references auth.users(id) on delete set null,
 submitted_at timestamptz not null default now(),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 decided_by uuid references auth.users(id) on delete set null,
 decided_at timestamptz,
 approved_revision integer,
 check ((status='approved' and approved_revision=base_revision+1) or (status<>'approved' and approved_revision is null))
);
create index eohwi_proposals_author on public.eohwi_word_proposals(submitted_by,submitted_at desc);
create index eohwi_proposals_status on public.eohwi_word_proposals(status,submitted_at desc);
create index eohwi_proposals_word on public.eohwi_word_proposals(word_id,submitted_at desc);
alter table public.eohwi_word_proposals enable row level security;
revoke all on public.eohwi_word_proposals from public, anon, authenticated;
grant select on public.eohwi_word_proposals to authenticated;
grant insert(word_id,base_revision,content) on public.eohwi_word_proposals to authenticated;
grant update(status) on public.eohwi_word_proposals to authenticated;
create policy proposals_read on public.eohwi_word_proposals for select to authenticated using (
 exists(select 1 from public.eohwi_editors e where e.user_id=(select auth.uid()) and (e.role='admin' or submitted_by=e.user_id))
);
create policy proposals_submit on public.eohwi_word_proposals for insert to authenticated with check (
 submitted_by=(select auth.uid()) and status='pending' and exists(select 1 from public.eohwi_editors e where e.user_id=(select auth.uid()))
);
create policy proposals_decide on public.eohwi_word_proposals for update to authenticated using (
 status='pending' and exists(select 1 from public.eohwi_editors e where e.user_id=(select auth.uid()) and e.role='admin')
) with check (
 status in ('approved','rejected') and exists(select 1 from public.eohwi_editors e where e.user_id=(select auth.uid()) and e.role='admin')
);

-- Approval is atomic. Only the trigger can write public updates.
-- Private, non-exposed schema; explicit server-side authorization even with elevated privileges.
create function eohwi_private.decide_proposal() returns trigger
language plpgsql security definer set search_path='' as $$
declare current_revision integer;
begin
 if auth.uid() is null or not exists(select 1 from public.eohwi_editors where user_id=auth.uid() and role='admin') then
  raise exception 'admin permission required' using errcode='42501';
 end if;
 if old.status<>'pending' or new.status not in ('approved','rejected') or
 (new.id,new.word_id,new.base_revision,new.content,new.submitted_by,new.submitted_at) is distinct from
 (old.id,old.word_id,old.base_revision,old.content,old.submitted_by,old.submitted_at) then
  raise exception 'proposal is immutable';
 end if;
 new.decided_by=auth.uid(); new.decided_at=now();
 if new.status='approved' then
  perform 1 from eohwi_private.word_registry where word_id=new.word_id for update;
  select revision into current_revision from public.eohwi_word_updates where word_id=new.word_id;
  if coalesce(current_revision,0)<>new.base_revision then
   raise exception 'stale proposal: refresh and resubmit' using errcode='40001';
  end if;
  new.approved_revision=new.base_revision+1;
  insert into public.eohwi_word_updates(word_id,revision,content,updated_at)
  values(new.word_id,new.approved_revision,new.content,now())
  on conflict(word_id) do update set revision=excluded.revision,content=excluded.content,updated_at=excluded.updated_at;
 end if;
 return new;
end $$;
revoke all on function eohwi_private.decide_proposal() from public, anon, authenticated;
create trigger eohwi_decide before update of status on public.eohwi_word_proposals
for each row execute function eohwi_private.decide_proposal();
commit;
