-- M5. No call is open until the office explicitly confirms a timed window.
insert into public.courses(code) values ('MED'),('INF') on conflict do nothing;
insert into public.editions(course,code) select id,'2026/2027' from public.courses where code in ('MED','INF')
on conflict do nothing;
create table public.admission_calls (
 edition uuid primary key references public.editions,
 slug text unique not null check(slug in ('medici','infermieri')),
 version text, opens_at timestamptz, closes_at timestamptz, enabled boolean not null default false,
 check(not enabled or (coalesce(length(trim(version)),0)>0 and isfinite(opens_at) and isfinite(closes_at)
   and opens_at is not null and closes_at is not null and opens_at<closes_at))
);
insert into public.admission_calls(edition,slug)
 select e.id,case c.code when 'MED' then 'medici' else 'infermieri' end
 from public.editions e join public.courses c on e.course=c.id
 where c.code in ('MED','INF') and e.code='2026/2027';
alter table public.admission_calls enable row level security;
revoke all on public.admission_calls from public,anon,authenticated;
grant select on public.admission_calls to authenticated;
create policy read_calls on public.admission_calls for select to authenticated using(true);
create function public.admission_windows() returns table(edition uuid,slug text,version text,opens_at timestamptz,closes_at timestamptz,active boolean)
language sql stable security definer set search_path='' as $$
 select c.edition,c.slug,c.version,c.opens_at,c.closes_at,now()>=c.opens_at and now()<c.closes_at
 from public.admission_calls c where enabled
$$;
revoke all on function public.admission_windows() from public;
grant execute on function public.admission_windows() to anon,authenticated,service_role;

create function public.configure_admission(target uuid, label text, starts timestamptz, ends timestamptz, publish boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not cdp_private.staff() then raise exception 'Forbidden'; end if;
 update public.admission_calls set version=nullif(trim(label),''),opens_at=starts,closes_at=ends,enabled=publish
 where edition=target and length(coalesce(label,''))<=120;
 if not found then raise exception 'Invalid call'; end if;
 insert into public.audit_events(actor,entity,operation,record_key)
 values(auth.uid(),'admission_calls','configure',jsonb_build_object('edition',target,'version',label,'opens',starts,'closes',ends,'enabled',publish));
end $$;
revoke all on function public.configure_admission(uuid,text,timestamptz,timestamptz,boolean) from public,anon;
grant execute on function public.configure_admission(uuid,text,timestamptz,timestamptz,boolean) to authenticated;

-- Identity reservations cannot confer a staff role. Rate keys are opaque hashes.
create table cdp_private.candidates (
 email text primary key, first_name text not null, last_name text not null, language public.cdp_language not null,
 person uuid unique references public.profiles, last_attempt timestamptz not null default now(), google_sub text unique
);
create table cdp_private.admission_limits (key text primary key, since timestamptz not null, hits integer not null);
revoke all on cdp_private.candidates,cdp_private.admission_limits from public,anon,authenticated;
create function cdp_private.allow_attempt(k text, maximum integer) returns boolean language plpgsql set search_path='' as $$
declare n integer;
begin
 delete from cdp_private.admission_limits where since<now()-interval '1 hour';
 insert into cdp_private.admission_limits as l values(k,now(),1)
 on conflict(key) do update set hits=l.hits+1 returning hits into n;
 return n<=maximum;
end $$;
revoke all on function cdp_private.allow_attempt(text,integer) from public,anon,authenticated;

create function public.reserve_candidate(address text, given_name text, family_name text, lang public.cdp_language, network text)
returns text language plpgsql security definer set search_path='' as $$
begin
 if not exists(select from public.admission_windows() where active) then return 'closed'; end if;
 address:=lower(trim(address));
 if not cdp_private.allow_attempt('network:'||network,40) or not cdp_private.allow_attempt('email:'||md5(address),5)
 then return 'skip'; end if;
 perform pg_advisory_xact_lock(174307);
 if exists(select from cdp_private.staff_directory where email=address) or
    exists(select from auth.users where lower(email)=address and (coalesce(encrypted_password,'')<>'' or
      not exists(select from cdp_private.candidates where email=address and person is null)))
 then return 'skip'; end if;
 insert into cdp_private.candidates as c(email,first_name,last_name,language)
 values(address,given_name,family_name,lang)
 on conflict(email) do update set last_attempt=now(),first_name=excluded.first_name,last_name=excluded.last_name,language=lang
 where c.person is null and c.last_attempt<now()-interval '1 minute';
 if not found then return 'skip'; end if;
 if exists(select from auth.users where lower(email)=address and email_confirmed_at is not null) then return 'recover'; end if;
 return 'invite';
end $$;

create function cdp_private.activate_candidate() returns trigger language plpgsql security definer set search_path='' as $$
declare c cdp_private.candidates%rowtype;
begin
 if new.email_confirmed_at is null or coalesce(new.encrypted_password,'')='' or
    exists(select from cdp_private.staff_directory where email=lower(new.email)) then return new; end if;
 select * into c from cdp_private.candidates where email=lower(new.email) and person is null for update;
 if not found then return new; end if;
 insert into public.profiles(id,display_name,language) values(new.id,c.first_name||' '||c.last_name,c.language);
 update cdp_private.candidates set person=new.id where email=c.email;
 return new;
end $$;
create trigger activate_verified_candidate after update of encrypted_password on auth.users
 for each row when (old.encrypted_password is distinct from new.encrypted_password)
 execute function cdp_private.activate_candidate();
revoke all on function cdp_private.activate_candidate() from public,anon,authenticated;

create function public.candidate_identity() returns table(first_name text,last_name text)
language sql stable security definer set search_path='' as $$
 select coalesce(c.first_name,''),coalesce(c.last_name,'') from auth.users u
 join public.profiles p on p.id=u.id left join cdp_private.candidates c on c.person=u.id
 where u.id=auth.uid() and u.email_confirmed_at is not null and
 (c.person is not null or exists(select from public.enrolments e where e.person=u.id) or cdp_private.has_role('student'))
$$;
revoke all on function public.candidate_identity() from public,anon;
grant execute on function public.candidate_identity() to authenticated;

create function public.google_candidate(address text, subject text) returns uuid
language plpgsql security definer set search_path='' as $$
declare account uuid;
begin
 select u.id into account from auth.users u where lower(u.email)=address and address like '%@gmail.com'
 and u.email_confirmed_at is not null and not exists(select from public.staff_roles r where r.person=u.id and r.role<>'student')
 and not exists(select from cdp_private.staff_directory d where d.email=address);
 if account is null then return null; end if;
 update cdp_private.candidates set google_sub=subject
 where person=account and email=address and (google_sub is null or google_sub=subject);
 if not found then return null; end if;
 return account;
end $$;

alter table public.applications
 add column answers jsonb not null default '{}', add column revision integer not null default 0,
 add column cv uuid references public.documents, add column cv_name text,
 add column updated_at timestamptz not null default now(), add column submitted_at timestamptz,
 add column email text, add column call_version text, add column declarations jsonb,
 add column state text not null default 'draft' check(state in ('draft','submitted','review','integration','withdrawn','admitted','waiting','declined')),
 add constraint frozen_submission check((state='draft')=(submitted_at is null) and
 (submitted_at is null or (cv is not null and email is not null and declarations is not null and call_version is not null)));
create index admissions_received on public.applications(edition,state,submitted_at desc,id) where submitted_at is not null;
create index documents_application on public.documents(application);
-- No user-writable policy, even for managers. Keep legacy M2 fixtures readable.
drop policy staff_management on public.applications;
create policy submitted_management on public.applications for select to authenticated using(cdp_private.staff() and submitted_at is not null);
drop policy reserve_document on public.documents;
create policy reserve_document on public.documents for insert to authenticated with check(
 uploader=auth.uid() and module is not null and (cdp_private.staff() or cdp_private.teaches(module)));
drop policy read_document on public.documents;
create policy read_document on public.documents for select to authenticated using(
 (module is not null and (cdp_private.staff() or cdp_private.teaches(module) or
  (published and exists(select from public.modules m where m.id=module)))) or
 exists(select from public.applications a where a.id=application and (a.person=auth.uid() or a.cv=documents.id)));
create table public.admission_history (
 id bigint generated always as identity primary key, application uuid not null references public.applications,
 at_time timestamptz not null default clock_timestamp(), state text not null, message text not null default ''
);
create index admission_history_lookup on public.admission_history(application,id);
alter table public.admission_history enable row level security;
revoke all on public.admission_history from public,anon,authenticated;
grant select on public.admission_history to authenticated;
create policy visible_history on public.admission_history for select to authenticated using(
 exists(select from public.applications a where a.id=application));
create table cdp_private.admission_outbox (
 event bigint primary key references public.admission_history, attempts integer not null default 0,
 due timestamptz not null default now(), sent timestamptz
);
revoke all on cdp_private.admission_outbox from public,anon,authenticated;
create function cdp_private.notify_admission() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into cdp_private.admission_outbox(event) values(new.id);
 return null;
end $$;
create trigger admission_message after insert on public.admission_history for each row execute function cdp_private.notify_admission();
revoke all on function cdp_private.notify_admission() from public,anon,authenticated;

-- Only the Next server can supply the Auth-verified actor and normalized, validated v3 answers.
create function public.write_admission(actor_id uuid, target uuid, expected integer, op text, payload jsonb,
 version_seen text, locale public.cdp_language, accepted jsonb default null, filename text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a public.applications%rowtype; c public.admission_calls%rowtype; address text; file_id uuid;
begin
 select lower(u.email) into address from auth.users u where u.id=actor_id and u.email_confirmed_at is not null
 and (exists(select from cdp_private.candidates where person=u.id) or exists(select from public.enrolments where person=u.id)
 or exists(select from public.staff_roles where person=u.id and role='student'));
 if address is null or op is null or op not in ('save','upload','submit') or expected is null or
    jsonb_typeof(payload) is distinct from 'object' or octet_length(payload::text)>180000 then raise exception 'Forbidden'; end if;
 select * into c from public.admission_calls where edition=target for share;
 if not found then raise exception 'Unknown call'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor_id::text,5));
 select * into a from public.applications where person=actor_id and edition=target for update;
 if a.submitted_at is not null then
   if op='submit' then return jsonb_build_object('id',a.id,'submitted',true); end if;
   return '{"error":"locked"}';
 end if;
 if not c.enabled or clock_timestamp()<c.opens_at or clock_timestamp()>=c.closes_at or c.version is distinct from version_seen
 then return '{"error":"closed"}'; end if;
 if expected<>coalesce(a.revision,0) then return '{"error":"conflict"}'; end if;
 if not cdp_private.allow_attempt('write:'||actor_id,600) then return '{"error":"limit"}'; end if;
 if op='submit' then
   if a.id is null or a.answers<>payload or a.cv is null or accepted is null or a.call_version is distinct from c.version
      or not (payload @> '{"truth":true,"privacy":true}') or not exists(
       select from public.documents where id=a.cv and application=a.id and uploader=actor_id and status='available')
   then return '{"error":"incomplete"}'; end if;
   update public.applications set submitted_at=clock_timestamp(),updated_at=clock_timestamp(),state='submitted',
     revision=revision+1,email=address,declarations=accepted where id=a.id returning * into a;
   insert into public.admission_history(application,state) values(a.id,a.state);
 else
   if a.id is null then
     insert into public.applications(person,edition) values(actor_id,target) returning * into a;
   end if;
   if op='upload' then
     if not cdp_private.allow_attempt('upload:'||actor_id,20) then return '{"error":"limit"}'; end if;
     insert into public.documents(application,uploader) values(a.id,actor_id) returning id into file_id;
   end if;
   update public.applications set answers=payload,revision=revision+1,updated_at=clock_timestamp(),
     cv=coalesce(file_id,cv),cv_name=coalesce(filename,cv_name),call_version=c.version where id=a.id returning * into a;
 end if;
 update public.profiles set language=locale where id=actor_id and language<>locale;
 insert into public.audit_events(actor,entity,operation,record_key)
 values(actor_id,'admissions',op,jsonb_build_object('id',a.id,'revision',a.revision));
 return jsonb_build_object('id',a.id,'revision',a.revision,'cv',a.cv,'updated',a.updated_at,'submitted',a.submitted_at is not null);
end $$;
revoke all on function public.reserve_candidate(text,text,text,public.cdp_language,text),public.google_candidate(text,text),
 public.write_admission(uuid,uuid,integer,text,jsonb,text,public.cdp_language,jsonb,text) from public,anon,authenticated;
grant execute on function public.reserve_candidate(text,text,text,public.cdp_language,text),public.google_candidate(text,text),
 public.write_admission(uuid,uuid,integer,text,jsonb,text,public.cdp_language,jsonb,text) to service_role;

-- Corrections and withdrawals are dated addenda. The original, attachment and declarations stay frozen.
create function public.record_admission_step(target uuid,expected integer,step text,note text)
returns void language plpgsql security definer set search_path='' as $$
declare a public.applications%rowtype;
begin
 if not cdp_private.staff() or step is null or step not in ('review','integration','correction','withdrawn')
 or length(coalesce(trim(note),''))>3000 or (step<>'review' and coalesce(trim(note),'')='')
 then raise exception 'Forbidden'; end if;
 select * into a from public.applications where id=target for update;
 if a.revision is distinct from expected or a.state not in ('submitted','review','integration') or a.submitted_at is null
 then raise exception 'Invalid state'; end if;
 update public.applications set state=case when step='correction' then state else step end,
 revision=revision+1, updated_at=clock_timestamp() where id=target;
 insert into public.admission_history(application,state,message) values(target,step,trim(coalesce(note,'')));
 insert into public.audit_events(actor,entity,operation,record_key) values(auth.uid(),'admissions',step,jsonb_build_object('id',target));
end $$;
revoke all on function public.record_admission_step(uuid,integer,text,text) from public,anon;
grant execute on function public.record_admission_step(uuid,integer,text,text) to authenticated;
notify pgrst,'reload schema';
