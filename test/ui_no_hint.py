import asyncio,json
from playwright.async_api import async_playwright
from pathlib import Path
U=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
G=[('','','chess-coach-1',['e2','e4']),('x-','xq-','xiangqi-coach-1',['h2','e2']),('g-','gm-','gomoku-coach-1',['H8','H8']),('w-','go-','go9-coach-1',['E5']),('j-','jq-','junqi-coach-1',[]),('o-','ot-','othello-coach-1',['d3'])]
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(channel='chrome',args=['--no-sandbox'])
    for old in (0,1):
      c=await b.new_context(viewport={'width':390,'height':844});pg=await c.new_page();pg.on('pageerror',lambda e:print('ERR',e))
      if old:
        await pg.goto(U+'#ot-cheats')
        await pg.evaluate("ks=>ks.forEach(k=>localStorage.setItem(k,JSON.stringify({mv:[],think:false,lvl:2,done:['0-0']})))",[g[2] for g in G if 'junqi' not in g[2]]);await pg.goto('about:blank')
      for p,h,k,mv in G:
        await pg.goto('about:blank');await pg.goto(U+'#'+h+'play');await pg.wait_for_timeout(300)
        if p=='j-': await pg.click('#j-coach [data-p=go]');await pg.wait_for_timeout(300);mv=['e6','d5']
        await pg.wait_for_timeout(1300)
        for m in mv: await pg.click(f'#{p}b1 [aria-label^="{m}"]')
        await pg.wait_for_timeout(3600)
        J="(p)=>{const c=document.getElementById(p+'coach'),b=document.getElementById(p+'b1');return [c.querySelector('h2')?.textContent,b.querySelectorAll('.ring,.bad,em').length,b.querySelectorAll('.bd>svg:last-child path').length,c.querySelector('.gv')?.open,c.querySelector('[data-t=\"1\"]')?.getAttribute('aria-pressed'),document.getElementById(p+'say').textContent]}"
        print(old,h or 'chess',await pg.evaluate(J,p))
        if await pg.query_selector(f'#{p}coach [data-a=keep]'): await pg.click(f'#{p}coach [data-a=keep]');await pg.wait_for_timeout(2500)
        for _ in range(3): await pg.click(f'#{p}coach [data-a=more]',timeout=5000)
        r=await pg.evaluate(J,p);print('   提示后',r[0],r[2]+r[1]>0)
        await pg.click(f'#{p}coach .gv summary');await pg.click(f'#{p}coach [data-t="0"]');await pg.wait_for_timeout(100)
        await pg.goto('about:blank');await pg.goto(U+'#'+h+'play');await pg.wait_for_timeout(1500);r=await pg.evaluate(J,p);print('   改回直接给建议并重开',r[0],r[4])
      await c.close()
    await b.close()
asyncio.run(main())
