import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const env={...process.env};
for(const key of ['GEMINI_API_KEY','OPENAI_API_KEY','STRIPE_SECRET_KEY','STRIPE_WEBHOOK_SECRET','RESEND_API_KEY','TELEGRAM_BOT_TOKEN','PADDLE_API_KEY','PADDLE_WEBHOOK_SECRET','ADMIN_EMAIL'])env[key]='';
for(const key of Object.keys(env))if(key.startsWith("NEXT_PUBLIC_PADDLE_")) env[key]='';
Object.assign(env,{
 NEXT_PUBLIC_STAGE:'demo',NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:4109',
 NEXT_PUBLIC_SUPABASE_ANON_KEY:'sample-local-only',SUPABASE_SERVICE_ROLE_KEY:'sample-local-only',
 NEXT_PUBLIC_PADDLE_ENV:'sandbox',NEXT_PUBLIC_CHECKOUT_ENABLED:'false',NEXT_TELEMETRY_DISABLED:'1',
 NEXT_PUBLIC_SITE_URL:'http://127.0.0.1:4076'
});
if(['.env','.env.local','.env.production','.env.production.local'].some(existsSync))throw new Error('Use a clean copy for the local demo to keep external services isolated.');
const next=require.resolve('next/dist/bin/next');
const children=new Set();
function stop(code){for(const child of children)child.kill();process.exit(code)}
function run(command,args) {
 const child=spawn(command,args,{stdio:'inherit',env});
 children.add(child);
 child.once('error',err=>{console.error(err.message);stop(1)});
 child.once('exit',()=>children.delete(child));
 return child;
}
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>stop(0));
const fixture=run(process.platform==='win32'?'python':'python3',['review/browser/demo.py']);
fixture.on('exit',()=>stop(1));
run(process.execPath,[next,'build','--webpack']).on('exit',code=>{
 if(code!==0)stop(1);
 run(process.execPath,[next,'start','-H','127.0.0.1','-p','4076']).on('exit',code=>stop(code??1));
});
