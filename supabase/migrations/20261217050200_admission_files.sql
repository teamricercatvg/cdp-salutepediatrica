-- M5. At most one current document per application and requirement.
alter table public.documents add column admission_kind text, add column original_name text,
 add constraint application_file_kind check (
   (admission_kind is null and original_name is null) or
   (application is not null and admission_kind is not null and original_name is not null and
     admission_kind in ('degreeCopy','recognition','registration','identity','passport','employment','cv','motivationLetter','endorsement','commitment')));
create unique index current_admission_document on public.documents(application,admission_kind) where admission_kind is not null;
update public.documents d set admission_kind='cv',original_name=coalesce(a.cv_name,'CV.pdf')
 from public.applications a where a.id=d.application and a.cv=d.id;

-- Application RLS hides drafts from staff. Never expose a superseded upload to reviewers.
drop policy read_document on public.documents;
create policy read_document on public.documents for select to authenticated using(
 (module is not null and (cdp_private.staff() or cdp_private.teaches(module) or
  (published and exists(select from public.modules m where m.id=module)))) or
 exists(select from public.applications a where a.id=application and
   (a.person=auth.uid() or (a.submitted_at is not null and documents.admission_kind is not null))));

-- Replace the previous signature, leaving no alternate CV-only path to submission.
drop function public.write_admission(uuid,uuid,integer,text,jsonb,text,public.cdp_language,jsonb,text);
create function public.write_admission(actor_id uuid, target uuid, expected integer, op text, payload jsonb,
 version_seen text, locale public.cdp_language, accepted jsonb default null, filename text default null, upload_kind text default 'cv')
returns jsonb language plpgsql security definer set search_path='' as $$
declare a public.applications%rowtype; c public.admission_calls%rowtype; address text; file_id uuid;
 required_kinds text[]:=array['cv']; extra boolean;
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
 -- The caller supplies normalized answers, never a document ID or a list of mandatory files.
 extra := jsonb_typeof(payload->'nationalities')='array'
    and payload->'nationalities'<>'[]'::jsonb
    and not ((payload->'nationalities') ?| string_to_array('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE',' '));
 if extra then
   required_kinds:=array['degreeCopy','registration','identity','passport','employment','cv','motivationLetter','endorsement','commitment'];
   if payload->>'practiceCountry' <> payload->>'professionalDegreeCountry' then
     required_kinds:=array_append(required_kinds,'recognition');
   end if;
 end if;
 if op='submit' then
   if a.id is null or a.answers<>payload or a.cv is null or accepted is null or a.call_version is distinct from c.version
      or not (payload @> '{"truth":true,"privacy":true}')
      or jsonb_typeof(payload->'nationalities') is distinct from 'array' or payload->'nationalities'='[]'::jsonb
      or (extra and (coalesce(payload->>'practiceCountry','') !~ '^[A-Z]{2}$'
                  or coalesce(payload->>'professionalDegreeCountry','') !~ '^[A-Z]{2}$'))
      or exists(select from unnest(required_kinds) as k(kind) where not exists(
         select from public.documents d where d.application=a.id and d.uploader=actor_id and d.admission_kind=k.kind
         and (k.kind<>'cv' or d.id=a.cv) and d.status='available'))
   then return '{"error":"incomplete"}'; end if;
   -- Drop obsolete slots from the receipt, for example after a citizenship change.
   update public.documents set admission_kind=null,original_name=null
     where application=a.id and admission_kind<>all(required_kinds);
   update public.applications set submitted_at=clock_timestamp(),updated_at=clock_timestamp(),state='submitted',
     revision=revision+1,email=address,declarations=accepted where id=a.id returning * into a;
   insert into public.admission_history(application,state) values(a.id,a.state);
 else
   if op='upload' then
     if upload_kind is null or upload_kind<>all(required_kinds) or filename is null
       or length(filename)>250 or lower(filename) not like '%.pdf' then return '{"error":"file"}'; end if;
     if not cdp_private.allow_attempt('upload:'||actor_id,40) then return '{"error":"limit"}'; end if;
   end if;
   if a.id is null then
     insert into public.applications(person,edition) values(actor_id,target) returning * into a;
   end if;
   if op='upload' then
     update public.documents set admission_kind=null,original_name=null where application=a.id and admission_kind=upload_kind;
     insert into public.documents(application,uploader,admission_kind,original_name)
       values(a.id,actor_id,upload_kind,filename) returning id into file_id;
   end if;
   update public.applications set answers=payload,revision=revision+1,updated_at=clock_timestamp(),
     cv=case when op='upload' and upload_kind='cv' then file_id else cv end,
     cv_name=case when op='upload' and upload_kind='cv' then filename else cv_name end,call_version=c.version where id=a.id returning * into a;
 end if;
 update public.profiles set language=locale where id=actor_id and language<>locale;
 insert into public.audit_events(actor,entity,operation,record_key)
 values(actor_id,'admissions',op,jsonb_build_object('id',a.id,'revision',a.revision));
 return jsonb_build_object('id',a.id,'revision',a.revision,'cv',a.cv,'file_id',file_id,'updated',a.updated_at,'submitted',a.submitted_at is not null);
end $$;
revoke all on function public.write_admission(uuid,uuid,integer,text,jsonb,text,public.cdp_language,jsonb,text,text)
 from public,anon,authenticated;
grant execute on function public.write_admission(uuid,uuid,integer,text,jsonb,text,public.cdp_language,jsonb,text,text) to service_role;
notify pgrst,'reload schema';
