import asyncio
from playwright.async_api import async_playwright
from pathlib import Path
U=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(channel='chrome',args=['--no-sandbox']);c=await b.new_context(viewport={'width':390,'height':844});p=await c.new_page();p.on('pageerror',lambda e:print('ERR',str(e)[:200],(e.stack or '')[:300]))
    await p.goto(U);await p.wait_for_timeout(500)
    async def setr(k,v): await p.evaluate("([k,v])=>{const e=document.querySelector(`main:not([hidden]) [data-r=\"${k}\"]`);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}",[k,v])
    async def inc(k,n):
      for _ in range(abs(n)): await p.click(f'main:not([hidden]) [data-s="{k}"][data-d="{1 if n>0 else -1}"]')
    async def run(shot=None):
      await p.click('[data-a=run]')
      if shot: await p.wait_for_timeout(2600);None
      if await p.is_visible('#skip'): await p.click('#skip')
      await p.wait_for_timeout(60)
    async def nx(i): 
      ok=await p.query_selector('[data-a=next]');print('level',i,'pass' if ok else 'FAIL',(await p.inner_text('#v-les .card:nth-child(2)'))[:70].replace('\n',' '))
      if i==4: None
      await p.click('[data-a=next]')
    await run('s_l1a.png');await inc('price',3);await run();print('11元过关?',bool(await p.query_selector('[data-a=next]')));await inc('price',2);await run();None;await nx(0)
    for t in range(12):
      for i in range(5):
        fc=await p.inner_text('#v-les .card p:has-text("预报：") b');await setr('stock',{'晴热':130,'多云':100,'下雨':50}[fc]);await run()
      if await p.query_selector('[data-a=next]'): print('备货第',t+1,'次过');break
      await p.click('[data-a=again]')
    await nx(1)
    for a in (38,50,40): await setr('ans',a);await p.click('[data-a=ans]')
    await nx(2);await inc('price',1);await run();await nx(3);await p.click('[data-g=q]');await inc('price',-3);await run('s_l5a.png');await nx(4)
    await inc('staff',2);await run();await nx(5);await run();print('默认方案',(await p.inner_text('#v-les .card:nth-child(2) h2')));await setr('q',90);await p.click('[data-g=dep]');await run();None;await nx(6)
    await p.click('[data-m="1"]');await run();await nx(7);print(await p.evaluate('location.hash'))
    await p.wait_for_timeout(300);None
    for d in range(34):
      if not await p.query_selector('[data-a=open]'): break
      hud=await p.inner_text('#hud');w=[k for k in ('晴热','多云','下雨','降温') if k in hud][0];bl,bm={'晴热':(90,20),'多云':(60,60),'下雨':(30,50),'降温':(15,85)}[w]
      if await p.query_selector('[data-a=deny]'): await p.click('[data-a=take]');
      if '大单还要送' in await p.inner_text('#v-free'): bl+=40
      await setr('b-lt',bl);await setr('b-mt',bm)
      if d%4: await setr('b-ck',10)
      if d==3: await p.click('#fin summary');await p.click('[data-a=loan]')
      if d==9:
        await p.click('[data-a=open]');await p.wait_for_timeout(2500);None
      else: await p.click('[data-a=open]')
      await p.click('#skip');await p.wait_for_timeout(40)
      if d==5: await p.click('[data-a=tip]');print(await p.inner_text('#v-free .note ul'));None
      if d==6: await p.click('[data-a=back]');print('退回',(await p.inner_text('#hud'))[:12]);
      if d==12: await p.goto('about:blank');await p.goto(U);await p.wait_for_timeout(300);print('重开',(await p.inner_text('#hud'))[:12])
    print((await p.inner_text('#v-free .card'))[:160]);None
    for w in (360,390,720,1200):
      await p.set_viewport_size({'width':w,'height':844})
      for h in ('les','free','tips'):
        await p.evaluate(f"location.hash='{h}'");await p.wait_for_timeout(120);o=await p.evaluate('document.documentElement.scrollWidth-innerWidth')
        if o>0: print('overflow',w,h,o)
    await p.evaluate("location.hash='les'");await p.emulate_media(color_scheme='dark');await p.wait_for_timeout(300);None;await b.close()
asyncio.run(main())
