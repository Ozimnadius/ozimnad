// Проверка собранного сайта: node scripts/check-build.mjs (после astro build)
import { existsSync, readFileSync } from 'node:fs';

const files = { ru: 'dist/index.html', en: 'dist/en/index.html' };
const errors = [];
const html = {};

for (const [lang, file] of Object.entries(files)) {
    if (!existsSync(file)) {
        errors.push(`нет файла ${file}`);
        continue;
    }
    html[lang] = readFileSync(file, 'utf8');
}

const has = (lang, s) => html[lang]?.includes(s);
const expect = (cond, msg) => { if (!cond) errors.push(msg); };

if (html.ru && html.en) {
    // Задача 1: каркас
    expect(has('ru', '<html lang="ru"'), 'RU: нет <html lang="ru">');
    expect(has('en', '<html lang="en"'), 'EN: нет <html lang="en">');
    expect(has('ru', 'href="/en/"'), 'RU: нет ссылки на /en/');
    expect(/href="\/"/.test(html.en), 'EN: нет ссылки на /');
    for (const lang of ['ru', 'en']) {
        expect(!/(src|href)="images\//.test(html[lang]), `${lang}: относительный путь images/`);
    }
}

if (errors.length) {
    console.error('ПРОВЕРКА НЕ ПРОЙДЕНА:\n- ' + errors.join('\n- '));
    process.exit(1);
}
console.log('Проверка пройдена');
