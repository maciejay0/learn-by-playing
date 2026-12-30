"""五子棋难度：旧存档升到「一般」，四档都能下，切换立即生效，非常难的用时。"""
import asyncio,time
from playwright.async_api import async_playwright
from pathlib import Path
U=(Path(__file__).resolve().parent.parent/'index.html').as_uri()+'#gm-play'
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(channel='chrome',args=['--no-sandbox'])
    for w,h in((360,740),(390,844),(1200,800)):
      c=await b.new_context(viewport={'width':w,'height':h},color_scheme='dark' if w==360 else 'light');p=await c.new_page();p.on('pageerror',lambda e:print('ERR',e));await p.goto(U)
      cur=lambda:p.inner_text('#g-lv [aria-pressed=true]')
      print(w,'默认',await cur(),end=' ')
      await p.evaluate("localStorage.setItem('gomoku-coach-1',JSON.stringify({mv:[],lvl:1,h2:1,think:true,done:[]}))");await p.goto('about:blank');await p.goto(U);print('旧存档',await cur(),'横向溢出',await p.evaluate('document.documentElement.scrollWidth-innerWidth'))
      for v,m in((1,'H8'),(2,'D4'),(3,'L4'),(4,'D12')):
        await p.click(f'#g-lv [data-v="{v}"]');said=await p.inner_text('#g-say')
        n=await p.evaluate("document.querySelectorAll('#g-b1 .st').length")
        for _ in range(2): await p.click(f'#g-b1 [aria-label^="{m} "]')
        t=time.time()
        while await p.evaluate("document.querySelectorAll('#g-b1 .st').length")<n+2 and time.time()-t<12:
          k=await p.query_selector('#g-coach [data-a=keep]')
          if k: await k.click()
          await p.wait_for_timeout(100)
        print('  ',await cur(),said,'落子后',await p.evaluate("document.querySelectorAll('#g-b1 .st').length")-n,'用时 %.1f'%(time.time()-t))
      await p.goto('about:blank');await p.goto(U);print('   重开后',await cur());await p.evaluate('scrollTo(0,0)');await p.screenshot(path=f'/tmp/g{w}.png')
    # 赢了以后可以升一级
    p=await b.new_page();p.on('pageerror',lambda e:print('ERR',e));await p.goto(U)
    await p.evaluate("localStorage.setItem('gomoku-coach-1',JSON.stringify({h2:1,h3:1,think:true,me:1,lvl:3,done:[],mv:['H8','A1','I8','A3','J8','A5','K8','A7'].map((u,i)=>({u,me:i%2?0:1,g:0,t:''}))}))");await p.goto('about:blank');await p.goto(U)
    for _ in range(2): await p.click('#g-b1 [aria-label^="L8 "]')
    await p.wait_for_timeout(300);print(await p.inner_text('#g-coach h2'),await p.inner_text('#g-coach [data-a=up]'));await p.click('#g-coach [data-a=up]');print(await p.inner_text('#g-lv [aria-pressed=true]'),await p.evaluate("document.querySelectorAll('#g-b1 .st').length"))
    await b.close()
asyncio.run(main())
