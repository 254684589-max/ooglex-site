import config from './jobs-config.js';
const $=id=>document.getElementById(id);
const MIME={mp4:'video/mp4',mov:'video/quicktime',webm:'video/webm'};
const states={uploading:'上传处理中',stored:'已私有保存（未派单）',failed:'上传失败',deleting:'删除待重试'};
const messages={pilot_disabled:'私有上传测试尚未启用。',pilot_not_allowed:'当前账户未加入私有测试白名单。',login_required:'请重新登录。',login_expired:'登录状态已失效，请重新登录。',job_limit:'已达到私有测试任务上限，请删除不需要的记录或稍后再试。',request_limit:'请求过于频繁，请稍后重试。',invalid_video_signature:'视频容器格式无法识别。',unsupported_video:'不支持该视频格式。',size_mismatch:'视频字节数校验失败。',upload_timeout:'上传超时，请刷新任务记录确认是否已保存。',upload_interrupted:'上传中断，请刷新记录后处理。',delete_retry:'删除尚未完成，请重试删除。',upload_in_progress:'上传仍在处理中，暂不能删除。',idempotency_conflict:'重复任务参数不一致，请刷新记录。'};
const MAX_BYTES=20*1024*1024;
const locked=()=>!config.enabled||typeof config.apiBase!=='string'||!config.apiBase;
export function createJobsPanel() {
  let token=null, generation=0, controller=null, ready=false, busy=false;
  let pendingId=null;
  function status(text) { $('jobs-status').textContent=text; }
  function reset() {
    generation++; controller?.abort(); controller=null; token=null; ready=false; busy=false; pendingId=null;
    $('jobs-form').reset(); $('jobs-form').hidden=true; $('jobs-refresh').hidden=true;
    $('jobs-list').replaceChildren(); $('jobs-list').hidden=true;
    status(locked()?'私有上传测试尚未启用。':'等待账户验证。');
  }
  function errorMessage(e) { return messages[e?.code]||'任务服务暂时不可用，请刷新记录后重试。'; }
  async function api(path, method='GET', body, extra={}) {
    const url=new URL(path,config.apiBase);
    // Explicit fixed configuration; only HTTPS in production (localhost fixture in CI).
    if(url.protocol!=='https:' && !(url.protocol==='http:'&&['127.0.0.1','localhost'].includes(url.hostname)&&url.origin===location.origin)) throw Error('invalid_api');
    const current=controller;
    const signal=AbortSignal.any([current.signal,AbortSignal.timeout(method==='POST'?65000:12000)]);
    const res=await fetch(url,{method,headers:{Authorization:'Bearer '+token,...extra},body,signal,cache:'no-store',credentials:'omit',redirect:'error'});
    const data=await res.json();
    if(!res.ok) throw Object.assign(Error('jobs_api'),{code:data.error});
    return data;
  }
  function render(jobs,seq) {
    if(seq!==generation) return;
    if(!Array.isArray(jobs)) throw Error('invalid_response');
    const list=$('jobs-list');list.replaceChildren();list.hidden=false;
    for(const job of jobs) {
      if(typeof job.id!=='string'||!Object.hasOwn(states,job.status)) continue;
      const row=document.createElement('li'), info=document.createElement('div'), name=document.createElement('strong'), meta=document.createElement('small');
      info.className='ws-draft-info';name.textContent=job.name||'未命名任务';
      meta.textContent=states[job.status]+' · '+(job.mode==='advanced'?'高精度':'标准')+' · '+job.durationSeconds+' 秒';
      info.append(name,meta);row.append(info);
      if(job.status!=='uploading') {
        const controls=document.createElement('div');controls.className='ws-draft-buttons';
        const button=document.createElement('button');button.type='button';button.className='button small outline';button.textContent=job.status==='deleting'?'重试删除':'删除';
        button.addEventListener('click',()=>remove(job.id,seq));controls.append(button);row.append(controls);
      }
      list.append(row);
    }
    if(!list.children.length) { const li=document.createElement('li');li.textContent='尚无私有视频任务。';list.append(li); }
  }
  async function refresh(seq=generation) {
    if(!token||seq!==generation||locked()) return;
    $('jobs-form').hidden=true;status('正在读取个人任务记录…');
    try {
      const data=await api('/v1/jobs');
      if(seq!==generation)return;
      render(data.jobs,seq);ready=true;
      $('jobs-form').hidden=false;$('jobs-refresh').hidden=false;
      status('私有上传测试 · 不会提交 GPU 任务，不产生采集扣费。');
    } catch(e) {
      if(seq!==generation)return;
      ready=false;$('jobs-form').hidden=true;$('jobs-list').replaceChildren();$('jobs-list').hidden=true;
      $('jobs-refresh').hidden=false;status(errorMessage(e));
    }
  }
  async function remove(id,seq) {
    if(!token||!ready||busy||seq!==generation)return;
    if(!confirm('删除此私有视频和任务记录？此操作不会撤销已下载的外部副本。'))return;
    busy=true;
    try {
      await api('/v1/jobs/'+encodeURIComponent(id),'DELETE');
      if(seq===generation)await refresh(seq);
    } catch(e) { if(seq===generation)status(errorMessage(e)); }
    finally{if(seq===generation)busy=false;}
  }
  $('jobs-refresh').addEventListener('click',()=>{if(!busy)refresh();});
  $('jobs-form').addEventListener('submit',async event=>{
    event.preventDefault();
    if(!token||!ready||busy||locked())return;
    const file=$('jobs-video').files[0],name=$('jobs-name').value.trim(),mode=$('jobs-mode').value;
    const startSeconds=Number($('jobs-start').value),durationSeconds=Number($('jobs-duration').value);
    const mime=file&&MIME[file.name.split('.').pop().toLowerCase()];
    if(!file||!mime||file.size<16||file.size>MAX_BYTES||!name||name.length>60||
      !['standard','advanced'].includes(mode)||!Number.isInteger(startSeconds)||!Number.isInteger(durationSeconds)||
      startSeconds<0||durationSeconds<1||startSeconds+durationSeconds>600||!$('jobs-consent').checked){
      status('请检查视频文件、任务名称、片段时间和上传许可。支持 MP4/MOV/WebM，单个不超过 20 MiB。');return;
    }
    const seq=generation;
    // A retry after uncertain network outcome reuses the same request ID unless the form changes.
    const requestId=pendingId||crypto.randomUUID();pendingId=requestId;busy=true;
    $('jobs-submit').disabled=true;status('正在上传视频及保存任务记录，请勿关闭页面…');
    try {
      const data=await api('/v1/jobs','POST',file,{'Content-Type':mime,'X-Motion-Metadata':encodeURIComponent(JSON.stringify({
        requestId,name,mode,startSeconds,durationSeconds,sizeBytes:file.size,consent:'private-upload-v1'
      }))});
      if(seq!==generation)return;
      pendingId=null;$('jobs-form').reset();
      await refresh(seq);
      if(seq===generation&&ready)status(data.job?.status==='stored'?'视频与任务已私有保存；未提交 GPU。':'任务已记录，请查看当前状态。');
    } catch(e) { if(seq===generation)status(errorMessage(e)); }
    finally{if(seq===generation){busy=false;$('jobs-submit').disabled=false;}}
  });
  $('jobs-form').addEventListener('input',()=>{if(!busy)pendingId=null;});
  reset();
  return {
    clear(){reset();$('jobs-submit').disabled=false;},
    activate(accessToken){reset();$('jobs-submit').disabled=false;if(locked())return;token=accessToken;controller=new AbortController();void refresh();}
  };
}
