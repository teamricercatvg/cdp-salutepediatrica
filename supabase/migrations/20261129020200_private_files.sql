insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
select bucket,bucket,false,20971520,array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document']
from unnest(array['cdp-quarantine','cdp-documents']) as bucket;

create table public.documents (
 id uuid primary key default gen_random_uuid(), application uuid references public.applications,
 module uuid references public.modules, created_at timestamptz not null default now(), uploader uuid not null default auth.uid() references public.profiles,
 status text not null default 'pending' check(status in ('pending','available','rejected')),
 check(num_nonnulls(application,module)=1)
);
create index documents_pending on public.documents(created_at) where status='pending';
alter table public.documents enable row level security;
revoke all on public.documents from public, anon, authenticated;
grant select,insert(application,module) on public.documents to authenticated;
grant select,update(status) on public.documents to service_role;
create policy reserve_document on public.documents for insert to authenticated with check(
 uploader=auth.uid() and (cdp_private.staff() or cdp_private.teaches(module)
 or exists(select from public.applications a where a.id=application and a.person=auth.uid())));
create policy read_document on public.documents for select to authenticated using(
 cdp_private.staff() or exists(select from public.applications a where a.id=application and a.person=auth.uid())
 or cdp_private.teaches(module) or (status='available' and exists(select from public.modules m where m.id=module)));
create policy upload_reserved on storage.objects for insert to authenticated with check(
 bucket_id='cdp-quarantine' and exists(select from public.documents d where d.id::text=name
 and d.uploader=auth.uid() and d.status='pending' and d.created_at>now()-interval '1 hour'));
create trigger record_change after insert or update or delete on public.documents for each row execute function cdp_private.audit();
create index enrolments_edition on public.enrolments(edition);
create index records_enrolment on public.learning_records(enrolment);
create index records_module on public.learning_records(module);
create index applications_person on public.applications(person);
notify pgrst,'reload schema';
