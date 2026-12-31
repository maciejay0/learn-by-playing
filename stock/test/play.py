import asyncio,random
from playwright.async_api import async_playwright
from pathlib import Path
U=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(channel='chrome',args=['--no-sandbox']);c=await b.new_context(viewport={'width':390,'height':844});p=await c.new_page();p.set_default_timeout(6000);p.on('pageerror',lambda e:print('ERR',str(e)[:200],(e.stack or '')[:300]))
    await p.goto(U);await p.wait_for_timeout(500);await p.click('#t-les');await p.wait_for_timeout(200)
    ck=lambda s:p.click('main:not([hidden]) '+s)
    async def nx(i): await p.wait_for_timeout(120);ok=await p.query_selector('[data-a=nx]');print('level',i+1,'pass' if ok else 'FAIL',(await p.inner_text('#lw'))[:120].replace('\n',' '));await ck('[data-a=nx]')
    for o in (1,0,1): await ck(f'[data-o="{o}"]')
    await nx(0);None;await ck('[data-a=send]');await nx(1)
    # 限价：先故意买贵
    await ck('[data-a=send]');await p.wait_for_timeout(100);print('买贵:',(await p.inner_text('#lw'))[:40]);await ck('#lw [data-a=re]')
    await ck('[data-ty=L]');await p.fill('#ld-px','19.60');await ck('[data-a=send]');print(await p.inner_text('#ld .msg'));await ck('[data-a=play]');await p.wait_for_timeout(1500);None;await ck('[data-a=close]');await nx(2)
    await ck('[data-a=send]');await ck('[data-sd=S]');await ck('[data-a=send]');print(await p.inner_text('#ld .msg'));await ck('[data-a=close]');await ck('[data-a=next]');await ck('[data-a=send]');await nx(3)
    await ck('[data-sd=S]');await ck('[data-ty=T]');await p.fill('#ld-px','19');await ck('[data-a=send]')
    for i in range(4):
      if await p.query_selector('#ld [data-a=close]:not([disabled])'): await ck('[data-a=close]')
      if i==1: None
      if i<3: await ck('[data-a=next]')
    await nx(4)
    for v in ('1300','5000'): await p.fill('#nq',v);await ck('[data-a=ans]')
    await nx(5)
    for i in '012': await ck(f'[data-l="{i}"]')
    None;await ck('[data-o="1"]');await nx(6);await ck('[data-l=go]');print((await p.inner_text('.kv')).replace('\n',' '));await ck('[data-o="1"]');await nx(7)
    await ck('[data-l=ok]');await p.evaluate("()=>{const e=document.getElementById('cst');e.value=9;e.dispatchEvent(new Event('input',{bubbles:true}))}");await ck('[data-l=ok]');await nx(8)
    await ck('[data-l="2"]');print('2倍过关?',bool(await p.query_selector('[data-a=nx]')));None;await ck('[data-l="1.5"]');await nx(9)
    print(await p.evaluate('location.hash'));await ck('[data-m=cn]');await p.wait_for_timeout(200);random.seed(4)
    for n in range(26):
      i=random.randrange(7);await ck(f'.strip [data-i="{i}"]')
      if random.random()<.6: await ck('[data-sd=B]');await ck('[data-ty=M]');await ck('[data-fr="0.25"]') if await p.is_enabled('#sd [data-fr="0.25"]') else None;await ck('[data-a=send]')
      else: await ck('[data-sd=S]');await ck(f'[data-ty={random.choice("MLT")}]');await ck('[data-a=send]')
      if n==9: await ck('[data-tb=nw]');None
      if n==12: await p.goto('about:blank');await p.goto(U);await p.wait_for_timeout(300);print('重开',(await p.inner_text('#sd [data-x=time] b')))
      if not await p.query_selector('#sd [data-a=skip]:not([disabled])'): break
      await ck('[data-a=skip]')
    await p.wait_for_timeout(1200);print((await p.inner_text('#v-sim'))[:420]);None
    for w in (360,390,720,1200):
      await p.set_viewport_size({'width':w,'height':860})
      for h in ('les','sim','tips'):
        await p.evaluate(f"location.hash='{h}'");await p.wait_for_timeout(150);o=await p.evaluate('document.documentElement.scrollWidth-innerWidth')
        if o>0: print('overflow',w,h,o)
    await p.evaluate("location.hash='sim'");await p.wait_for_timeout(100);await p.click('#again');await p.click('[data-m=jp]');await p.wait_for_timeout(200);await p.click('.strip [data-i="4"]');await ck('[data-a=send]');await ck('[data-a=close]');await p.wait_for_timeout(200);None;await p.emulate_media(color_scheme='dark');await p.wait_for_timeout(200);None;await b.close()
asyncio.run(main())
