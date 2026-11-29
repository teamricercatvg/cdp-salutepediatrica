begin;
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select no_plan();
insert into auth.users(id) values
 ('00000000-0000-4000-8000-000000000001'),
 ('00000000-0000-4000-8000-000000000002'),
 ('00000000-0000-4000-8000-000000000003'),
 ('00000000-0000-4000-8000-000000000004'),
 ('00000000-0000-4000-8000-000000000005'),
 ('00000000-0000-4000-8000-000000000006'),
 ('00000000-0000-4000-8000-000000000007'),
 ('00000000-0000-4000-8000-000000000008'),
 ('00000000-0000-4000-8000-000000000009');
insert into profiles(id,display_name) values
 ('00000000-0000-4000-8000-000000000001','M2 synthetic 1'),
 ('00000000-0000-4000-8000-000000000002','M2 synthetic 2'),
 ('00000000-0000-4000-8000-000000000003','M2 synthetic 3'),
 ('00000000-0000-4000-8000-000000000004','M2 synthetic 4'),
 ('00000000-0000-4000-8000-000000000005','M2 synthetic 5'),
 ('00000000-0000-4000-8000-000000000006','M2 synthetic 6'),
 ('00000000-0000-4000-8000-000000000007','M2 synthetic 7'),
 ('00000000-0000-4000-8000-000000000008','M2 synthetic 8'),
 ('00000000-0000-4000-8000-000000000009','M2 synthetic 9');
insert into staff_roles(person,role) values
 ('00000000-0000-4000-8000-000000000001','student'),
 ('00000000-0000-4000-8000-000000000002','student'),
 ('00000000-0000-4000-8000-000000000003','teacher'),
 ('00000000-0000-4000-8000-000000000004','teacher'),
 ('00000000-0000-4000-8000-000000000005','tutor'),
 ('00000000-0000-4000-8000-000000000006','tutor'),
 ('00000000-0000-4000-8000-000000000007','teacher'),
 ('00000000-0000-4000-8000-000000000008','manager'),
 ('00000000-0000-4000-8000-000000000009','admin'),
 ('00000000-0000-4000-8000-000000000007','tutor');
insert into courses(id,code) values
 ('00000000-0000-4000-8000-000000000010','M2');
insert into editions(id,course,code) values
 ('00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000010','11'),
 ('00000000-0000-4000-8000-000000000012','00000000-0000-4000-8000-000000000010','12');
insert into modules(id,edition,code) values
 ('00000000-0000-4000-8000-000000000021','00000000-0000-4000-8000-000000000011','21'),
 ('00000000-0000-4000-8000-000000000022','00000000-0000-4000-8000-000000000011','22'),
 ('00000000-0000-4000-8000-000000000023','00000000-0000-4000-8000-000000000012','23');
insert into enrolments(id,edition,person) values
 ('00000000-0000-4000-8000-000000000031','00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000001'),
 ('00000000-0000-4000-8000-000000000032','00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000002'),
 ('00000000-0000-4000-8000-000000000033','00000000-0000-4000-8000-000000000012','00000000-0000-4000-8000-000000000001');
insert into teaching(person,module,validity) values
 ('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000021','(,)'),
 ('00000000-0000-4000-8000-000000000004','00000000-0000-4000-8000-000000000022','(,)'),
 ('00000000-0000-4000-8000-000000000007','00000000-0000-4000-8000-000000000021','(,)');
insert into tutoring(person,enrolment,principal,validity) values
 ('00000000-0000-4000-8000-000000000005','00000000-0000-4000-8000-000000000031',true,'(,)'),
 ('00000000-0000-4000-8000-000000000006','00000000-0000-4000-8000-000000000032',true,'(,)'),
 ('00000000-0000-4000-8000-000000000007','00000000-0000-4000-8000-000000000031',false,'(,)');
insert into applications(id,person,edition) values
 ('00000000-0000-4000-8000-000000000041','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000011'),
 ('00000000-0000-4000-8000-000000000042','00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000011');
insert into fees(enrolment,amount,currency) values
 ('00000000-0000-4000-8000-000000000031',123.45,'EUR'),
 ('00000000-0000-4000-8000-000000000032',123.45,'EUR');
insert into documents(id,application,uploader,status) values
 ('00000000-0000-4000-8000-000000000051','00000000-0000-4000-8000-000000000041','00000000-0000-4000-8000-000000000001','available'),
 ('00000000-0000-4000-8000-000000000052','00000000-0000-4000-8000-000000000042','00000000-0000-4000-8000-000000000002','available');
insert into learning_records(enrolment,module,edition,language,feedback,published) values
 ('00000000-0000-4000-8000-000000000031','00000000-0000-4000-8000-000000000021','00000000-0000-4000-8000-000000000011','it','Sintetico',true),
 ('00000000-0000-4000-8000-000000000031','00000000-0000-4000-8000-000000000022','00000000-0000-4000-8000-000000000011','it','Sintetico',true),
 ('00000000-0000-4000-8000-000000000032','00000000-0000-4000-8000-000000000021','00000000-0000-4000-8000-000000000011','it','Sintetico',true),
 ('00000000-0000-4000-8000-000000000032','00000000-0000-4000-8000-000000000022','00000000-0000-4000-8000-000000000011','it','Sintetico',true),
 ('00000000-0000-4000-8000-000000000033','00000000-0000-4000-8000-000000000023','00000000-0000-4000-8000-000000000012','it','Sintetico',true);
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
set local role authenticated;
select is((select count(*) from documents ),1::bigint,'Student sees own files');
select is((select count(*) from fees ),1::bigint,'Student sees own fees');
select is((select count(*) from learning_records ),3::bigint,'Student sees own editions');
select throws_ok($q$insert into documents(application) values('00000000-0000-4000-8000-000000000042')$q$, '42501', null, 'Student cannot reserve peer file');
select is((with_dummy.n),0::bigint,'Peer update blocked') from (select count(*) n from applications where id='00000000-0000-4000-8000-000000000042') with_dummy;
update applications set edition='00000000-0000-4000-8000-000000000012' where id='00000000-0000-4000-8000-000000000042';
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000002';
set local role authenticated;
select is((select count(*) from applications where edition='00000000-0000-4000-8000-000000000011'),1::bigint,'Peer application intact');
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000003';
set local role authenticated;
select is((select count(*) from fees ),0::bigint,'3 cannot read fees');
select is((select count(*) from documents ),0::bigint,'3 cannot read documents');
select is((select count(*) from applications ),0::bigint,'3 cannot read applications');
select is((select count(*) from learning_records ),2::bigint,'Learning scope 3');
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000004';
set local role authenticated;
select is((select count(*) from fees ),0::bigint,'4 cannot read fees');
select is((select count(*) from documents ),0::bigint,'4 cannot read documents');
select is((select count(*) from applications ),0::bigint,'4 cannot read applications');
select is((select count(*) from learning_records ),2::bigint,'Learning scope 4');
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000005';
set local role authenticated;
select is((select count(*) from fees ),0::bigint,'5 cannot read fees');
select is((select count(*) from documents ),0::bigint,'5 cannot read documents');
select is((select count(*) from applications ),0::bigint,'5 cannot read applications');
select is((select count(*) from learning_records ),2::bigint,'Learning scope 5');
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000006';
set local role authenticated;
select is((select count(*) from fees ),0::bigint,'6 cannot read fees');
select is((select count(*) from documents ),0::bigint,'6 cannot read documents');
select is((select count(*) from applications ),0::bigint,'6 cannot read applications');
select is((select count(*) from learning_records ),2::bigint,'Learning scope 6');
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000007';
set local role authenticated;
select is((select count(*) from fees ),0::bigint,'7 cannot read fees');
select is((select count(*) from documents ),0::bigint,'7 cannot read documents');
select is((select count(*) from applications ),0::bigint,'7 cannot read applications');
select is((select count(*) from learning_records ),3::bigint,'Learning scope 7');
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000007';
set local role authenticated;
update learning_records set feedback='changed' where module='00000000-0000-4000-8000-000000000022';
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000008';
set local role authenticated;
select is((select count(*) from learning_records where feedback='changed'),0::bigint,'Tutor cannot edit other module');
select throws_ok($q$insert into staff_roles(person,role) values('00000000-0000-4000-8000-000000000005','teacher')$q$, '42501', null, 'Manager cannot grant role');
delete from tutoring where person='00000000-0000-4000-8000-000000000007';
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000007';
set local role authenticated;
select is((select count(*) from learning_records ),2::bigint,'Revocation preserves teaching');
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000009';
set local role authenticated;
select throws_ok($q$delete from staff_roles where role='admin'$q$, 'P0001', 'Last active admin', 'Last admin protected');
reset role; set local role anon;
select throws_ok($q$select * from applications$q$, '42501', null, 'Anonymous cannot list applications');
select throws_ok($q$select * from documents$q$, '42501', null, 'Anonymous cannot list documents');
reset role;
-- Exercise Storage policies with the same authenticated claims as PostgREST.
insert into documents (id,application,uploader) values
 ('00000000-0000-4000-8000-000000000061','00000000-0000-4000-8000-000000000041','00000000-0000-4000-8000-000000000001');
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000002';
set local role authenticated;
select throws_ok($q$insert into storage.objects(bucket_id,name) values ('cdp-quarantine','00000000-0000-4000-8000-000000000061')$q$,'42501',null,'Peer cannot upload to reserved path');
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
set local role authenticated;
select lives_ok($q$insert into storage.objects(bucket_id,name) values ('cdp-quarantine','00000000-0000-4000-8000-000000000061')$q$,'Owner can upload once');
select is((select count(*) from storage.objects where bucket_id='cdp-quarantine'),0::bigint,'Quarantined object invisible even to uploader');
select throws_ok($q$insert into storage.objects(bucket_id,name) values ('cdp-documents','00000000-0000-4000-8000-000000000061')$q$,'42501',null,'Cannot bypass scan');
reset role;
select * from finish();
rollback;
