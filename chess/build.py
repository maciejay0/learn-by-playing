"""把 src/ 拼成单个 index.html。用法：python3 build.py"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def read(name):
    return (ROOT / 'src' / name).read_text(encoding='utf-8')


def with_lessons(ui, lessons):
    return read(ui).replace('LES=LESSONS', 'LES=' + read(lessons).strip())


engines = ''.join(read(p + '-engine.js') for p in ['chess', 'xq', 'g', 'w', 'j', 'o'])
ui = (
    read('at.js')
    + with_lessons('chess-ui.js', 'chess-lessons.js')
    + with_lessons('xq-ui.js', 'xq-lessons.js')
    + with_lessons('g-ui.js', 'g-lessons.js')
    + '{\n' + read('kit.js') + read('w-ui.js') + read('j-ui.js') + read('o-ui.js') + '}\n'
    + read('router.js')
)
out = read('page.html') + '<script>\n' + engines + '</script>\n<script>\n' + ui + '</script>\n</body></html>\n'
(ROOT / 'index.html').write_text(out, encoding='utf-8')
print('index.html', len(out))
