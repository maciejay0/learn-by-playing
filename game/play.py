"""自动玩完六局，再上擂台做完四个目标。需要 playwright 和 Chrome。python3 play.py [截图文件夹]"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
U = (Path(__file__).resolve().parent / 'index.html').as_uri(); SH = sys.argv[1] if len(sys.argv) > 1 else None
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
    for w, h, dark in ((390, 844, 0), (360, 640, 1), (1200, 800, 0)):
        c = b.new_context(viewport={'width': w, 'height': h}, color_scheme='dark' if dark else 'light'); g = c.new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e))); g.goto(U); wide = [0]
        def S(k):
            wide[0] = max(wide[0], g.evaluate('document.documentElement.scrollWidth-innerWidth'))
            if SH: g.wait_for_timeout(750); g.screenshot(path=f'{SH}/{k}-{w}.png')
        f = lambda n, i=None: g.locator(f'#side [data-f={n}]' + (f'[data-i="{i}"]' if i is not None else '')).first.click()
        v = lambda x: g.evaluate('v=>{const e=document.getElementById("g-v");e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))}', x)
        has = lambda n: g.locator(f'#side [data-f={n}]').count()
        # 两局：六个人各搭一回，再找同一个人（他记得），再踢点球
        S('home'); d = lambda n, x='': g.locator(f'#side [data-a={n}]{x}').first.click(); said = set()
        def deal(who, moves, acts):
            d('d1', f'[data-w={who}]'); S(f'{who}-0') if who in ('lin', 'zhou') else 0
            for r, m in enumerate(moves):
                a = acts[r % len(acts)]; ks = g.evaluate('[...document.querySelectorAll("#side [data-a=ds]")].map(b=>b.dataset.k)'); said.update(ks); d('ds', f'[data-k={a}]' if a in ks else '')
                g.wait_for_selector('#side [data-a=dk]', timeout=9000); S(f'{who}-p{r}') if r in (1, 3) and who in ('lin', 'zhou') else 0
                d('dk', f'[data-v="{m}"]'); S(f'{who}-t{r}') if r == 2 and who in ('lin', 'zhou') else 0
            t = g.inner_text('#side'); assert 'undefined' not in t and '{n}' not in t, t; n = g.evaluate('DUEL.G.r.map(x=>x.in)'); assert len(set(n)) >= 5, n; return t
        deal('lin', (1, 1, 1, 1, 1, 1), ('promise', 'chat', 'praise', 'probe')); S('lin-end')
        if SH: g.locator('.ls').last.scroll_into_view_if_needed(); S('lin-end2')
        d('dh'); deal('zhou', (1, 1, 0, 1, 0, 0), ('chat', 'threat', 'promise', 'sorry')); S('zhou-end'); t = g.evaluate('DUEL.G.w'); d('d1'); assert '那笔账' in g.inner_text('#side'); S('zhou-again')
        g.reload(); assert '老周' in g.inner_text('#side'); d('ds', '[data-k=silent]'); g.reload(); assert g.locator('#side [data-a=dk]').count() == 2; d('dk', '[data-v="0"]'); g.evaluate('DUEL.on.dh()')
        for k, m in (('tang', (1, 1, 1, 1, 1, 0)), ('jie', (0, 0, 0, 0, 0, 0)), ('chen', (1, 0, 1, 1, 1, 1)), ('yu', (1, 1, 1, 0, 1, 1))): deal(k, m, ('blame', 'sorry', 'praise', 'silent')); d('dh')
        assert said == {'sorry', 'blame', 'praise', 'promise', 'threat', 'probe', 'chat', 'silent'}, said; S('home2')
        d('dp'); S('pen0')
        for i in range(15): d('dg', f'[data-v="{i // 2 % 2}"]'); S('pen1') if i == 5 else 0
        S('pen-end'); d('dc'); S('pen-coin'); print('  硬币', g.inner_text('.box .calc')); d('dh'); S('sum')
        g.click('nav [data-v=les]')
        for li in range(g.evaluate('LES.length')):
            if li == 6: g.click('[data-a=lvl][data-v="1"]')
            g.click(f'[data-a=les][data-i="{li}"]')
            for si in range(g.evaluate(f'LES[{li}].s.length')):
                s = g.evaluate(f"(()=>{{const s=LES[{li}].s[{si}];return s.ask?['ask',s.ask.a]:s.w?[s.w.k,s.w.o]:null}})()"); n = f'{li}-{si}'
                if s:
                    k, a = s; S(n + 'a')
                    if k == 'ask':
                        for i in range(3):
                            if i != a: g.click(f'#side [data-a=ask][data-i="{i}"]'); assert '不是这个' not in g.inner_text('#fb') and g.inner_text('#fb').strip(), (li, si, i)
                        g.click(f'#side [data-a=ask][data-i="{a}"]')
                    elif k == 'guess':
                        for r, x in enumerate((24, 16, 10)): v(x); f('go'); S(n + f'r{r}') if r in (0, 2) else 0; has('nx') and f('nx')
                    elif k == 'tables':
                        v(80); f('go'); f('re')
                        for r, x in enumerate((33, 0, 23)): v(x); f('go'); S(n + f'r{r}'); has('nx') and f('nx')
                    elif k == 'auc':
                        while has('up'):
                            f('up')
                            if has('out') and '150' in g.inner_text('#side'): S(n + 'm')
                    elif k == 'jump': v(50); f('go'); S(n + 'm'); v(100); f('go'); v(90); f('go')
                    elif k == 'build': f('n'); f('y'); g.wait_for_selector('[data-a=next]:enabled', timeout=15000)
                    elif k == 'drive': f('p', 0); f('p', 2)
                    elif k == 'toll': v(10); f('go'); v(22); f('go')
                    elif k == 'ulti':
                        for r, x in enumerate((30, 40, 1)): v(x); f('go'); S(n + f'r{r}') if r < 2 else 0; has('nx') and f('nx')
                    elif k == 'resp': f('y'); f('y'); f('n')
                    elif k == 'dict': v(30); f('go')
                    elif k == 'melt': v(10); f('go'); S(n + 'm'); f('n2'); v(60); f('go'); v(30); f('go')
                    elif k == 'jar':
                        for r in range(3): f('go'); S(n + f'r{r}') if r == 0 else 0; has('nx') and f('nx')
                    elif k == 'many': [(v(x), f('go')) for x in (0, 10, 40 if a > 9 else 20, 30)]
                    elif k == 'once': f('p', 1)
                    elif k == 'mask':
                        for r in range(3):
                            for x in (1, 0, 1, 0, 0, 1): f('p', x)
                            S(n + f'q{r}') if r == 0 else 0
                            f('g', g.evaluate('Kit.R.w.k[Kit.R.w.i][0]')); assert '猜对了' in g.inner_text('#side')
                            if has('nx'): f('nx')
                        assert '认出 3 位' in g.inner_text('#side')
                assert g.locator('[data-a=next]').is_enabled(), (li, si, s, g.inner_text('#fb')); S(n + 'z'); g.click('[data-a=next]')
            S(f'{li}-end')
        g.click('nav [data-v=arena]'); S('arena0')
        for t, cfg in (('mix', '1000'), ('bad', '1010'), ('fog', '1021')):
            for k, x in zip('fcde', cfg): g.click(f'[data-a=ap][data-k={k}][data-v="{x}"]')
            g.click(f'[data-a=at][data-v={t}]'); g.click('[data-a=ago]'); g.wait_for_timeout(8500 if SH and w == 1200 else 300); S('arena-' + t)
        assert g.evaluate('Kit.S.x.q.length') == 4; g.locator('.more summary').click(); S('arena-more')
        if SH: g.screenshot(path=f'{SH}/arena-full-{w}.png', full_page=True)
        g.click('nav [data-v=tips]'); S('tips'); g.reload(); assert g.evaluate('Kit.S.done.length') == 12
        print(w, 'overflow', wide[0], 'err', err[:3]); assert not err and wide[0] <= 0
    b.close()
