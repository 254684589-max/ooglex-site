"""Scoped R2 acceptance after dashboard-created pilot. No D1 access, no subscription changes."""
import base64, hashlib, json, os, re, sys, uuid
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
    # Locally generated one-second 64x64 black MP4, embedded to avoid runner dependency.
    data=base64.b64decode('AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAMxbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAA+gAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAlx0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAA+gAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAEAAAABAAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAPoAAAAAAABAAAAAAHUbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAABAAAAAQABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABf21pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAT9zdGJsAAAAv3N0c2QAAAAAAAAAAQAAAK9hdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAEAAQABIAAAASAAAAAAAAAABFUxhdmM2MS4xOS4xMDEgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAANWF2Y0MBZAAK/+EAGGdkAAqs2UQmwEQAAAMABAAAAwAQPEiWWAEABmjr48siwP34+AAAAAAQcGFzcAAAAAEAAAABAAAAFGJ0cnQAAAAAAAAXKAAAAAAAAAAYc3R0cwAAAAAAAAABAAAAAgAAIAAAAAAUc3RzcwAAAAAAAAABAAAAAQAAABxzdHNjAAAAAAAAAAEAAAABAAAAAgAAAAEAAAAcc3RzegAAAAAAAAAAAAAAAgAAAtcAAAAOAAAAFHN0Y28AAAAAAAAAAQAAA2EAAABhdWR0YQAAAFltZXRhAAAAAAAAACFoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAACxpbHN0AAAAJKl0b28AAAAcZGF0YQAAAAEAAAAATGF2ZjYxLjcuMTAzAAAACGZyZWUAAALtbWRhdAAAAq0GBf//qdxF6b3m2Ui3lizYINkj7u94MjY0IC0gY29yZSAxNjQgcjMxMDggMzFlMTlmOSAtIEguMjY0L01QRUctNCBBVkMgY29kZWMgLSBDb3B5bGVmdCAyMDAzLTIwMjMgLSBodHRwOi8vd3d3LnZpZGVvbGFuLm9yZy94MjY0Lmh0bWwgLSBvcHRpb25zOiBjYWJhYz0xIHJlZj0zIGRlYmxvY2s9MTowOjAgYW5hbHlzZT0weDM6MHgxMTMgbWU9aGV4IHN1Ym1lPTcgcHN5PTEgcHN5X3JkPTEuMDA6MC4wMCBtaXhlZF9yZWY9MSBtZV9yYW5nZT0xNiBjaHJvbWFfbWU9MSB0cmVsbGlzPTEgOHg4ZGN0PTEgY3FtPTAgZGVhZHpvbmU9MjEsMTEgZmFzdF9wc2tpcD0xIGNocm9tYV9xcF9vZmZzZXQ9LTIgdGhyZWFkcz0yIGxvb2thaGVhZF90aHJlYWRzPTEgc2xpY2VkX3RocmVhZHM9MCBucj0wIGRlY2ltYXRlPTEgaW50ZXJsYWNlZD0wIGJsdXJheV9jb21wYXQ9MCBjb25zdHJhaW5lZF9pbnRyYT0wIGJmcmFtZXM9MyBiX3B5cmFtaWQ9MiBiX2FkYXB0PTEgYl9iaWFzPTAgZGlyZWN0PTEgd2VpZ2h0Yj0xIG9wZW5fZ29wPTAgd2VpZ2h0cD0yIGtleWludD0yNTAga2V5aW50X21pbj0yIHNjZW5lY3V0PTQwIGludHJhX3JlZnJlc2g9MCByY19sb29rYWhlYWQ9NDAgcmM9Y3JmIG1idHJlZT0xIGNyZj0yMy4wIHFjb21wPTAuNjAgcXBtaW49MCBxcG1heD02OSBxcHN0ZXA9NCBpcF9yYXRpbz0xLjQwIGFxPTE6MS4wMACAAAAAImWIhAAU//73x0/ApurcIsudRT0hIa7A/1JtCiTED8nfSMEAAAAKQZohbEEv/rUr7w==',validate=True)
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
