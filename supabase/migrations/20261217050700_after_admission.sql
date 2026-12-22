-- Clinical files are separate from the frozen admission attachments.
create table public.clinical_reviews (
 application uuid not null references public.applications,
 kind text not null,
 decision text not null check (decision in ('requested','review','revise','validated','exempt')),
 document_id uuid references public.documents,
 revision integer not null default 1,
 primary key (application,kind)
);
alter table public.clinical_reviews enable row level security;
revoke all on public.clinical_reviews from public, anon, authenticated;
grant select on public.clinical_reviews to authenticated;
create policy admitted_review_access on public.clinical_reviews for select to authenticated using (
 exists(select from public.applications a where a.id=application and a.state='admitted'
   and (a.person=auth.uid() or cdp_private.staff()))
);

create function cdp_private.clinical_kinds(answers jsonb) returns text[]
language sql immutable set search_path='' as $$
 with region as (select string_to_array('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE',' ') as eu)
 select case
 when (answers->'nationalities') ?| eu then array['identity','registration','transcript','licence','insurance']
 when jsonb_typeof(answers->'nationalities')='array' and answers->'nationalities'<>'[]'::jsonb
   and answers->>'professionalDegreeCountry' ~ '^[A-Z]{2}$' and (answers->>'professionalDegreeCountry')<>all(eu)
 then array['clinicalRequest','transcript','licence','valueDeclaration','goodStanding','clearance','insurance']
 else array['transcript','licence','insurance'] end from region
$$;
revoke all on function cdp_private.clinical_kinds(jsonb) from public, anon, authenticated;

create function public.review_clinical_document(target uuid, slot text, outcome text, expected_file uuid, expected_revision integer)
returns void language plpgsql security definer set search_path='' as $$
declare a public.applications%rowtype; doc public.documents%rowtype; current_revision integer;
begin
 if not cdp_private.staff() or auth.uid() is null then raise exception 'Forbidden'; end if;
 select * into a from public.applications where id=target for update;
 if a.state is distinct from 'admitted' or a.person=auth.uid() or slot is null
   or slot<>all(cdp_private.clinical_kinds(a.answers)) then raise exception 'Invalid state'; end if;
 select * into doc from public.documents where application=target and admission_kind=slot;
 select revision into current_revision from public.clinical_reviews where application=target and kind=slot;
 if doc.id is distinct from expected_file or coalesce(current_revision,0) is distinct from expected_revision
   then raise exception 'Stale review'; end if;
 if outcome is null or outcome not in ('requested','review','revise','validated','exempt')
   or (outcome='requested' and doc.id is not null)
   or (outcome='revise' and doc.id is null)
   or (outcome in ('review','validated') and doc.status is distinct from 'available')
   then raise exception 'Invalid decision'; end if;
 insert into public.clinical_reviews(application,kind,decision,document_id)
 values(target,slot,outcome,doc.id)
 on conflict (application,kind) do update set decision=excluded.decision,
   document_id=excluded.document_id,revision=clinical_reviews.revision+1;
 insert into public.audit_events(actor,entity,operation,record_key)
 values(auth.uid(),'clinical_reviews',outcome,jsonb_build_object('id',target,'kind',slot,'file',doc.id));
end $$;
revoke all on function public.review_clinical_document(uuid,text,text,uuid,integer) from public,anon;
grant execute on function public.review_clinical_document(uuid,text,text,uuid,integer) to authenticated;

create or replace function public.write_admission(actor_id uuid, target uuid, expected integer, op text, payload jsonb,
 version_seen text, locale public.cdp_language, accepted jsonb default null, filename text default null, upload_kind text default 'cv')
returns jsonb language plpgsql security definer set search_path='' as $$
declare a public.applications%rowtype; c public.admission_calls%rowtype; address text; file_id uuid;
 required_kinds text[]:=array['cv','degreeCopy']; extra boolean; clinical text[];
 eu constant text[]:=string_to_array('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE',' ');
begin
 select lower(u.email) into address from auth.users u where u.id=actor_id and u.email_confirmed_at is not null
 and (exists(select from cdp_private.candidates where person=u.id) or exists(select from public.enrolments where person=u.id)
 or exists(select from public.staff_roles where person=u.id and role='student'));
 if address is null or op is null or op not in ('save','upload','submit','supplement') or expected is null or
    jsonb_typeof(payload) is distinct from 'object' or octet_length(payload::text)>180000 then raise exception 'Forbidden'; end if;
 select * into c from public.admission_calls where edition=target for share;
 if not found then raise exception 'Unknown call'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor_id::text,5));
 select * into a from public.applications where person=actor_id and edition=target for update;
 if op='supplement' then
   if a.submitted_at is null or a.state <> 'admitted' then return '{"error":"locked"}'; end if;
   -- Only the frozen answers determine eligibility. Never reopen the form.
   payload:=a.answers;
 else
 if a.submitted_at is not null then
   if op='submit' then return jsonb_build_object('id',a.id,'submitted',true); end if;
   return '{"error":"locked"}';
 end if;
 if not c.enabled or clock_timestamp()<c.opens_at or clock_timestamp()>=c.closes_at or c.version is distinct from version_seen
 then return '{"error":"closed"}'; end if;
 end if;
 if expected<>coalesce(a.revision,0) then return '{"error":"conflict"}'; end if;
 if not cdp_private.allow_attempt('write:'||actor_id,600) then return '{"error":"limit"}'; end if;
 -- The caller supplies normalized answers, never a document ID or a list of mandatory files.
 extra := jsonb_typeof(payload->'nationalities')='array'
    and payload->'nationalities'<>'[]'::jsonb
    and not ((payload->'nationalities') ?| eu);
 clinical:=cdp_private.clinical_kinds(payload);
 if extra then
   required_kinds:=array['degreeCopy','registration','identity','passport','employment','cv','endorsement','commitment'];
   if payload->>'practiceCountry' <> payload->>'professionalDegreeCountry' then
     required_kinds:=array_append(required_kinds,'recognition');
   end if;
 end if;
 if op='submit' then
   if a.id is null or a.answers<>payload or a.cv is null or accepted is null or a.call_version is distinct from c.version
      or jsonb_typeof(payload->'motivation') is distinct from 'string'
      or payload->>'motivation' !~ '[^[:space:]]' or char_length(payload->>'motivation')>500
      or not (payload @> '{"truth":true,"privacy":true,"clinicalNotice":true}')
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
   if op in ('upload','supplement') then
     if upload_kind is null or (op='upload' and upload_kind<>all(required_kinds)) or (op='supplement' and upload_kind<>all(clinical)) or filename is null
       or length(filename)>250 or lower(filename) not like '%.pdf' then return '{"error":"file"}'; end if;
     if op='supplement' and not exists(
       select from public.clinical_reviews r where r.application=a.id and r.kind=upload_kind
         and r.decision in ('requested','review','revise')
     ) then return '{"error":"locked"}'; end if;
     if not cdp_private.allow_attempt('upload:'||actor_id,40) then return '{"error":"limit"}'; end if;
   end if;
   if a.id is null then
     insert into public.applications(person,edition) values(actor_id,target) returning * into a;
   end if;
   if op in ('upload','supplement') then
     update public.documents set admission_kind=null,original_name=null where application=a.id and admission_kind=upload_kind;
     insert into public.documents(application,uploader,admission_kind,original_name)
       values(a.id,actor_id,upload_kind,filename) returning id into file_id;
   end if;
   if op='supplement' then
     update public.clinical_reviews set document_id=file_id,decision='review',revision=revision+1
       where application=a.id and kind=upload_kind;
     insert into public.audit_events(actor,entity,operation,record_key)
      values(actor_id,'admissions',op,jsonb_build_object('id',a.id,'file',file_id));
     return jsonb_build_object('id',a.id,'file_id',file_id);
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
