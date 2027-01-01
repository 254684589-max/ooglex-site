"""Deploy unchanged disabled Worker using existing account token; no DNS, routes, or D1 permissions.
D1 binding must be added in authenticated dashboard after deployment; the feature remains disabled.
"""
import json, os, re, shutil, subprocess, sys
from pathlib import Path
import preflight as cf

def require(ok, msg):
    if not ok: raise RuntimeError(msg)

def report(msg):
    print('PASS '+msg, flush=True)
    with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as f: f.write('- PASS '+msg+'\n')

def run():
    if not cf.ACCOUNT:
        result=cf.request('account list','?per_page=2&page=1',account_list=True)
        accounts=result.get('result') or []
        require(len(accounts)==1 and (result.get('result_info') or {}).get('total_count',len(accounts))==1,'ambiguous account')
        cf.ACCOUNT=accounts[0].get('id','')
        require(re.fullmatch(r'[a-fA-F0-9]{32}',cf.ACCOUNT),'invalid account')
        print('::add-mask::'+cf.ACCOUNT,flush=True)
        os.environ['CLOUDFLARE_ACCOUNT_ID']=cf.ACCOUNT
    scripts=cf.request('existing Worker inventory','/workers/scripts')['result']
    require(any(w.get('id')=='ooglex-pro-api' for w in scripts) and not any(w.get('id')==cf.WORKER for w in scripts),'account identity or new Worker name check failed; refuse adoption')
    require(len(scripts)<100,'Worker count limit not verified')
    p='/r2/buckets/'+cf.BUCKET
    require(cf.request('pilot bucket',p)['result']['name']==cf.BUCKET,'bucket not verified')
    require(cf.request('bucket managed domain',p+'/domains/managed')['result'].get('enabled') is False and cf.request('bucket custom domain',p+'/domains/custom')['result'].get('domains')==[],'R2 privacy not verified')
    report('verified account, absent new Worker, private pilot R2')
    here=Path(__file__).resolve().parents[1]
    root=here.parents[1]
    cfg=(root/'account/config.js').read_text()
    url=re.search(r'supabaseUrl:\s*"(https://[a-z0-9-]+\.supabase\.co)"',cfg)
    key=re.search(r'supabasePublishableKey:\s*"(sb_publishable_[A-Za-z0-9_-]+)"',cfg)
    require(url and key,'existing public Supabase config not recognized')
    tmp=Path(os.environ['RUNNER_TEMP'])/'motion-v3-disabled-worker'
    tmp.mkdir(mode=0o700,exist_ok=False)
    shutil.copyfile(here/'worker.mjs',tmp/'worker.mjs')
    (tmp/'wrangler.toml').write_text(f'''name = "{cf.WORKER}"
main = "worker.mjs"
compatibility_date = "2026-12-27"
workers_dev = false
preview_urls = false
[vars]
MOTION_JOBS_ENABLED = "false"
SUPABASE_URL = {json.dumps(url.group(1))}
SUPABASE_PUBLISHABLE_KEY = {json.dumps(key.group(1))}
[[r2_buckets]]
binding = "VIDEOS"
bucket_name = "{cf.BUCKET}"
''')
    os.environ['WRANGLER_SEND_METRICS']='false'
    result=subprocess.run(['npx','--yes','wrangler@4','deploy','--config',str(tmp/'wrangler.toml')],cwd=tmp,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
    if result.returncode:
        # Do not expose raw provider output or identifier from runner. No retries, inspect remote state.
        raise RuntimeError(f'Wrangler returned exit {result.returncode}; inspect remote resource before retry')
    report('independent Worker deployed with unchanged V3 code and no route configuration')
    info=cf.request('Worker settings','/workers/scripts/'+cf.WORKER+'/settings')['result']
    bindings={b['name']:b for b in info['bindings']}
    require(bindings.get('VIDEOS',{}).get('bucket_name')==cf.BUCKET,'R2 binding mismatch')
    require(bindings.get('MOTION_JOBS_ENABLED',{}).get('text')=='false' and 'MOTION_PILOT_ALLOWLIST' not in bindings,'disabled flag/allowlist not verified')
    sub=cf.request('Worker public endpoints','/workers/scripts/'+cf.WORKER+'/subdomain')['result']
    require(sub.get('enabled') is False and sub.get('previews_enabled') is False,'public Worker endpoint or previews active')
    report('real Worker R2 binding, disabled feature, absent whitelist and disabled public/preview URLs verified')
    report('D1 binding intentionally deferred to authenticated dashboard (existing token denied D1 access)')

if __name__=='__main__':
    try: run()
    except Exception as e: sys.exit(str(e) if isinstance(e,RuntimeError) else f'BLOCK {type(e).__name__}')
