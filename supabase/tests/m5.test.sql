begin;
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select no_plan();
update admission_calls set enabled=false;
select is(reserve_candidate('one@example.invalid','One','Test','en','net'),'create','Registration allowed before opening');
update admission_calls set enabled=true,version='v3',opens_at=now()-interval '1 day',closes_at=now()+interval '1 day';
select is(reserve_candidate('one@example.invalid','One','Test','en','net'),'skip','Opening a call never creates a duplicate');
select is(reserve_candidate('one@example.invalid','One','Test','en','net'),'skip','Limit repeated email');
insert into auth.users(id,email) values
 ('00000000-0000-4000-8000-000000000101','one@example.invalid'),
 ('00000000-0000-4000-8000-000000000102','two@example.invalid'),
 ('00000000-0000-4000-8000-000000000103','three@example.invalid');
update auth.users set encrypted_password='not-usable' where email='one@example.invalid';
select is((select count(*) from profiles where id='00000000-0000-4000-8000-000000000101'),0::bigint,'Cannot activate without confirmation');
update auth.users set email_confirmed_at=now(),encrypted_password='still-not-usable' where email='one@example.invalid';
select is((select count(*) from profiles where id='00000000-0000-4000-8000-000000000101'),1::bigint,'Confirmed and activated');
select is((select count(*) from staff_roles where person='00000000-0000-4000-8000-000000000101'),0::bigint,'No staff role');
insert into profiles(id,display_name) values ('00000000-0000-4000-8000-000000000102','Peer'),('00000000-0000-4000-8000-000000000103','Staff');
insert into staff_roles(person,role) values('00000000-0000-4000-8000-000000000103','manager');
create function pg_temp.save_form(op text, rev int) returns jsonb language sql as $$
 select write_admission('00000000-0000-4000-8000-000000000101',(select edition from admission_calls where slug='medici'),rev,op,
 '{"motivation":"Test","privacy":true,"truth":true,"clinicalNotice":true,"nationalities":["SV","IT"]}', 'v3','en','{"version":"v3"}','test.pdf')
$$;
select is(pg_temp.save_form('save',0)->>'revision','1','New draft');
select throws_ok($$insert into applications(person,edition) select '00000000-0000-4000-8000-000000000101',edition from admission_calls where slug='infermieri'$$,'23505',null,'Second course cannot have another draft');
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000101';
set local role authenticated;
select is((select count(*) from admission_draft_counts()),0::bigint,'Candidates cannot read counts');
reset role;
select is(pg_temp.save_form('save',0)->>'error','conflict','Prevent stale write');
select is(pg_temp.save_form('submit',1)->>'error','incomplete','CV required');
select is(pg_temp.save_form('upload',1)->>'revision','2','Upload reservation');
select is(pg_temp.save_form('submit',2)->>'error','incomplete','CV must pass checks');
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000103';
set local role authenticated;
select is((select count(*) from applications where person='00000000-0000-4000-8000-000000000101'),0::bigint,'Manager cannot see unsubmitted draft');
select ok(exists(select from admission_draft_counts() d join admission_calls c using(edition) where c.slug='medici' and d.total>=1),'Manager sees draft count');
reset role;
update documents set status='available' where uploader='00000000-0000-4000-8000-000000000101';
update admission_calls set closes_at=now()-interval '5 seconds';
select is(pg_temp.save_form('submit',2)->>'error','closed','Enforce deadline');
update admission_calls set closes_at=now()+interval '1 day';
select is(pg_temp.save_form('submit',2)->>'error','incomplete','EU application needs degree');
insert into documents(application,uploader,admission_kind,original_name,status)
select id,person,k,k||'.pdf','available' from applications cross join unnest(array['degreeCopy']) k where person='00000000-0000-4000-8000-000000000101';
select is(pg_temp.save_form('submit',2)->>'submitted','true','Successful submit');
select is(pg_temp.save_form('submit',2)->>'submitted','true','Retry returns same receipt');
select is(pg_temp.save_form('save',3)->>'error','locked','No edits');
select is(pg_temp.save_form('upload',3)->>'error','locked','No file replacements');
select is((select count(*) from cdp_private.admission_outbox o join admission_history h on h.id=o.event join applications a on a.id=h.application where a.person='00000000-0000-4000-8000-000000000101'),1::bigint,'One notification queued');
set local role authenticated;
select lives_ok($$select record_admission_step(id,3,'integration','Please contact us') from applications where person='00000000-0000-4000-8000-000000000101'$$,'Manager records addendum');
select is((select state from applications where person='00000000-0000-4000-8000-000000000101'),'integration','Manager receives submitted application');
update applications set answers='{}' where person='00000000-0000-4000-8000-000000000101';
select is((select answers->>'truth' from applications where person='00000000-0000-4000-8000-000000000101'),'true','Manager cannot rewrite snapshot');
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000102';
select is((select count(*) from applications),0::bigint,'Peer cannot read');
select is((select count(*) from documents),0::bigint,'Peer cannot download');
select is((select count(*) from admission_history),0::bigint,'Peer cannot read notes');
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000101';
select is((select count(*) from admission_history),2::bigint,'Applicant sees receipt and update');
select throws_ok($$insert into documents(application) select id from applications$$,'42501',null,'Direct upload reservation denied');
select throws_ok($$select pg_temp.save_form('submit',4)$$,'42501',null,'No direct API access to privileged write');
select throws_ok($$select record_admission_step(id,4,'review','') from applications$$,'P0001','Forbidden','No candidate progress changes');
select throws_ok($$select configure_admission(null,null,null,null,false)$$,'P0001','Forbidden','No candidate call changes');
reset role;
select * from finish();
rollback;
