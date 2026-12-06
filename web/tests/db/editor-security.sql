\set ON_ERROR_STOP on
-- Run ONLY against a disposable PostgreSQL service, not a production database.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
 select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
grant usage on schema auth to anon,authenticated;
grant execute on function auth.uid() to anon,authenticated;
\ir ../../db/editor-schema.sql
\ir ../../db/editor-word-registry.sql
insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002'),('00000000-0000-0000-0000-000000000003');
insert into public.eohwi_editors values ('00000000-0000-0000-0000-000000000001','admin'),('00000000-0000-0000-0000-000000000002','editor');
select count(*)=3109 as registry_ok from eohwi_private.word_registry \gset
\if :registry_ok
\else
 \quit 1
\endif
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
insert into public.eohwi_word_proposals(word_id,base_revision,content) values (
'tb-67429aba-0f0a-59ed-9b37-3f105380c80f',0,
'{"pos":"명사","hanja":"","definition":"머리의 꼭대기.","examples":["첫 문장.","둘째 문장."],"explanation":"교사 해설","synonyms":[],"antonyms":[],"related":[]}'
);
do $$begin
 if (select count(*) from public.eohwi_word_proposals)<>1 then raise exception 'editor must see own proposal';end if;
 update public.eohwi_word_proposals set status='approved';
 if found then raise exception 'editor approved';end if;
 begin
  insert into public.eohwi_word_updates(word_id,revision,content) values ('tb-67429aba-0f0a-59ed-9b37-3f105380c80f',1,'{}');
  raise exception 'editor wrote published data';
 exception when insufficient_privilege then null;end;
end$$;
reset role;
set role anon;
do $$begin
 if (select count(*) from public.eohwi_word_updates)<>0 then raise exception 'pending content leaked';end if;
 begin
  perform id from public.eohwi_word_proposals;
  raise exception 'anonymous proposal access';
 exception when insufficient_privilege then null;end;
end$$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
do $$begin
 if exists(select 1 from public.eohwi_word_proposals) then raise exception 'non-editor read proposal';end if;
 begin
  insert into public.eohwi_word_proposals(word_id,base_revision,content) values ('tb-67429aba-0f0a-59ed-9b37-3f105380c80f',0,'{}');
  raise exception 'non-editor submitted';
 exception when insufficient_privilege then null;end;
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
update public.eohwi_word_proposals set status='approved' where status='pending';
do $$begin
 if (select count(*) from public.eohwi_word_updates where revision=1 and content->>'explanation'='교사 해설')<>1 then raise exception 'approval not published';end if;
 if (select count(*) from public.eohwi_word_proposals where status='approved' and approved_revision=1)<>1 then raise exception 'history not preserved';end if;
 insert into public.eohwi_word_proposals(word_id,base_revision,content)
 select word_id,0,content from public.eohwi_word_updates;
 begin
  update public.eohwi_word_proposals set status='approved' where status='pending';
  raise exception 'stale revision accepted';
 exception when serialization_failure then null;end;
end$$;
reset role;
set role anon;
do $$begin
 if (select count(*) from public.eohwi_word_updates where revision=1)<>1 then raise exception 'approved read failed';end if;
end$$;
reset role;
