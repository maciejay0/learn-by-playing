"""自动过完“实战”十节和五个案件，进普通和进阶值班各走一轮。需要 playwright 和 Chrome"""
import random, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
U = (Path(__file__).resolve().parent / 'index.html').as_uri(); SH = sys.argv[1] if len(sys.argv) > 1 else None
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
    for w, h, dark in ((390, 844, 0), (360, 640, 1), (1200, 800, 0)):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme='dark' if dark else 'light'); g = c.new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e))); g.goto(U); wide = 0; random.seed(w); n = 0
        W = lambda: g.evaluate('document.documentElement.scrollWidth-innerWidth'); S = lambda k: SH and g.screenshot(path=f'{SH}/{k}-{w}.png')
        idx = g.evaluate('LES.map((l,i)=>l.adv==2?i:-1).filter(i=>i>=0)')
        g.click('[data-a=lvl][data-v="2"]')
        for li in idx:
            g.click(f'[data-a=les][data-i="{li}"]')
            for si in range(g.evaluate(f'LES[{li}].s.length')):
                q = g.evaluate(f"(()=>{{const s=LES[{li}].s[{si}];return s.ask?['ask',s.ask.a]:s.w?[s.w.k,s.w.k=='lines'?s.w.ls.map((l,i)=>l[1]?i:-1).filter(i=>i>=0):s.w.k=='sort'?s.w.it.map(x=>x[1]):s.w.k=='order'?s.w.a:s.w.k=='tests'?s.w.sw.map(x=>x[1]):0]:null}})()")
                if q:
                    k, a = q
                    if k == 'ask': g.click(f'#side [data-a=ask][data-i="{a}"]')
                    elif k in ('lines',): [g.click(f'#stage [data-f=p][data-i="{i}"]') for i in a]
                    elif k == 'sort': [[g.click(f'[data-f=c][data-i="{i}"]') for _ in range(v + 1)] for i, v in enumerate(a)]; g.click('[data-f=ck]')
                    elif k == 'order': [g.click(f'[data-a=ord][data-i="{i}"]') for i in a]
                    elif k == 'tests':
                        g.click('[data-f=go]'); assert not g.locator('[data-a=next]').is_enabled(), '一开始就对了'
                        [g.click(f'[data-f=t][data-i="{i}"]') for i in range(len(a))]; g.click('[data-f=go]')
                    elif k == 'base':
                        for i, v in (('bd', 95), ('bf', 1)): g.evaluate('([i,v])=>{const e=document.getElementById(i);e.value=v;for(const x of["input","change"])e.dispatchEvent(new Event(x,{bubbles:true}))}', [i, v])
                    elif k == 'qry':
                        for i, v in [[('w', '境外'), ('r', '失败')], [('w', '境外'), ('r', '成功')], [('h', '凌晨 0–6 点'), ('r', '成功')]][si]: g.select_option(f'#q-{i}', v)
                assert g.locator('[data-a=next]').is_enabled(), (li, si, q)
                if SH and w == 390 and q and q[0] != 'ask': S(f'l{li}-{si}')
                wide = max(wide, W()); g.click('[data-a=next]'); n += 1
        g.click('nav [data-v=case]'); S('case0')
        for ci in range(5):
            g.click(f'[data-a=cc][data-i="{ci}"]'); g.click('[data-a=cgo]')
            for si in range(g.evaluate(f'CASES[{ci}].src.length')): g.click(f'[data-a=cs][data-i="{si}"]'); wide = max(wide, W())
            g.click('[data-a=cs][data-i="0"]'); g.locator('#stage [data-a=cf]').nth(4).click(); S(f'case{ci}-f'); g.fill('#cfq', '198.51'); g.click('[data-a=cx]')
            for a in g.evaluate(f'CASES[{ci}].q.map(q=>q[2])'): g.click(f'[data-a=ca][data-i="{a}"]'); g.click('[data-a=cn]')
            for i in g.evaluate(f'CASES[{ci}].act.map((a,i)=>a[1]>0?i:-1).filter(i=>i>=0)'): g.click(f'[data-a=ct][data-i="{i}"]')
            g.click('[data-a=cf2]'); assert '100 分' in g.inner_text('.win'), g.inner_text('.win'); wide = max(wide, W())
        S('case-end')
        for hard in (0, 1):
            g.click('nav [data-v=duty]'); g.locator('[data-a=dstart]').nth(hard).click()
            for _ in range(60):
                if g.locator('[data-a=dn]').count(): g.click('[data-a=dn]'); continue
                if not g.locator('[data-a=do]').count(): break
                i = g.evaluate('SEC.bestO(SEC.E()[SEC.D.q[SEC.D.i]])'); g.click(f'[data-a=do][data-i="{i}"]'); wide = max(wide, W())
            print('  值班', hard, g.inner_text('.win h2'))
        print(w, 'steps', n, 'overflow', wide, 'err', err[:3]); assert not err and wide <= 0
    b.close()
