-- Pending grants stay private until Auth has verified the address and saved a password.
create table cdp_private.staff_directory (
 email text primary key check(email=lower(trim(email)) and length(email)<=254),
 display_name text not null check(length(trim(display_name)) between 1 and 160),
 language public.cdp_language not null,
 roles public.cdp_role[] not null,
 person uuid unique references auth.users,
 last_attempt timestamptz
);
revoke all on cdp_private.staff_directory from public,anon,authenticated;

create function public.staff_directory() returns table(
 email text, display_name text, language public.cdp_language, roles public.cdp_role[], person uuid
) language sql stable security definer set search_path='' as $$
 select d.email,d.display_name,d.language,d.roles,d.person from cdp_private.staff_directory d
 where cdp_private.staff() order by lower(d.display_name),d.email
$$;

create function public.manage_staff(address text, operation text, wanted public.cdp_role[] default '{}',
 label text default '', locale public.cdp_language default 'it') returns void
 language plpgsql security definer set search_path='' as $$
declare
 d cdp_private.staff_directory%rowtype;
 actor_admin boolean;
 target_id uuid;
begin
 address := lower(trim(address));
 perform pg_advisory_xact_lock(174307);
 if operation is null or wanted is null or operation not in ('invite','resend','roles','revoke') then raise exception 'Invalid operation'; end if;
 if not cdp_private.staff() then raise exception 'Forbidden'; end if;
 actor_admin := cdp_private.has_role('admin');
 select * into d from cdp_private.staff_directory where email=address for update;
 select id into target_id from auth.users where lower(email)=address;
 if target_id=auth.uid() or (not actor_admin and
   ('admin'=any(wanted) or 'admin'=any(d.roles) or exists(select from public.staff_roles where person=target_id and role='admin')))
 then raise exception 'Forbidden'; end if;
 if operation='invite' then
   if d.email is not null or target_id is not null then raise exception 'Already exists'; end if;
 elsif d.email is null then raise exception 'Unknown address';
 elsif operation='resend' then
   if d.person is not null or cardinality(d.roles)=0 or d.last_attempt>now()-interval '1 minute'
   then raise exception 'Unavailable'; end if;
   update cdp_private.staff_directory set last_attempt=now() where email=address;
   return;
 elsif operation='revoke' then wanted:='{}';
 elsif operation<>'roles' or d.person is null then raise exception 'Unavailable';
 end if;
 if operation<>'revoke' and not (wanted in
 (array['teacher']::public.cdp_role[],array['tutor']::public.cdp_role[],array['manager']::public.cdp_role[],
 array['admin']::public.cdp_role[],array['teacher','tutor']::public.cdp_role[])) then raise exception 'Invalid roles'; end if;
 if operation='invite' then
   insert into cdp_private.staff_directory values(address,trim(label),locale,wanted,null,now());
 else
   update cdp_private.staff_directory set roles=wanted where email=address;
   if d.person is not null then
     delete from public.staff_roles where person=d.person and not(role=any(wanted));
     insert into public.staff_roles(person,role) select d.person,unnest(wanted) on conflict do nothing;
   end if;
 end if;
 insert into public.audit_events(actor,entity,operation,record_key)
 values(auth.uid(),'staff_directory',operation,jsonb_build_object('person',target_id,'roles',wanted));
end $$;
create function cdp_private.activate_staff() returns trigger language plpgsql security definer set search_path='' as $$
declare d cdp_private.staff_directory%rowtype;
begin
 if new.email_confirmed_at is null or coalesce(new.encrypted_password,'')='' then return new; end if;
 select * into d from cdp_private.staff_directory where email=lower(new.email) and person is null for update;
 if not found then return new; end if;
 if cardinality(d.roles)=0 then raise exception 'Invitation revoked'; end if;
 insert into public.profiles(id,display_name,language) values(new.id,d.display_name,d.language);
 insert into public.staff_roles(person,role) select new.id,unnest(d.roles);
 update cdp_private.staff_directory set person=new.id where email=d.email;
 return new;
end $$;
create trigger activate_invited_staff after update of encrypted_password on auth.users
 for each row when (old.encrypted_password is distinct from new.encrypted_password)
 execute function cdp_private.activate_staff();
revoke all on function cdp_private.activate_staff() from public,anon,authenticated;
revoke all on function public.manage_staff(text,text,public.cdp_role[],text,public.cdp_language),public.staff_directory() from public,anon;
grant execute on function public.manage_staff(text,text,public.cdp_role[],text,public.cdp_language),public.staff_directory() to authenticated;
