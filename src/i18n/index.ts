import ru from './ru.json';
import en from './en.json';

export type Lang = 'ru' | 'en';
export type Dict = typeof ru;

const dicts: Record<Lang, Dict> = { ru, en: en as Dict };

/** Словарь текстов для языка страницы */
export function t(lang: Lang): Dict {
    return dicts[lang];
}

/** Адрес парной страницы на другом языке */
export function altPath(lang: Lang): string {
    return lang === 'ru' ? '/en/' : '/';
}
