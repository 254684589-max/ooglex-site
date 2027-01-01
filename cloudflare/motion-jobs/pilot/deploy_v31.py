"""Approved V3.1 upgrade of the existing disabled pilot only. Never activate."""
import json, os, re, sys, uuid, hashlib, subprocess, time, shutil, signal
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
import preflight as cf

def require(v, label):
    if not v: raise RuntimeError(label)

def report(message):
    print('PASS '+message, flush=True)
    with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as f: f.write('- PASS '+message+'\n')

def run():
    if not cf.ACCOUNT:
        result=cf.request('account list','?per_page=2&page=1',account_list=True)
        rows=result['result']; require(len(rows)==1 and (result.get('result_info') or {}).get('total_count',len(rows))==1,'account ambiguous')
        cf.ACCOUNT=rows[0]['id']
        require(re.fullmatch(r'[a-fA-F0-9]{32}',cf.ACCOUNT),'invalid account')
        print('::add-mask::'+cf.ACCOUNT,flush=True)
        os.environ['CLOUDFLARE_ACCOUNT_ID']=cf.ACCOUNT
    scripts=cf.request('Worker inventory','/workers/scripts')['result']
    require(any(s.get('id')=='ooglex-pro-api' for s in scripts) and any(s.get('id')==cf.WORKER for s in scripts),'existing Ooglex pilot not verified')
    root='/workers/scripts/'+cf.WORKER
    bucket='/r2/buckets/'+cf.BUCKET
    require(cf.request('R2 managed domain',bucket+'/domains/managed')['result'].get('enabled') is False,'R2 managed domain enabled')
    require(cf.request('R2 custom domains',bucket+'/domains/custom')['result'].get('domains')==[],'R2 custom domain exists')
    def private():
        sub=cf.request('worker private endpoints',root+'/subdomain')['result']
        require(sub.get('enabled') is False and sub.get('previews_enabled') is False,'unexpected public worker endpoint')
    private()
    settings=cf.request('existing Worker settings',root+'/settings')['result']
    before={b['name']:b for b in settings['bindings']}
    expected={'DB','VIDEOS','SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','MOTION_JOBS_ENABLED'}
    require(set(before)==expected,'unexpected existing bindings; stop, do not overwrite')
    require(before['MOTION_JOBS_ENABLED'].get('text')=='false','pilot not confirmed disabled')
    require(before['DB'].get('type')=='d1' and bool(before['DB'].get('id')),'D1 binding not verified')
    require(before['VIDEOS'].get('type')=='r2_bucket' and before['VIDEOS'].get('bucket_name')==cf.BUCKET,'R2 binding mismatch')
    require(before['SUPABASE_URL'].get('text')=='https://nwthqkpkvbtilafqpjlf.supabase.co' and before['SUPABASE_PUBLISHABLE_KEY'].get('text','').startswith('sb_publishable_'),'Supabase public config mismatch')
    require(not settings.get('tail_consumers') and not settings.get('logpush'),'unexpected log configuration')
    report('verified existing disabled Worker, D1/R2 bindings, private domains and exact public Auth configuration')
    here=Path(__file__).resolve().parents[1]
    code=(here/'worker.mjs').read_bytes()
    require(hashlib.sha256(code).hexdigest()==os.environ['EXPECTED_WORKER_SHA256'],'approved Worker source digest mismatch')
    metadata={'main_module':'worker.mjs','compatibility_date':settings.get('compatibility_date') or '2026-12-27',
              'compatibility_flags':settings.get('compatibility_flags') or [],
              'bindings':[{'type':'inherit','name':k,'version_id':'latest'} for k in ('DB','VIDEOS','SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY')]+[
               {'type':'plain_text','name':'MOTION_JOBS_ENABLED','text':'false'},
               {'type':'plain_text','name':'MOTION_PILOT_WINDOW_START_MS','text':''},
               {'type':'plain_text','name':'MOTION_PILOT_WINDOW_END_MS','text':''}],
               'annotations':{'workers/message':'V3.1 approved disabled pilot upgrade'}}
    boundary='motion-'+uuid.uuid4().hex
    header=lambda name,extra='':f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"{extra}\r\n'.encode()
    body=header('metadata')+b'Content-Type: application/json\r\n\r\n'+json.dumps(metadata).encode()+b'\r\n'+header('worker.mjs','; filename="worker.mjs"')+b'Content-Type: application/javascript+module\r\n\r\n'+code+b'\r\n'+f'--{boundary}--\r\n'.encode()
    cf.request('deploy exact approved V3.1 disabled code',root,'PUT',data=body,content_type='multipart/form-data; boundary='+boundary)
    private()
    after=cf.request('updated Worker settings',root+'/settings')['result']
    bindings={b['name']:b for b in after['bindings']}
    require(set(bindings)==expected|{'MOTION_PILOT_WINDOW_START_MS','MOTION_PILOT_WINDOW_END_MS'},'post-deploy binding set mismatch')
    for key in ('DB','VIDEOS','SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY'):
        require(bindings[key]==before[key],'existing binding changed: '+key)
    require(bindings['MOTION_JOBS_ENABLED'].get('text')=='false' and not bindings['MOTION_PILOT_WINDOW_START_MS'].get('text') and not bindings['MOTION_PILOT_WINDOW_END_MS'].get('text'),'post-deploy disabled configuration mismatch')
    report('approved V3.1 code deployed, original D1/R2 bindings preserved, blank windows, absent whitelist, private endpoints')
    # Test only closed access using a local remote service binding. Never create a public route.
    temp=Path(os.environ['RUNNER_TEMP'])/'v31-closed-bridge'
    temp.mkdir(mode=0o700,exist_ok=False)
    shutil.copyfile(here/'v31/service-bridge.mjs',temp/'service-bridge.mjs')
    shutil.copyfile(here/'v31/wrangler.e2e.example.toml',temp/'wrangler.toml')
    env=dict(os.environ,WRANGLER_SEND_METRICS='false')
    with open(temp/'wrangler-local.log','w') as log:
        p=subprocess.Popen(['npx','--yes','wrangler@4','dev','--config','wrangler.toml','--ip','127.0.0.1','--port','8787'],cwd=temp,env=env,stdout=log,stderr=subprocess.STDOUT,start_new_session=True)
        try:
            deadline=time.monotonic()+100
            def request(token):
                h={'Origin':'https://www.ooglex.com'}
                if token: h['Authorization']='Bearer '+token
                try:
                    with urlopen(Request('http://127.0.0.1:8787/v1/jobs',headers=h),timeout=4) as r: return r.status,r.read()
                except HTTPError as e: return e.code,e.read()
            while time.monotonic()<deadline and p.poll() is None:
                try:
                    result=request(None)
                    if result[0]==401 and json.loads(result[1]).get('error')=='login_required': break
                except (URLError,ValueError,OSError): pass
                time.sleep(2)
            else: raise RuntimeError('private remote service binding did not become ready; Worker remains disabled')
            status,raw=request('v31-disabled-noncredential')
            require(status==503 and json.loads(raw).get('error')=='pilot_disabled','closed Worker response mismatch')
            report('real private Worker service binding reachable; requests without login and with non-credential denied')
        finally:
            if p.poll() is None:
                os.killpg(p.pid,signal.SIGTERM)
                try: p.wait(12)
                except subprocess.TimeoutExpired:
                    os.killpg(p.pid,signal.SIGKILL);p.wait()
    private()
    report('post-test public and preview endpoints remain disabled')

if __name__=='__main__':
    try: run()
    except Exception as e: sys.exit(str(e) if isinstance(e,RuntimeError) else 'BLOCK '+type(e).__name__)
