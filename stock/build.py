"""把 src/ 拼成单个 index.html。用法：python3 build.py"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def read(name):
    return (ROOT / 'src' / name).read_text(encoding='utf-8')


engine = '\n'.join(x for x in read('engine.js').split('\n') if not x.startswith("if(typeof module!='undefined')"))
out = read('page.html') + '<script>\n' + engine + '</script>\n<script>\n' + read('zero.js') + read('ui.js') + '</script>\n</body></html>\n'
(ROOT / 'index.html').write_text(out, encoding='utf-8')
print('index.html', len(out))
