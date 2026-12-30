"""自动玩：随机操作，看有没有报错、横向溢出、卡住。需要 playwright 和 Chrome"""
import random, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
U = (Path(__file__).resolve().parent.parent / 'index.html').as_uri()
SH = sys.argv[1] if len(sys.argv) > 1 else None
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--no-sandbox'])
    for w, h, dark in ((390, 800, 0), (360, 640, 1), (1200, 800, 0)):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme='dark' if dark else 'light')
        c.route('**/fonts.g*/**', lambda r: r.abort())
        g = c.new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e)))
        g.goto(U); random.seed(w); seen = {}
        if SH: g.screenshot(path=f'{SH}/intro-{w}.png')
        g.click('#go'); taps = 1; deals = 0; wide = 0; low = []
        for _ in range(900):
            wide = max(wide, g.evaluate('document.documentElement.scrollWidth-innerWidth'))
            if g.locator('#ag').count(): break
            if g.locator('#nx').count():
                k = g.evaluate("JSON.parse(localStorage['trade-coach-1']).cur.d.id")
                if SH and k not in seen and w == 390: seen[k] = 1; g.screenshot(path=f'{SH}/r-{k}.png')
                g.click('#nx'); deals += 1
            else:
                k = g.evaluate("JSON.parse(localStorage['trade-coach-1']).cur.d.id")
                if SH and 'q' + k not in seen and w == 390: seen['q' + k] = 1; g.screenshot(path=f'{SH}/q-{k}.png')
                btn = g.locator('#yes, #no, .opt button').last; bx = btn.bounding_box(); low.append(bx['y'] + bx['height'])
                if g.locator('#rg').count():
                    a, z = [float(g.get_attribute('#rg', x)) for x in ('min', 'max')]; m = g.evaluate("JSON.parse(localStorage['trade-coach-1']).cur.d.mode")
                    v = a + (z - a) * random.choice([.3, .6, .8, 1] if m == 'buy' else [0, .1, .3] if m in ('sell', 'stake') else [.4, .6])
                    g.evaluate('v=>{const e=document.getElementById("rg");e.value=v;e.dispatchEvent(new Event("input"))}', v)
                    g.click(random.choice(['#yes', '#yes', '#yes', '#no']) if m != 'stake' else '#yes')
                elif g.locator('#no').count(): g.click('#no')
                else: g.locator('.opt button:not(:disabled)').nth(random.randrange(g.locator('.opt button:not(:disabled)').count())).click()
                if random.random() < .12 and g.locator('.gr').count():
                    g.locator('.gr').nth(random.randrange(5)).click(); taps += 2
                    if g.locator('#tg:not(:disabled)').count(): g.click('#tg')
                if random.random() < .1 and g.locator('[data-it]').count(): g.locator('[data-it]').first.click()
            taps += 1
            if random.random() < .05: g.reload()
        low.sort(); print(w, 'deals', deals, 'taps', taps, 'overflow', wide, 'over', g.locator('#ag').count(), 'btn bottom med/max', low[len(low)//2], low[-1], 'err', err[:3])
        if SH: g.screenshot(path=f'{SH}/over-{w}.png', full_page=True); g.click('#bk'); g.screenshot(path=f'{SH}/book-{w}.png')
        assert not err and wide <= 0 and g.locator('#bk').count()
    b.close()
