begin;
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select no_plan();
update admission_calls set enabled=false;
select is(reserve_candidate('SignUp@example.invalid','New','Candidate','es','reg-test'),'create','Account allowed independently of the call');
select throws_ok($$insert into auth.users(id,email,encrypted_password,raw_app_meta_data)
 values('00000000-0000-4000-8000-000000000801','other@example.invalid','fixture','{"cdp_signup":true}')$$,
 'P0001','Invalid candidate registration','No account without a matching reservation');
insert into auth.users(id,email,encrypted_password,raw_app_meta_data)
 values('00000000-0000-4000-8000-000000000801','signup@example.invalid','fixture','{"cdp_signup":true,"cdp_google_sub":"signup-google"}');
select is(google_account('signup@example.invalid','signup-google',false),null::uuid,'External address needs email confirmation');
select is(pending_google_candidate('signup@example.invalid','signup-google'),'00000000-0000-4000-8000-000000000801'::uuid,'Recover matching pending Google registration');
select is(pending_google_candidate('signup@example.invalid','wrong'),null::uuid,'Reject different subject');
select is((select count(*) from profiles where id='00000000-0000-4000-8000-000000000801'),0::bigint,'No pending profile');
select is(resend_registration('signup@example.invalid','reg-test'),false,'Immediate resend denied');
update cdp_private.candidates set last_attempt=now()-interval '65 seconds' where email='signup@example.invalid';
select is(resend_registration('signup@example.invalid','reg-test'),true,'Unconfirmed address can request a new email');
select is(reserve_candidate('signup@example.invalid','New','Attacker','en','reg-test'),'skip','Pending identity cannot be overwritten');
update auth.users set email_confirmed_at=now() where id='00000000-0000-4000-8000-000000000801';
select is((select display_name from profiles where id='00000000-0000-4000-8000-000000000801'),'New Candidate','Confirmed identity keeps name');
select is(resend_registration('signup@example.invalid','reg-test'),false,'Never resend activation to verified address');
select is((select count(*) from staff_roles where person='00000000-0000-4000-8000-000000000801'),0::bigint,'No public staff role');
select is(google_account('signup@example.invalid','wrong-google',true),null::uuid,'Cannot replace Google subject before first login');
select is(google_account('signup@example.invalid','signup-google',false),'00000000-0000-4000-8000-000000000801'::uuid,'Email-confirmed subject signs in');
select is(pending_google_candidate('signup@example.invalid','signup-google'),null::uuid,'Activated Google registration no longer pending');
select is((select count(*) from cdp_private.google_welcome where person='00000000-0000-4000-8000-000000000801'),1::bigint,'One welcome after activation and login');
select is(write_admission('00000000-0000-4000-8000-000000000801',(select edition from admission_calls where slug='medici'),0,'save','{}',null,'en')->>'error','closed','Registration never opens a call');

insert into cdp_private.staff_directory(email,display_name,language,roles) values
 ('managed@example.invalid','Manager','it','{manager}'),('invited@example.invalid','Invited','en','{admin}');
select is(reserve_candidate('invited@example.invalid','Staff','Test','en','reg-test'),'skip','Public registration cannot claim a staff invitation');
insert into auth.users(id,email,email_confirmed_at)
 values('00000000-0000-4000-8000-000000000802','managed@example.invalid',now());
update auth.users set encrypted_password='fixture' where email='managed@example.invalid';
select is(google_account('managed@example.invalid','staff-google',false),null::uuid,'External email alone cannot claim staff');
select is(google_account('managed@example.invalid','signup-google',true),null::uuid,'One subject cannot bind two accounts');
select is(google_account('managed@example.invalid','staff-google',true),'00000000-0000-4000-8000-000000000802'::uuid,'Verified manager signs in to existing account');
select is(google_account('managed@example.invalid','different-google',true),null::uuid,'Another subject cannot reuse staff email');
delete from staff_roles where person='00000000-0000-4000-8000-000000000802';
select is(google_account('managed@example.invalid','staff-google',true),null::uuid,'Revoked manager cannot sign in via old Google binding');

set local role authenticated;
select throws_ok($$select pending_google_candidate('signup@example.invalid','signup-google')$$,'42501',null,'No public lookup');
select throws_ok($$select google_account('managed@example.invalid','staff-google',true)$$,'42501',null,'Users cannot assert Google identity');
select throws_ok($$select reserve_candidate('a@example.invalid','A','A','en','net')$$,'42501',null,'No direct reservation');
select throws_ok($$select resend_registration('a@example.invalid','net')$$,'42501',null,'No direct resend');
reset role;
select * from finish();
rollback;
