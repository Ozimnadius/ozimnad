// Проверка собранного сайта: node scripts/check-build.mjs (после astro build)
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const files = { ru: 'dist/index.html', en: 'dist/en/index.html' };
const errors = [];
const FEATURED = 21; // избранных работ: 18 на Битриксе + OpenCart, MODX, Laravel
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

    // Задача 2: тексты и контакты
    // Позиционирование: PHP-разработчик, Битрикс первым, затем другие CMS и Laravel
    expect(/PHP-разработчик: 1С[-‑]Битрикс, WordPress, OpenCart, MODX, Laravel/.test(html.ru), 'RU: нет позиционирования «PHP-разработчик: 1С-Битрикс, WordPress, OpenCart, MODX, Laravel»');
    expect(has('en', 'PHP developer: 1C-Bitrix, WordPress, OpenCart, MODX, Laravel'), 'EN: нет позиционирования «PHP developer: 1C-Bitrix, …»');
    expect(has('ru', 'Aspro') && has('en', 'Aspro'), 'нет упоминания Aspro');
    for (const lang of ['ru', 'en']) {
        expect(/обмен с 1С|1C data exchange/.test(html[lang]), `${lang}: нет обмена с 1С`);
    }
    for (const lang of ['ru', 'en']) {
        expect(!/don(&#39;|')t\s+like\s+backend/i.test(html[lang]), `${lang}: осталась фраза про бэкенд`);
    }
    expect(!html.en.includes('+7'), 'EN: есть телефон +7');
    expect(!/whatsapp/i.test(html.en), 'EN: есть WhatsApp');
    expect(has('ru', 'kwork.ru/user/mikhail-seregin'), 'RU: нет ссылки на Kwork');
    expect(has('en', 'ozimnad.claude@gmail.com'), 'EN: нет почты Gmail');
    expect(has('en', 't.me/ozimnadius'), 'EN: нет Telegram');

    // Задача 3: модули
    for (const lang of ['ru', 'en']) {
        expect(has(lang, 'id="modules"'), `${lang}: нет блока модулей`);
        for (const repo of ['webcomp.forms', 'webcomp.releasebuilder', 'claude-kit']) {
            expect(has(lang, `github.com/Ozimnadius/${repo}"`), `${lang}: нет ссылки на ${repo}`);
        }
    }

    // Задача 4: избранные работы
    for (const lang of ['ru', 'en']) {
        const featured = (html[lang].match(/portfolio__item--featured/g) || []).length;
        expect(featured === FEATURED, `${lang}: избранных работ ${featured}, нужно ${FEATURED}`);
        const captions = (html[lang].match(/class="portfolio__caption"/g) || []).length;
        expect(captions === FEATURED, `${lang}: подписей ${captions}, нужно ${FEATURED} (только у избранных)`);
        expect(!html[lang].includes('alt="lorem"'), `${lang}: остался alt="lorem"`);
        expect(has(lang, 'href="https://santekhaqua.ru/"'), `${lang}: нет Santekhaqua`);
        // Кейсы на других CMS и Laravel
        expect(has(lang, 'OpenCart / ocStore') && has(lang, 'href="https://mistercrab.ru/"'), `${lang}: нет кейса Mr. Crab (OpenCart)`);
        expect(/portfolio__caption-stack[^>]*>MODX</.test(html[lang]) && has(lang, 'href="https://starexservice.ru/"'), `${lang}: нет кейса Starex Service (MODX)`);
        expect(has(lang, 'Laravel 13, Filament 5'), `${lang}: нет Laravel-кейса`);
        expect(!/github\.com\/Ozimnadius\/pult/i.test(html[lang]), `${lang}: ссылка на закрытый репозиторий pult`);
    }
    expect(has('ru', '/images/portfolio/pult/thumb.webp') && has('en', '/images/portfolio/pult/thumb-en.webp'), 'обложки Laravel-кейса не по языкам');
    expect(has('ru', '>Магазины<'), 'RU: фильтр не переведён');

    // Финальное ревью: подписи EN без кириллицы, полные адреса hreflang
    const enTitles = [...html.en.matchAll(/class="portfolio__caption-title"[^>]*>([^<]*)</g)].map((m) => m[1]);
    expect(enTitles.length === FEATURED, `EN: названий избранных ${enTitles.length}, нужно ${FEATURED}`);
    const cyr = enTitles.filter((s) => /[А-Яа-яЁё]/.test(s));
    expect(cyr.length === 0, `EN: названия на кириллице: ${cyr.join(', ')}`);
    for (const lang of ['ru', 'en']) {
        expect(has(lang, 'hreflang="ru" href="https://ozimnad.netlify.app/"'), `${lang}: hreflang ru не полный`);
        expect(has(lang, 'hreflang="en" href="https://ozimnad.netlify.app/en/"'), `${lang}: hreflang en не полный`);
        expect(has(lang, 'hreflang="x-default" href="https://ozimnad.netlify.app/"'), `${lang}: нет x-default`);
    }
    expect(has('ru', 'rel="canonical" href="https://ozimnad.netlify.app/"'), 'RU: нет canonical');
    expect(has('en', 'rel="canonical" href="https://ozimnad.netlify.app/en/"'), 'EN: нет canonical');

    // Кириллица в шрифтах (найдено при проверке в браузере)
    const css = readdirSync('dist/_astro').filter((f) => f.endsWith('.css')).map((f) => readFileSync(`dist/_astro/${f}`, 'utf8')).join('');
    for (const font of ['mulish-cyrillic-400', 'mulish-cyrillic-700', 'montserrat-cyrillic-400']) {
        expect(css.includes(font), `нет кириллического шрифта ${font}`);
    }
}

if (errors.length) {
    console.error('ПРОВЕРКА НЕ ПРОЙДЕНА:\n- ' + errors.join('\n- '));
    process.exit(1);
}
console.log('Проверка пройдена');
