-- Account registration does not open either call. The write_admission deadline and file gates remain in force.
create or replace function public.reserve_candidate(address text, given_name text, family_name text, lang public.cdp_language, network text)
returns text language plpgsql security definer set search_path='' as $$
begin
 address:=lower(trim(address));
 if coalesce(length(address),0) not between 3 and 254
    or coalesce(length(trim(given_name)),0) not between 1 and 100
    or coalesce(length(trim(family_name)),0) not between 1 and 100 then return 'skip'; end if;
 if not cdp_private.allow_attempt('network:'||network,40) or not cdp_private.allow_attempt('email:'||md5(address),5)
 then return 'skip'; end if;
 perform pg_advisory_xact_lock(174307);
 -- Never change a password, Google binding, name or privilege for an existing identity.
 if exists(select from cdp_private.staff_directory where email=address) or
    exists(select from auth.users where lower(email)=address) then return 'skip'; end if;
 insert into cdp_private.candidates as c(email,first_name,last_name,language)
 values(address,trim(given_name),trim(family_name),lang)
 on conflict(email) do update set last_attempt=now(),first_name=excluded.first_name,last_name=excluded.last_name,language=lang
 where c.person is null and c.last_attempt<now()-interval '1 minute';
 if not found then return 'skip'; end if;
 return 'create';
end $$;

-- The server alone sets app_metadata.cdp_signup. Serialize the gap between reservation and
-- Auth creation with staff invitations, including one issued while registering the same address.
create function cdp_private.check_candidate_creation() returns trigger language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(174307);
 if new.email_confirmed_at is not null or exists(select from cdp_private.staff_directory where email=lower(new.email))
   or not exists(select from cdp_private.candidates where email=lower(new.email) and person is null)
 then raise exception 'Invalid candidate registration'; end if;
 return new;
end $$;
revoke all on function cdp_private.check_candidate_creation() from public,anon,authenticated;
create trigger require_candidate_reservation before insert on auth.users
 for each row when (new.raw_app_meta_data @> '{"cdp_signup":true}') execute function cdp_private.check_candidate_creation();

-- Registration sets the password at creation. Only a verified email activates the profile.
-- Retain the old password-change trigger for any invitation already in circulation.
create trigger activate_confirmed_registration after update of email_confirmed_at on auth.users
 for each row when (old.email_confirmed_at is null and new.email_confirmed_at is not null and
  new.raw_app_meta_data @> '{"cdp_signup":true}') execute function cdp_private.activate_candidate();

create function public.resend_registration(address text,network text) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 address:=lower(trim(address));
 if not cdp_private.allow_attempt('network:'||network,40) or not cdp_private.allow_attempt('email:'||md5(address),5)
 then return false; end if;
 update cdp_private.candidates c set last_attempt=now()
 where c.email=address and c.person is null and c.last_attempt<now()-interval '1 minute'
 and exists(select from auth.users u where lower(u.email)=address and u.email_confirmed_at is null
    and u.raw_app_meta_data @> '{"cdp_signup":true}')
 and not exists(select from cdp_private.staff_directory where email=address);
 return found;
end $$;

-- Binding is by the signed Google subject, never a user-editable profile field.
create table cdp_private.google_identities (
 person uuid primary key references auth.users on delete cascade, subject text unique not null
);
revoke all on cdp_private.google_identities from public,anon,authenticated;
insert into cdp_private.google_identities(person,subject)
 select person,google_sub from cdp_private.candidates where google_sub is not null and person is not null;
drop function public.google_candidate(text,text);
create function public.google_account(address text,subject_id text,authoritative boolean) returns uuid
language plpgsql security definer set search_path='' as $$
declare account uuid; registered_subject text;
begin
 if coalesce(length(subject_id),0) not between 1 and 255 then return null; end if;
 select u.id,u.raw_app_meta_data->>'cdp_google_sub' into account,registered_subject from auth.users u
 join public.profiles p on p.id=u.id
 where lower(u.email)=address and u.email_confirmed_at is not null and
 (exists(select from cdp_private.candidates c where c.person=u.id and c.email=address)
 or exists(select from public.staff_roles r where r.person=u.id and r.role='student')
 or exists(select from public.enrolments e where e.person=u.id)
 or exists(select from cdp_private.staff_directory d join public.staff_roles r on r.person=d.person
    where d.person=u.id and d.email=address and r.role=any(d.roles)));
 if account is null or (registered_subject is not null and registered_subject<>subject_id) then return null; end if;
 if exists(select from cdp_private.google_identities g where g.person=account and g.subject=subject_id) then return account; end if;
 -- Non-Gmail, non-Workspace accounts must have enrolled with this Google subject and confirmed on this site.
 if authoritative is not true and registered_subject is distinct from subject_id then return null; end if;
 insert into cdp_private.google_identities(person,subject) values(account,subject_id) on conflict do nothing;
 if not found then return null; end if;
 return account;
end $$;

revoke all on function public.reserve_candidate(text,text,text,public.cdp_language,text),
 public.resend_registration(text,text),public.google_account(text,text,boolean) from public,anon,authenticated;
grant execute on function public.reserve_candidate(text,text,text,public.cdp_language,text),
 public.resend_registration(text,text),public.google_account(text,text,boolean) to service_role;
notify pgrst,'reload schema';
