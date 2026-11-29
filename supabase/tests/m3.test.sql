begin;
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select no_plan();
insert into auth.users(id,email,email_confirmed_at) values
 ('00000000-0000-4000-8000-000000000301','bootstrap@example.invalid',now());
insert into cdp_private.staff_directory(email,display_name,language,roles) values
 ('bootstrap@example.invalid','Bootstrap','it','{manager}');
update auth.users set encrypted_password='fixture' where email='bootstrap@example.invalid';
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000301';
set local role authenticated;
select lives_ok($q$select manage_staff('teacher@example.invalid','invite','{teacher,tutor}','Teacher','es')$q$,'Manager can invite teaching staff');
select throws_ok($q$select manage_staff('bootstrap@example.invalid','roles','{admin}')$q$,'P0001','Forbidden','Manager cannot promote self');
select throws_ok($q$select manage_staff('other@example.invalid','invite','{admin}','Other','it')$q$,'P0001','Forbidden','Manager cannot appoint admin');
select throws_ok($q$select manage_staff('teacher@example.invalid','resend')$q$,'P0001','Unavailable','Immediate resend throttled');
select lives_ok($q$select manage_staff('teacher@example.invalid','revoke')$q$,'Pending invitation revoked');
reset role;
insert into auth.users(id,email,email_confirmed_at) values ('00000000-0000-4000-8000-000000000302','teacher@example.invalid',now());
select throws_ok($q$update auth.users set encrypted_password='fixture' where email='teacher@example.invalid'$q$,'P0001','Invitation revoked','Cancelled invitation cannot activate');
select * from finish();
rollback;
