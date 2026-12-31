"""在浏览器里点一遍：衣服、配饰、挑战、参考穿搭、课程，看有没有报错和横向溢出。需要 playwright 和 Chrome"""
import random, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
U = (Path(__file__).resolve().parent / 'index.html').as_uri(); SH = sys.argv[1] if len(sys.argv) > 1 else None
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
    for w, h, dark in ((390, 844, 0), (360, 640, 1), (1200, 800, 0)):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme='dark' if dark else 'light'); c.route('**/fonts.g*/**', lambda r: r.abort())
        g = c.new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e))); g.goto(U); wide = 0; random.seed(w)
        W = lambda: g.evaluate('document.documentElement.scrollWidth-innerWidth'); S = lambda n: SH and g.screenshot(path=f'{SH}/{n}-{w}.png')
        g.click('[data-a=lvl][data-v="2"]'); g.wait_for_timeout(100); S('les')
        for t in ('free', 'ch', 'fix', 'occ'):
            g.click(f'nav [data-v={t}]'); g.wait_for_timeout(150); S(t)
            for k in ('outer', 'top', 'bot', 'shoe', 'acc', 'how'):
                q = g.locator(f'[data-a=slot][data-v={k}]')
                if not q.count(): continue
                q.click(); wide = max(wide, W())
                if k == 'acc':
                    for s in g.evaluate('W.AK'):
                        g.click(f'[data-a=sub][data-v={s}]'); x = g.locator('[data-a=type]'); x.nth(random.randrange(x.count())).click(); wide = max(wide, W())
                    S(t + '-acc')
                elif k != 'how':
                    x = g.locator('[data-a=type]')
                    if x.count(): x.nth(random.randrange(x.count())).click()
                    if t == 'free' and k == 'top': S('free-top')
                else: S(t + '-how')
            if t == 'ch':
                for _ in range(3): g.click('[data-a=cck]') if g.locator('[data-a=cck]').count() else None
                if g.locator('[data-a=csee]').count(): g.click('[data-a=csee]')
                S('ch-end'); g.click('[data-a=cnew]')
            if t == 'free':
                g.click('[data-a=lkt]'); g.wait_for_timeout(100); g.locator('[data-a=look]').nth(5).click(); S('look'); [g.click('[data-a=rnd]') for _ in range(8)]
        wide = max(wide, W()); print(w, 'overflow', wide, 'err', err[:3]); assert not err and wide <= 0
    b.close()
