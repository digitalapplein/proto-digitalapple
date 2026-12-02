from build import SOURCE, SHORT, read, write_page

LONG = SOURCE / 'long'

write_page(LONG / 'full.src.html', 'full.html', {
    '/*STYLES*/': '\n'.join(read(file) for file in (
        SHORT / 'styles.css', LONG / 'full.css', SOURCE / 'design.css'
    )),
    '<!--SYMBOLS-->': read(SHORT / 'logo-symbol.svg'),
    '/*LOGIC*/': read(SHORT / 'logic.js'),
    '/*DATA*/': read(LONG / 'full-data.js'),
    '/*DROPDOWNS*/': read(SOURCE / 'dropdowns.js'),
    '/*APP*/': read(LONG / 'full-app.js'),
})
