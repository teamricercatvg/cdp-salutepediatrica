begin;
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select no_plan();
update admission_calls set enabled=true,version='v3',opens_at=now()-interval '1 day',closes_at=now()+interval '1 day';
insert into auth.users(id,email,email_confirmed_at) values
 ('00000000-0000-4000-8000-000000000201','files@example.invalid',now()),
 ('00000000-0000-4000-8000-000000000202','other@example.invalid',now()),
 ('00000000-0000-4000-8000-000000000203','review@example.invalid',now());
insert into profiles(id,display_name) values ('00000000-0000-4000-8000-000000000201','Candidate'),
 ('00000000-0000-4000-8000-000000000202','Peer'),('00000000-0000-4000-8000-000000000203','Staff');
insert into staff_roles(person,role) values('00000000-0000-4000-8000-000000000203','manager'),
 ('00000000-0000-4000-8000-000000000201','student');
create function pg_temp.upload_form(op text, kind text default null, change jsonb default '{}') returns jsonb language sql as $$
 select write_admission('00000000-0000-4000-8000-000000000201',c.edition,coalesce(a.revision,0),op,
 '{"privacy":true,"truth":true,"nationalities":["SV"],"residence":"IT","practiceCountry":"SV","professionalDegreeCountry":"GT"}'::jsonb || change,
 'v3','es','{"version":"v3"}',kind||'.pdf',kind) from admission_calls c left join applications a
 on a.edition=c.edition and a.person='00000000-0000-4000-8000-000000000201' where c.slug='infermieri'
$$;
select is(pg_temp.upload_form('upload','unknown')->>'error','file','Reject unknown type');
select is(pg_temp.upload_form('upload','passport','{"nationalities":["DE","SV"]}')->>'error','file','EU dual citizenship needs only a CV');
select is(pg_temp.upload_form('upload','recognition','{"professionalDegreeCountry":"SV"}')->>'error','file','Local degree needs no recognition');
select is(pg_temp.upload_form('save')->>'revision','1','Allow incomplete drafts');
select isnt(pg_temp.upload_form('upload','cv')->>'file_id',null::text,'Upload CV');
update documents set status='available' where uploader='00000000-0000-4000-8000-000000000201';
select is(pg_temp.upload_form('submit')->>'error','incomplete','CV only insufficient with non-EU citizenship even in Italy');
select isnt(pg_temp.upload_form('upload',k)->>'file_id',null::text,'Upload '||k)
 from unnest(array['degreeCopy','registration','identity','passport','employment','motivationLetter','endorsement','commitment']) k;
update documents set status='available' where uploader='00000000-0000-4000-8000-000000000201';
select is(pg_temp.upload_form('submit')->>'error','incomplete','Recognition still missing');
select isnt(pg_temp.upload_form('upload','recognition')->>'file_id',null::text,'Attach proof of recognition');
select is(pg_temp.upload_form('submit')->>'error','incomplete','Pending recognition blocks submission');
update documents set status='available' where uploader='00000000-0000-4000-8000-000000000201';
do $$
declare k text;
begin
 foreach k in array array['degreeCopy','registration','identity','passport','employment','cv','motivationLetter','endorsement','commitment','recognition'] loop
  update documents set status='rejected' where uploader='00000000-0000-4000-8000-000000000201' and admission_kind=k;
  if pg_temp.upload_form('submit')->>'error' is distinct from 'incomplete' then raise exception 'Rejected file accepted: %',k; end if;
  update documents set status='available' where uploader='00000000-0000-4000-8000-000000000201' and admission_kind=k;
 end loop;
end$$;
select isnt(pg_temp.upload_form('upload','commitment')->>'file_id',null::text,'Replace commitment');
select is(pg_temp.upload_form('submit')->>'error','incomplete','Old validated letter never substitutes pending replacement');
update documents set status='available' where uploader='00000000-0000-4000-8000-000000000201';
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000203';
set local role authenticated;
select is((select count(*) from documents where uploader='00000000-0000-4000-8000-000000000201'),0::bigint,'Manager cannot read draft documents');
reset role;
select is(pg_temp.upload_form('submit')->>'submitted','true','All nine plus recognition');
select is(pg_temp.upload_form('upload','passport')->>'error','locked','Submitted files frozen');
set local role authenticated;
select is((select count(*) from documents where uploader='00000000-0000-4000-8000-000000000201'),10::bigint,'Manager sees current set only');
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000202';
select is((select count(*) from documents where uploader='00000000-0000-4000-8000-000000000201'),0::bigint,'Peer cannot access attachments');
reset role;
select * from finish();
rollback;
