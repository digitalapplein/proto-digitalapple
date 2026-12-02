from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'source'
SHORT = SOURCE / 'short'


def write_page(source, target, replacements):
    html = source.read_text(encoding='utf-8')
    for marker, value in replacements.items():
        if marker not in html:
            raise ValueError(f'{source.name} is missing {marker}')
        html = html.replace(marker, value)
    (ROOT / target).write_text(html, encoding='utf-8')
    print(f'Built {target}')


def read(path):
    return path.read_text(encoding='utf-8')


def build():
    symbols = read(SHORT / 'logo-symbol.svg')
    write_page(SHORT / 'index.src.html', 'check.html', {
        '/*STYLES*/': read(SHORT / 'styles.css') + '\n' + read(SOURCE / 'design.css'),
        '<!--SYMBOLS-->': symbols,
        '/*LOGIC*/': read(SHORT / 'logic.js'),
        '/*DROPDOWNS*/': read(SOURCE / 'dropdowns.js'),
        '/*APP*/': read(SHORT / 'app.js'),
    })
    write_page(SOURCE / 'hub' / 'hub.src.html', 'index.html', {'<!--SYMBOLS-->': symbols})


if __name__ == '__main__':
    build()
