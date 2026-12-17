-- Only new Google candidate activations. Existing users and logins do not enqueue mail.
create table cdp_private.google_welcome (
 event bigint generated always as identity primary key,
 person uuid not null unique references auth.users(id) on delete cascade,
 due timestamptz not null default now(),
 attempts integer not null default 0,
 sent timestamptz
);
revoke all on cdp_private.google_welcome from public,anon,authenticated;
create index google_welcome_pending on cdp_private.google_welcome(due) where sent is null;

create function cdp_private.queue_google_welcome() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 insert into cdp_private.google_welcome(person)
 select u.id from auth.users u where u.id=new.person and u.email_confirmed_at is not null
 and lower(u.email)=new.email and u.raw_app_meta_data @> '{"cdp_signup":true}'
 and length(u.raw_app_meta_data->>'cdp_google_sub')>0
 on conflict(person) do nothing;
 return new;
end $$;
revoke all on function cdp_private.queue_google_welcome() from public,anon,authenticated;
create trigger welcome_google_candidate after update of person on cdp_private.candidates
 for each row when (old.person is null and new.person is not null)
 execute function cdp_private.queue_google_welcome();

-- The service must verify the signed credential before requesting a pending identity.
create function public.pending_google_candidate(address text, subject_id text) returns uuid
language sql stable security definer set search_path='' as $$
 select u.id from auth.users u
 join cdp_private.candidates c on c.email=lower(u.email) and c.person is null
 where c.email=address and u.email_confirmed_at is null
 and u.raw_app_meta_data @> '{"cdp_signup":true}'
 and u.raw_app_meta_data->>'cdp_google_sub'=subject_id
 and length(subject_id) between 1 and 255
 and not exists(select from cdp_private.staff_directory d where d.email=c.email)
 and not exists(select from cdp_private.google_identities g where g.subject=subject_id)
$$;
revoke all on function public.pending_google_candidate(text,text) from public,anon,authenticated;
grant execute on function public.pending_google_candidate(text,text) to service_role;
notify pgrst,'reload schema';
