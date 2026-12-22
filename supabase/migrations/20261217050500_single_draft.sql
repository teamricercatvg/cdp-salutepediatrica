-- Stop on existing duplicates. Never silently discard an applicant's work.
create unique index applications_one_draft_per_person
 on public.applications(person) where state='draft';

-- Preserve submitted_management RLS and expose aggregate counts only.
create function public.admission_draft_counts()
returns table(edition uuid, total bigint)
language sql stable security definer set search_path='' as $$
 select a.edition, count(*) from public.applications a
 where a.state='draft' and cdp_private.staff()
 group by a.edition
$$;
revoke all on function public.admission_draft_counts() from public, anon;
grant execute on function public.admission_draft_counts() to authenticated;
