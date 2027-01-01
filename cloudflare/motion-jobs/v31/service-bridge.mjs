// Local-only Wrangler service-binding adapter. Never deploy this bridge.
export default {async fetch(request,env){
  const url=new URL(request.url);
  if (!['127.0.0.1','localhost'].includes(url.hostname)) return new Response(null,{status:403});
  if (url.pathname!=='/v1/jobs' && !/^\/v1\/jobs\/[a-f0-9-]{36}$/i.test(url.pathname))
    return new Response(null,{status:404});
  if (!env.PILOT) return new Response(null,{status:503});
  return env.PILOT.fetch(request);
}};
