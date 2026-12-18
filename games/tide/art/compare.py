"""Package two review.gd capture directories as one offline comparison."""
import base64, json, sys
from pathlib import Path
before,after,out=map(Path,sys.argv[1:])
shots=['trail65','trail153','walk3','temple','pagoda','duel3']
data=[['data:image/png;base64,'+base64.b64encode((folder/(shot+'.png')).read_bytes()).decode() for folder in [before,after]] for shot in shots]
out.write_text("""<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>听潮录 · 雨夜对照</title>
<style>
*{box-sizing:border-box}body{margin:3vh auto;background:#08121a;color:#e9dfc8;font:16px system-ui;width:min(94vw,1160px)}header,nav{display:flex;align-items:center;gap:10px;flex-wrap:wrap}header{justify-content:space-between}h1{font:28px serif;letter-spacing:.08em}small,p{color:#a5b7c1}button,b{font:inherit;font-size:14px;color:inherit;background:#0d202ce8;padding:8px 14px;border:1px solid #42535e;border-radius:4px}button{cursor:pointer}button[aria-pressed=true]{color:#0e1820;background:#ebc685}figure{position:relative;margin:18px 0 0;aspect-ratio:16/9;overflow:hidden;--split:45%}img,input,i,b{position:absolute}img,input{inset:0;width:100%;height:100%;margin:0}#old{clip-path:inset(0 calc(100% - var(--split)) 0 0)}i{height:100%;left:var(--split);width:2px;background:#ffdc95}i:after{content:'↔';position:absolute;top:50%;transform:translate(-50%,-50%);background:#ffdc95;color:#142330;border-radius:50%;padding:9px 12px}input{opacity:0;cursor:ew-resize}figure:focus-within{outline:2px solid #ffdc95}b{bottom:10px;left:10px}b+b{right:10px;left:auto}p{font-size:14px;line-height:1.75}
</style>
<header><h1>听潮录 · 三更水</h1><small>环境评审　/　Godot 实机截图</small></header><nav></nav>
<figure><img id="new" alt="P.3"><img id="old" alt="P.2"><i></i><b>P.2</b><b>P.3</b><input type="range" value="45" aria-label="左右拖动查看版本差异"></figure>
<p>拖动分界线，或选中画面后用方向键对比。左侧为 P.2，右侧为 P.3。机位相同，雨滴与灯光的时刻略有差异。</p>
<script>
const data="""+json.dumps(data)+""";
const figure=document.querySelector('figure'),slider=document.querySelector('input');
slider.oninput=()=>figure.style.setProperty('--split',slider.value+'%');
['断潮桥','竹林石阶','观潮崖','水神庙','九层闸楼','贺沉交锋'].forEach((n,j)=>{
const b=document.createElement('button');b.textContent=n;
b.onclick=()=>{document.querySelectorAll('button').forEach(t=>t.setAttribute('aria-pressed',String(b===t)));document.querySelector('#old').src=data[j][0];document.querySelector('#new').src=data[j][1]};
document.querySelector('nav').append(b)});
document.querySelector('button').click();
</script></html>""")
