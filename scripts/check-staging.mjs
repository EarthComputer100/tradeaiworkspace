// Read only the deployment environment. Never log values.
const env = process.env;
const issues = [];
function need(ok, key) { if (!ok) issues.push(key); }
function origin(key) {
  try {
    const url = new URL(env[key]);
    return url.protocol === 'https:' && url.hostname.includes('.') &&
      !/^(localhost|127\.|0\.0\.0\.0|(?:www\.)?tradeaiworkspace\.com$)/.test(url.hostname)
      && !/\.(example|invalid|test)$/.test(url.hostname) && !url.username && !url.password &&
      url.pathname === '/' && !url.search && !url.hash;
  } catch { return false; }
}
need(env.NEXT_PUBLIC_STAGE === 'staging','NEXT_PUBLIC_STAGE must be staging');
need(origin('NEXT_PUBLIC_SITE_URL'),'Private HTTPS staging site URL');
need(origin('NEXT_PUBLIC_SUPABASE_URL'),'Separate staging Supabase HTTPS URL');
for (const key of ['NEXT_PUBLIC_SUPABASE_ANON_KEY','SUPABASE_SERVICE_ROLE_KEY']) {
  need(env[key]?.length > 24 && !/sample|placeholder|example/i.test(env[key]),key);
}
need(env.SUPABASE_SERVICE_ROLE_KEY !== env.NEXT_PUBLIC_SUPABASE_ANON_KEY,'Distinct server and client credentials');
for(const key of Object.keys(env).filter(k=>k.startsWith('NEXT_PUBLIC_'))){
  need(!/SECRET|SERVICE_ROLE|PRIVATE_KEY|API_KEY/.test(key) && !/^sb_secret_/.test(env[key]) &&
    (!env.SUPABASE_SERVICE_ROLE_KEY || env[key]!==env.SUPABASE_SERVICE_ROLE_KEY),'Check public variable '+key);
}
need(env.STAGING_ACCESS_PROTECTED==='true','Confirm host access protection');
need(env.STAGING_DATABASE_CONFIRMED==='true','Confirm isolated staging database and migrations');
need(env.ENABLE_LEGACY_STRIPE!=='true'&&!env.STRIPE_SECRET_KEY&&!env.STRIPE_WEBHOOK_SECRET,'Remove Stripe credentials');
need(env.ALLOW_STAGING_ALERTS!=='true'&&!env.RESEND_API_KEY&&!env.TELEGRAM_BOT_TOKEN,'Remove live alert providers');
need(env.NEXT_PUBLIC_PADDLE_ENV==='sandbox','Use Paddle sandbox only');
need(['true','false'].includes(env.NEXT_PUBLIC_CHECKOUT_ENABLED),'Set NEXT_PUBLIC_CHECKOUT_ENABLED explicitly');
if(env.NEXT_PUBLIC_CHECKOUT_ENABLED==='true'){
 const ids=['STARTER','PRO','ENTERPRISE','TOPUP_SMALL','TOPUP_STANDARD','TOPUP_BULK'].map(k=>env['NEXT_PUBLIC_PADDLE_PRICE_'+k]);
 need(ids.every(id=>/^pri_[a-z0-9]+$/.test(id)) && new Set(ids).size===6,'Six distinct sandbox prices');
 need(!!env.PADDLE_WEBHOOK_SECRET,'Sandbox webhook secret');
 need(!!env.PADDLE_API_KEY?.startsWith('pdl_sdbx_'),'Sandbox Paddle API key');
 need(!!env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN?.startsWith('test_'),'Sandbox client token');
} else {
 need(!env.PADDLE_API_KEY&&!env.PADDLE_WEBHOOK_SECRET&&!env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN,'Leave payment keys empty while checkout is off');
}
if (issues.length) {
 console.error('Hosted staging is blocked. Resolve the following settings.');
 issues.forEach(item=>console.error('- '+item));
 process.exitCode=1;
} else console.log('Staging configuration checks passed. Confirm remote access restrictions and service connectivity independently.');
