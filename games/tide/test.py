from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(360,740),(768,1024),(1280,800),(740,360)]:
  page=b.new_page(viewport={'width':w,'height':h},has_touch=True)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content((Path(__file__).resolve().parent/'play/index.html').read_text())
  page.wait_for_timeout(250)
  page.screenshot(path=f'/tmp/title{w}.png')
  page.tap('#go')
  page.wait_for_timeout(1350)
  page.screenshot(path=f'/tmp/duel{w}.png')
  page.tap('nav button:nth-child(2)')
  assert page.evaluate('guard>0')
  page.keyboard.press('Escape')
  assert page.evaluate('mode==="pause"')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert page.evaluate("""()=>{
   reset()
   for(let n=0;n<1000&&mode==='play';n++){act(0);step(.02)}
   if(hp>0||mode!=='end')return false
   reset()
   for(let n=0;n<1500&&mode==='play';n++){
    if(timer<.2)act(kind())
    else if(opening>0&&timer>.5)act(charge===2?3:0)
    step(.02)
   }
   return mode==='end'&&hp===100&&boss<=0
  }""")
  page.tap('#go')
  assert page.evaluate('hp===100&&boss===160&&mode==="play"')
  assert not errors,errors
  print(w,'PASS')
  page.close()
 b.close()
