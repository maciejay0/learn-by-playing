"""自动学完零基础九节，再把练手盘玩到底。需要 playwright 和 Chrome"""
import random, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
U = (Path(__file__).resolve().parent.parent / 'index.html').as_uri()
SH = sys.argv[1] if len(sys.argv) > 1 else None
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--no-sandbox'])
    for w, dark in ((390, 0), (360, 1), (1100, 0)):
        c = b.new_context(viewport={'width': w, 'height': 800}, color_scheme='dark' if dark else 'light'); c.route('**/fonts.g*/**', lambda r: r.abort())
        g = c.new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e))); g.goto(U); random.seed(w); wide = 0; n = 0
        assert g.evaluate("location.hash||document.querySelector('[aria-selected=true]').dataset.v") in ('zero', '#zero')
        rng = lambda v: g.evaluate('v=>{const e=document.getElementById("zr");e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))}', v)
        for step in range(400):
            wide = max(wide, g.evaluate('document.documentElement.scrollWidth-innerWidth'))
            if g.locator('[data-n=ez]').count(): break
            if g.locator('[data-n=nl]').count(): g.click('[data-n=nl]'); continue
            z = g.evaluate("(()=>{const s=JSON.parse(localStorage['stock-coach-1']||'{}');return[(s.zl||0),(s.zi||0)]})()")
            for t in range(40):
                nx = g.locator('[data-n=nx]')
                if nx.is_enabled(): break
                if g.locator('[data-k]').count():
                    a = g.evaluate('([l,i])=>Zero.L[l].s[i].ask.a', z); g.click(f'[data-k="{a}"]')
                elif g.locator('#zr').count(): rng([130, 60, 50, 60, 130][t % 5])
                elif g.locator('.tap').count():
                    r = g.locator('.tap').bounding_box(); i = 7 if t == 0 else 12; g.mouse.click(r['x'] + (12 + i / 17 * 296) / 320 * r['width'], r['y'] + 60)
                else:
                    q = g.locator('.zv button:not(:disabled)'); q.nth(t % q.count()).click()
            if SH and w == 390: g.screenshot(path=f'{SH}/z{z[0]+1}-{z[1]+1}.png')
            assert g.locator('[data-n=nx]').is_enabled(), z
            g.click('[data-n=nx]'); n += 1
        g.click('[data-n=ez]'); g.click('[data-e=new]')
        for k in range(200):
            wide = max(wide, g.evaluate('document.documentElement.scrollWidth-innerWidth'))
            if not g.locator('.ezb').count(): break
            if SH and k in (3, 9) and w != 360: g.screenshot(path=f'{SH}/e{k}-{w}.png')
            q = g.locator('.zc [data-e]:not(:disabled)'); q.nth(random.randrange(q.count())).click()
            if random.random() < .5: g.click('[data-e=d1]') if g.locator('[data-e=d1]').count() else None
            if random.random() < .04: g.reload()
        if SH: g.screenshot(path=f'{SH}/eend-{w}.png')
        g.click('#t-les'); g.wait_for_timeout(150); t = g.locator('.gl').count(); g.locator('.gl').first.click(); shown = g.locator('#gp').is_visible()
        if SH: g.screenshot(path=f'{SH}/les-{w}.png')
        wide = max(wide, g.evaluate('document.documentElement.scrollWidth-innerWidth'))
        g.click('#t-tips'); wide = max(wide, g.evaluate('document.documentElement.scrollWidth-innerWidth'))
        print(w, 'steps', n, 'overflow', wide, 'gloss', t, shown, 'err', err); assert not err and wide <= 0 and n == 26
    b.close()
