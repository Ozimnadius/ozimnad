# ozimnad.netlify.app — сайт-портфолио Михаила Серегина

Одностраничный сайт на [Astro 5](https://astro.build): русская версия на `/`, английская на `/en/`. Публикуется на Netlify автоматически при пуше в ветку `main`.

## Запуск

```sh
npm install
npm run dev      # локально: http://localhost:4321
npm run check    # сборка + проверка обеих версий (scripts/check-build.mjs)
```

## Где что лежит

| Что | Где |
|---|---|
| Тексты на русском и английском | `src/i18n/ru.json`, `src/i18n/en.json` |
| Работы портфолио | `src/data/portfolio.json` (`featured`, `title`, `stack`, `role` — для избранных; порядок избранных — `featuredOrder`) |
| Модули и инструменты | `src/data/modules.json` |
| Технологии (слайдер) | `src/data/techs.json` |
| Соцсети в шапке | `src/data/socials.json` (`langs` — на каких языках показывать) |
| Разметка главной | `src/components/Home.astro` (страницы `src/pages/index.astro` и `src/pages/en/index.astro` только передают язык) |
| Картинки | `public/images/` (пути всегда абсолютные: `/images/...`) |
| Шрифты | `public/fonts/` (латиница — Muli и Montserrat, кириллица — Mulish и Montserrat из @fontsource, лицензия OFL) |

## Как добавить работу в портфолио

1. Положить `img.webp` (полный скриншот) и `thumb.webp` (ширина 400 px) в `public/images/portfolio/<папка>/`.
2. Добавить запись в `src/data/portfolio.json`: `type` (`shop`, `corp`, `land`, `other`), `img`, `thumb`, `link`.
3. Чтобы работа попала в избранные — добавить `featured: true`, `title`, `stack`, `role: { ru, en }` и её `link` в `featuredOrder`.
   - Работа без публичного адреса (например, закрытый проект) — вместо `link` задать `id` и его же вписать в `featuredOrder`; кнопки «На сайт» у неё не будет.
   - Если картинка с текстом и нужна английская версия — добавить `imgEn` и `thumbEn`, на `/en/` покажутся они.
4. Запустить `npm run check`.
