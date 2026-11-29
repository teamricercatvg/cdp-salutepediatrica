create schema cdp_private;
revoke all on schema cdp_private from public, anon, authenticated;
grant usage on schema cdp_private to authenticated;
create type public.cdp_language as enum ('it','en','es');
create type public.cdp_role as enum ('student','teacher','tutor','manager','admin');

create table public.profiles (
 id uuid primary key references auth.users on delete restrict,
 display_name text not null,
 language public.cdp_language not null default 'it'
);
-- Only teacher and tutor can coexist. Exclusion is enforced across concurrent writes.
create extension if not exists btree_gist with schema extensions;
set search_path = public, extensions, pg_catalog;
create table public.staff_roles (
 person uuid references public.profiles, role public.cdp_role not null,
 family text generated always as (case role when 'teacher' then 'education' when 'tutor' then 'education'
 when 'admin' then 'admin' when 'manager' then 'manager' else 'student' end) stored,
 primary key(person,role), exclude using gist (person with =, family with <>)
);
create table public.courses (id uuid primary key default gen_random_uuid(), code text unique not null);
create table public.editions (id uuid primary key default gen_random_uuid(), course uuid not null references public.courses,
 code text not null, unique(course,code));
create table public.modules (id uuid primary key default gen_random_uuid(), edition uuid not null references public.editions,
 code text not null, unique(edition,code), unique(id,edition));
create table public.module_titles (module uuid references public.modules, language public.cdp_language, title text not null,
 primary key(module,language));
create table public.enrolments (id uuid primary key default gen_random_uuid(), person uuid not null references public.profiles,
 edition uuid not null references public.editions, unique(person,edition), unique(id,edition));
create table public.teaching (person uuid, role public.cdp_role generated always as ('teacher'::public.cdp_role) stored,
 module uuid references public.modules, validity tstzrange not null check(not isempty(validity)),
 foreign key(person,role) references public.staff_roles on delete cascade,
 primary key(person,module,validity), exclude using gist(person with =, module with =, validity with &&));
create table public.tutoring (person uuid, role public.cdp_role generated always as ('tutor'::public.cdp_role) stored,
 enrolment uuid references public.enrolments, validity tstzrange not null check(not isempty(validity)), principal boolean not null default true,
 foreign key(person,role) references public.staff_roles on delete cascade,
 primary key(person,enrolment,validity), exclude using gist(enrolment with =, validity with &&) where(principal));
create table public.applications (id uuid primary key default gen_random_uuid(), person uuid not null references public.profiles,
 edition uuid not null references public.editions, unique(person,edition));
create table public.fees (id uuid primary key default gen_random_uuid(), enrolment uuid not null references public.enrolments,
 amount numeric(14,2) not null check(amount>=0), currency text not null check(currency ~ '^[A-Z]{3}$'));
create table public.learning_records (id uuid primary key default gen_random_uuid(), edition uuid not null, module uuid not null,
 enrolment uuid not null, language public.cdp_language not null, feedback text not null, published boolean not null default false,
 foreign key(module,edition) references public.modules(id,edition), foreign key(enrolment,edition) references public.enrolments(id,edition));
create table public.audit_events (id bigint generated always as identity primary key, occurred_at timestamptz not null default now(),
 actor uuid, entity text not null, operation text not null, record_key jsonb not null);

create function cdp_private.has_role(r public.cdp_role) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select from public.staff_roles where person=auth.uid() and role=r) $$;
create function cdp_private.staff() returns boolean language sql stable security definer set search_path='' as
$$ select cdp_private.has_role('manager') or cdp_private.has_role('admin') $$;
create function cdp_private.teaches(m uuid) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select from public.teaching where person=auth.uid() and module=m and validity @> now()) $$;
create function cdp_private.tutors(e uuid) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select from public.tutoring where person=auth.uid() and enrolment=e and validity @> now()) $$;
create function cdp_private.owns_enrolment(e uuid) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select from public.enrolments where id=e and person=auth.uid()) $$;
create function cdp_private.sees_enrolment(e uuid) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select from public.enrolments n where n.id=e and (n.person=auth.uid() or cdp_private.tutors(e)
 or exists(select from public.modules m where m.edition=n.edition and cdp_private.teaches(m.id)))) $$;

create function cdp_private.audit() returns trigger language plpgsql security definer set search_path='' as $$
declare doc jsonb; k jsonb;
begin
 doc := case when TG_OP='DELETE' then to_jsonb(old) else to_jsonb(new) end;
 select jsonb_object_agg(key,value) into k from jsonb_each(doc)
 where key in ('id','person','role','module','enrolment','validity','language');
 insert into public.audit_events(actor,entity,operation,record_key) values(auth.uid(),TG_TABLE_NAME,TG_OP,k);
 return null;
end $$;
do $$
declare t text;
begin
 foreach t in array array['profiles','staff_roles','courses','editions','modules','module_titles','enrolments','teaching',
 'tutoring','applications','fees','learning_records','audit_events'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public, anon, authenticated',t);
 execute format('grant select on public.%I to authenticated',t);
 if t <> 'audit_events' then
 execute format('create trigger record_change after insert or update or delete on public.%I for each row execute function cdp_private.audit()',t);
 end if;
 end loop;
 foreach t in array array['profiles','courses','editions','modules','module_titles','enrolments','teaching','tutoring','applications','fees','learning_records'] loop
 execute format('create policy staff_management on public.%I for all to authenticated using(cdp_private.staff()) with check(cdp_private.staff())',t);
 execute format('grant insert,update,delete on public.%I to authenticated',t);
 end loop;
end $$;
create policy role_read on public.staff_roles for select to authenticated using(person=auth.uid() or cdp_private.staff());
grant insert,delete on public.staff_roles to authenticated;
create policy role_admin on public.staff_roles for all to authenticated using(cdp_private.has_role('admin')) with check(cdp_private.has_role('admin'));
create policy audit_staff on public.audit_events for select to authenticated using(cdp_private.staff());
create policy profile_read on public.profiles for select to authenticated using(id=auth.uid() or exists(select from public.enrolments n where n.person=profiles.id));
create policy own_application on public.applications for select to authenticated using(person=auth.uid());
create policy own_fee on public.fees for select to authenticated using(cdp_private.owns_enrolment(enrolment));
create policy own_teaching on public.teaching for select to authenticated using(person=auth.uid());
create policy own_tutoring on public.tutoring for select to authenticated using(person=auth.uid());
create policy enrolment_read on public.enrolments for select to authenticated using(cdp_private.sees_enrolment(id));
create policy module_read on public.modules for select to authenticated using(cdp_private.teaches(id) or exists(select from public.enrolments n where n.edition=modules.edition and (n.person=auth.uid() or cdp_private.tutors(n.id))));
create policy edition_read on public.editions for select to authenticated using(exists(select from public.modules m where m.edition=editions.id) or exists(select from public.enrolments n where n.edition=editions.id));
create policy course_read on public.courses for select to authenticated using(exists(select from public.editions e where e.course=courses.id));
create policy title_read on public.module_titles for select to authenticated using(exists(select from public.modules m where m.id=module));
create policy learning_read on public.learning_records for select to authenticated using(cdp_private.teaches(module) or cdp_private.tutors(enrolment) or (published and cdp_private.owns_enrolment(enrolment)));
create policy learning_teacher on public.learning_records for all to authenticated using(cdp_private.teaches(module)) with check(cdp_private.teaches(module));
revoke all on all functions in schema cdp_private from public,anon;
grant execute on all functions in schema cdp_private to authenticated;
reset search_path;
create table cdp_private.admin_count (singleton boolean primary key check(singleton), total integer not null);
revoke all on cdp_private.admin_count from public,anon,authenticated;
insert into cdp_private.admin_count values(true,0);
create function cdp_private.guard_admin() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if TG_OP='INSERT' and new.role='admin' then
   update cdp_private.admin_count set total=total+1;
 elsif TG_OP='DELETE' and old.role='admin' then
   update cdp_private.admin_count set total=total-1 where total>1;
   if not found then raise exception 'Last active admin'; end if;
 end if;
 return null;
end $$;
create trigger active_admin after insert or delete on public.staff_roles for each row execute function cdp_private.guard_admin();
revoke all on function cdp_private.guard_admin() from public,anon,authenticated;
-- A staff-managed profile carries no authority. Users can edit only their own locale.
create function public.set_my_language(value public.cdp_language) returns void language sql security definer set search_path='' as
$$ update public.profiles set language=value where id=auth.uid() $$;
revoke all on function public.set_my_language(public.cdp_language) from public,anon;
grant execute on function public.set_my_language(public.cdp_language) to authenticated;
