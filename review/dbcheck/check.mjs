import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const db=new PGlite();
const a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222';
await db.exec(`create schema auth;
create role authenticated; create role anon; create role service_role bypassrls;
create table auth.users(id uuid primary key,raw_user_meta_data jsonb,email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql as $$ select current_setting('app.uid')::uuid $$;
set app.uid='${a}';`);
await db.exec(readFileSync('supabase/migrations/20261215_billing.sql','utf8'));
async function first(q,...v){return (await db.query(q,v)).rows[0]?.result}
const summary=()=>first("select public.billing_summary() result");
await db.exec(`insert into auth.users values('${a}','{}',now());`);
const code=(await summary()).code;
await db.exec(`insert into auth.users values('${b}','{"invite_code":"${code}"}',null);`);
assert.equal((await summary()).confirmed,0);
await db.exec(`update auth.users set email_confirmed_at=now() where id='${b}';`);
assert.equal((await summary()).confirmed,1);
const reserve=()=>first("select public.reserve_checkout($1,'subscription','pri_starter') result",b);
const pending=await reserve();
assert.equal(await reserve(),null);
await db.query("update billing_checkouts set transaction_id='txn_1' where id=$1",[pending.id]);
assert.equal((await reserve()).transaction_id,'txn_1');
let i=0;
const send=(patch={})=>first("select public.apply_paddle_event($1) result",JSON.stringify({
 event_id:'evt_'+(++i),kind:'payment',transaction_id:'txn_1',customer_id:'ctm_1',subscription_id:'sub_1',
 price_id:'pri_starter',credits:120,tier:'starter_9',occurred_at:'2026-01-01T00:00:00Z',...patch,
}));
const wallet=()=>first('select row_to_json(w) result from credit_wallets w where user_id=$1',b);
await send({kind:'state',status:'active'});
assert.equal((await wallet()).subscription_tier,'free');
await send();assert.equal((await wallet()).subscription_tier,'starter_9');
assert.equal((await summary()).converted,1);
assert.equal(await reserve(),null);
assert.equal(await first("select spend_wallet($1,5,array['starter_9'],'ai_strategy_parse') result",b),130);
assert.equal(await first("select count(*)::int result from billing_usage"),1);
await send();assert.equal((await wallet()).monthly_credits,115);
assert.equal(await first("select spend_wallet($1,999,array['starter_9'],'ai_strategy_parse') result",b),null);
await send({transaction_id:'txn_2',occurred_at:'2026-02-01T00:00:00Z'});
assert.equal((await wallet()).monthly_credits,120);
assert.equal((await summary()).converted,1);
const pack=await first("select reserve_checkout($1,'topup','pri_small') result",b);
await db.query("update billing_checkouts set transaction_id='txn_3' where id=$1",[pack.id]);
const topup={transaction_id:'txn_3',price_id:'pri_small',credits:60,tier:null,subscription_id:null};
await send(topup);await send(topup);
assert.equal((await wallet()).topup_credits,75);
await send({...topup,kind:'reverse'});await send({...topup,kind:'reverse'});
assert.equal((await wallet()).topup_credits,15);
await send({transaction_id:null,kind:'state',status:'canceled',occurred_at:'2026-03-01T00:00:00Z'});
await send({transaction_id:null,kind:'state',status:'active',occurred_at:'2026-02-02T00:00:00Z'});
assert.equal((await wallet()).subscription_tier,'free');
assert.equal((await wallet()).monthly_credits,0);
assert.equal((await wallet()).topup_credits,15);
await send({kind:'reverse'});await send({transaction_id:'txn_2',kind:'reverse'});
assert.equal((await summary()).converted,0);
await db.exec("set role authenticated");
await assert.rejects(send());
assert.equal(await first('select count(*)::int result from credit_wallets'),1);
await assert.rejects(db.exec('update credit_wallets set topup_credits=9999'));
console.log("PostgreSQL migration, referrals, payments, duplicate handling, renewal, spend, cancellation, reversals and permissions passed");
await db.exec('reset role; grant usage on schema auth to authenticated');
for (const name of ['20261211_demo_trial_gate','20261216_workspace_launch','20261217_optional_integrations']) {
 await db.exec(readFileSync('supabase/migrations/'+name+'.sql','utf8'));
}
await db.exec(`set role authenticated; set app.uid='${a}';`);
const issue = key=> first('select public.reserve_builder_download($1) result',key);
assert.equal(await issue(a),true);
assert.equal(await issue(a),true);
assert.equal(await issue(b),false);
await db.exec(`insert into strategies(user_id,robot_name,graph_json) values('${a}','Draft','{}');
 insert into workspace_guardrails(user_id) values('${a}');
 insert into support_tickets(user_id,status,user_issue) values('${a}','ai_attempted','sample') returning id;
 update support_tickets set status='escalated_backoffice' where user_id='${a}' returning id,status;
 set app.uid='${b}';`);
for(const table of ['strategies','workspace_guardrails','support_tickets']){
 assert.equal(await first('select count(id)::int result from '+table),0);
}
assert.equal(await issue(b),true);
await db.exec(`reset role; update credit_wallets set subscription_tier='starter_9' where user_id='${b}';set role authenticated;`);
for(let i=0;i<9;i++) assert.equal(await issue(crypto.randomUUID()),true);
assert.equal(await issue(crypto.randomUUID()),false);
await db.exec(`reset role; update builder_downloads set issued_at=now()-interval '2 months'; set role authenticated;`);
assert.equal(await issue(crypto.randomUUID()),true);
console.log("Workspace migration, two-account isolation, support updates, download retries, monthly limits and reset passed");
await db.close();
