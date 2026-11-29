alter table public.documents add column published boolean not null default false,
 add constraint publish_ready_resource check(not published or (module is not null and status='available'));
grant update(published) on public.documents to authenticated;
create policy publish_module_document on public.documents for update to authenticated
 using(module is not null and (cdp_private.staff() or cdp_private.teaches(module)))
 with check(module is not null and (cdp_private.staff() or cdp_private.teaches(module)));
drop policy read_document on public.documents;
create policy read_document on public.documents for select to authenticated using(
 cdp_private.staff() or exists(select from public.applications a where a.id=application and a.person=auth.uid())
 or cdp_private.teaches(module) or (published and exists(select from public.modules m where m.id=module)));
notify pgrst,'reload schema';
