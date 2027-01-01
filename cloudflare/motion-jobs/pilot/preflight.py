"""Read-only checks; never log credentials, existing resource names, or billing figures."""
import json
import os
import re
import sys
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

WORKER = 'ooglex-motion-jobs-pilot'
BUCKET = 'ooglex-motion-jobs-pilot-video'
DATABASE = 'ooglex-motion-jobs-pilot-db'
ACCOUNT = os.environ.get('CLOUDFLARE_ACCOUNT_ID', '')
TOKEN = os.environ.get('CLOUDFLARE_API_TOKEN', '')


def request(label, path, method='GET', data=None, content_type='application/json', raw=False, expected=200, account_list=False):
    if not TOKEN or (not account_list and not re.fullmatch(r'[a-fA-F0-9]{32}', ACCOUNT)):
        raise RuntimeError('Existing account credentials unavailable')
    url = 'https://api.cloudflare.com/client/v4/accounts' + (path if account_list else '/' + ACCOUNT + path)
    payload = json.dumps(data).encode() if isinstance(data, (dict, list)) else data
    req = Request(url, data=payload, method=method, headers={'Authorization': 'Bearer ' + TOKEN, 'Content-Type': content_type})
    try:
        with urlopen(req, timeout=45) as response:
            status, body = response.status, response.read()
    except HTTPError as exc:
        status, body = exc.code, exc.read()
    except URLError:
        raise RuntimeError(f'{label}: connection failed') from None
    if status != expected:
        try:
            codes = [v.get('code') for v in json.loads(body).get('errors', []) if isinstance(v.get('code'), int)]
        except (ValueError, AttributeError):
            codes = []
        raise RuntimeError(f'{label}: HTTP {status}; API codes {codes}')
    if raw:
        return body
    try:
        output = json.loads(body)
    except ValueError:
        raise RuntimeError(f'{label}: non-JSON response') from None
    if output.get('success') is not True:
        raise RuntimeError(f'{label}: Cloudflare did not confirm success')
    return output


def account_checks():
    global ACCOUNT
    if not ACCOUNT:
        listing = request('authorized accounts', '?per_page=2&page=1', account_list=True)
        accounts = listing.get('result') or []
        total = (listing.get('result_info') or {}).get('total_count', len(accounts))
        if len(accounts) != 1 or total != 1:
            raise RuntimeError('account selection ambiguous; supply authorized Account ID')
        ACCOUNT = accounts[0].get('id', '')
        if not re.fullmatch(r'[a-fA-F0-9]{32}', ACCOUNT):
            raise RuntimeError('account identifier invalid')
        print('::add-mask::' + ACCOUNT, flush=True)
        os.environ['CLOUDFLARE_ACCOUNT_ID'] = ACCOUNT
        print('PASS unique authorized Cloudflare account identified', flush=True)
    errors = []
    checks = {}
    def check(label, fn):
        try:
            checks[label] = fn()
            print(f'PASS {label}', flush=True)
        except Exception as exc:
            # Only known static labels, sanitized API codes/status and static guard messages.
            print(f'BLOCK {label}: {exc if isinstance(exc, RuntimeError) else type(exc).__name__}', flush=True)
            errors.append(label)
    def subscriptions():
        result = request('subscriptions', '/subscriptions')['result']
        if not isinstance(result, list):
            raise RuntimeError('subscription format unrecognized')
        plans = [str(v.get('rate_plan', {}).get('id', '')) + ' ' + str(v.get('rate_plan', {}).get('public_name', '')) for v in result]
        # Existing R2 list access is checked independently. Only distinguish the account's Workers tier, without printing account details.
        workers = [p.lower() for p in plans if 'worker' in p.lower()]
        if workers and not any('paid' in p or 'bundled' in p or 'unbound' in p or 'free' in p for p in workers):
            raise RuntimeError('Workers subscription tier unrecognized')
        paid = any('paid' in p or 'bundled' in p or 'unbound' in p for p in workers)
        print('Workers tier: ' + ('existing paid' if paid else 'free/default'), flush=True)
        return paid
    def buckets():
        result = request('R2 list', '/r2/buckets?per_page=1000')
        items = result['result']['buckets']
        if any(x['name'] == BUCKET for x in items):
            raise RuntimeError('pilot bucket already exists; refusing to adopt')
        info = result.get('result_info') or {}
        if info.get('cursor') or info.get('is_truncated') or len(items) >= 1000:
            raise RuntimeError('R2 list not proven complete')
        return len(items)
    def d1():
        result = request('D1 list', '/d1/database?per_page=100&page=1')
        items = result['result']
        if any(x['name'] == DATABASE for x in items):
            raise RuntimeError('pilot database already exists; refusing to adopt')
        total = (result.get('result_info') or {}).get('total_count', len(items))
        if len(items) != total or total >= 100 or total >= 10:
            raise RuntimeError('conservative D1 free database-count limit not verified')
        size = sum(x.get('file_size', 0) for x in items)
        if size >= 4_900_000_000:
            raise RuntimeError('D1 storage is too close to free allowance')
        return total
    def workers():
        result = request('Worker list', '/workers/scripts')['result']
        if not isinstance(result, list):
            raise RuntimeError('Worker list format unrecognized')
        if not any(x.get('id') == 'ooglex-pro-api' for x in result):
            raise RuntimeError('existing Ooglex production Worker not found; wrong or restricted account')
        if any(x.get('id') == WORKER for x in result):
            raise RuntimeError('pilot worker already exists; refusing to adopt')
        if len(result) >= 100:
            raise RuntimeError('conservative Worker count limit not verified')
        return len(result)
    def r2_metrics():
        result = request('R2 metrics', '/r2/metrics')['result']
        standard = result.get('standard') or {}
        if not standard:
            raise RuntimeError('R2 Standard storage usage unavailable')
        size = sum((v.get('payloadSize', 0) + v.get('metadataSize', 0)) for v in standard.values())
        if size >= 9_900_000_000:
            raise RuntimeError('R2 storage is too close to free allowance')
        return True
    check('account subscriptions (read only)', subscriptions)
    check('R2 inventory and name collision', buckets)
    check('D1 inventory, name collision and storage headroom', d1)
    check('Workers inventory and name collision', workers)
    check('R2 storage headroom', r2_metrics)
    if errors:
        raise RuntimeError('preflight blocked; no Cloudflare resource changes made')
    print('PASS all required read-only preflight checks; no Cloudflare writes', flush=True)
    return checks

if __name__ == '__main__':
    try:
        account_checks()
    except RuntimeError as exc:
        sys.exit(str(exc))
