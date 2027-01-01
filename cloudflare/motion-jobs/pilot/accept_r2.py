"""Scoped R2 acceptance after dashboard-created pilot. No D1 access, no subscription changes."""
import hashlib, json, os, re, subprocess, sys, time, uuid
from pathlib import Path
from urllib.parse import quote
import preflight as cf

def require(ok, message):
    if not ok:
        raise RuntimeError(message)

def report(message):
    print('PASS '+message, flush=True)
    with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as f:
        f.write('- PASS '+message+'\n')

def run():
    # Existing token uniquely identifies account; verify the known production Worker without modifying it.
    if not cf.ACCOUNT:
        result = cf.request('account listing','?per_page=2&page=1',account_list=True)
        accounts = result.get('result') or []
        require(len(accounts)==1 and (result.get('result_info') or {}).get('total_count',len(accounts))==1,'authorized account ambiguous')
        cf.ACCOUNT = accounts[0].get('id','')
        require(re.fullmatch(r'[a-fA-F0-9]{32}', cf.ACCOUNT), 'invalid account')
        print('::add-mask::'+cf.ACCOUNT,flush=True)
        os.environ['CLOUDFLARE_ACCOUNT_ID'] = cf.ACCOUNT
    scripts = cf.request('Worker inventory','/workers/scripts')['result']
    require(any(w.get('id')=='ooglex-pro-api' for w in scripts),'Ooglex account not verified')
    bucket = '/r2/buckets/'+cf.BUCKET
    result = cf.request('pilot bucket',bucket)['result']
    require(result['name']==cf.BUCKET,'bucket mismatch')
    require(cf.request('managed public domain',bucket+'/domains/managed')['result'].get('enabled') is False,'public domain active')
    require(cf.request('custom domains',bucket+'/domains/custom')['result'].get('domains')==[],'custom domains exist')
    report('real independent R2 exists; r2.dev and custom public domains disabled')
    fixture = Path(os.environ['RUNNER_TEMP'])/'motion-v3-synthetic.mp4'
    subprocess.run(['ffmpeg','-v','error','-f','lavfi','-i','color=c=black:s=64x64:r=2:d=1','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',str(fixture)],check=True)
    data=fixture.read_bytes()
    require(16<len(data)<65536 and data[4:8]==b'ftyp','invalid synthetic MP4')
    digest=hashlib.sha256(data).hexdigest()
    object_key='pilot-acceptance/'+str(uuid.uuid4())+'/source.mp4'
    p=bucket+'/objects/'+quote(object_key,safe='/')
    # Only exact randomly generated fixture may be deleted; prove it did not exist first.
    cf.request('fresh fixture key',p,raw=True,expected=404)
    try:
        cf.request('upload synthetic MP4',p,'PUT',data=data,content_type='video/mp4')
        read=cf.request('read synthetic MP4',p,raw=True)
        require(read==data and hashlib.sha256(read).hexdigest()==digest,'R2 hash mismatch')
        report(f'real R2 upload/readback identical: bytes={len(data)} SHA256={digest}')
    finally:
        cf.request('delete only synthetic MP4',p,'DELETE')
        cf.request('read deleted synthetic MP4',p,raw=True,expected=404)
        report('real R2 fixture deleted; GET returned HTTP 404')
    report('real R2 storage acceptance complete')

if __name__=='__main__':
    try: run()
    except Exception as e: sys.exit(str(e) if isinstance(e,RuntimeError) else f'BLOCK {type(e).__name__}')
