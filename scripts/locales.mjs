// Single source of truth for locale normalization, RTL direction, display names,
// Open Graph locale codes, and `@astrojs/sitemap` i18n mappings.
export const LOCALES = [
  "en",
  "ar",
  "az",
  "be",
  "bn",
  "bs",
  "da",
  "de",
  "es-ES",
  "et",
  "fa",
  "fil",
  "fr",
  "gl",
  "gv",
  "he",
  "hi-IN",
  "hr",
  "hu",
  "id-ID",
  "it",
  "ja-JP",
  "kn",
  "ko",
  "lt",
  "lv",
  "mr",
  "ms",
  "nl",
  "pl",
  "pt",
  "ro",
  "ru-RU",
  "sl",
  "sr",
  "te",
  "th",
  "tk",
  "tr",
  "uk",
  "vi-VN",
  "zh-Hans",
  "zh-Hant",
];

const LOCALE_BY_KEY = new Map(LOCALES.map((locale) => [locale.toLowerCase(), locale]));

// Chosen directory codes differ from some Weblate/BCP variants; keep both
// spellings working so pending Weblate commits cannot recreate duplicates.
const LOCALE_ALIASES = new Map([
  ["bn-bd", "bn"],
  ["es", "es-ES"],
  ["es-gt", "es-ES"],
  ["hi", "hi-IN"],
  ["id", "id-ID"],
  ["ja", "ja-JP"],
  ["jp", "ja-JP"],
  ["jp-jp", "ja-JP"],
  ["pt-br", "pt"],
  ["ru", "ru-RU"],
  ["vi", "vi-VN"],
  ["zh", "zh-Hans"],
  ["zh-cn", "zh-Hans"],
  ["zh-tw", "zh-Hant"],
  ["zh-hant-hk", "zh-Hant"],
  ["hr-ba", "hr"],
]);

const RTL_LOCALES = new Set(["ar", "fa", "he"]);

/** @param {string | undefined} value */
export const normalizeLocale = (value) => {
  if (!value) return undefined;
  const key = value.replace(/_/g, "-").toLowerCase();
  return LOCALE_BY_KEY.get(key) ?? LOCALE_ALIASES.get(key);
};

/** @param {string} lang */
export const isRtl = (lang) => RTL_LOCALES.has(normalizeLocale(lang) ?? lang);

/** @param {string} lang */
export const languageName = (lang) => {
  try {
    return new Intl.DisplayNames([lang], { type: "language" }).of(lang) || lang;
  } catch {
    return lang;
  }
};

/** @param {string} lang */
export const ogLocale = (lang) => {
  if (lang === "en") return "en_US";
  if (lang === "zh-Hans") return "zh_CN";
  if (lang === "zh-Hant") return "zh_TW";
  return lang.replaceAll("-", "_");
};

/** @param {string} lang */
export const bcp47Locale = (lang) => {
  if (lang === "zh-Hans") return "zh-CN";
  if (lang === "zh-Hant") return "zh-TW";
  return lang;
};

// `@astrojs/sitemap` requires valid BCP 47 values containing only ASCII letters and hyphens.
export const sitemapLocales = Object.fromEntries(
  LOCALES.map((locale) => [locale, bcp47Locale(locale)]),
);

// `@astrojs/starlight` `locales` config (English served at root `/`).
export const starlightLocales = Object.fromEntries(
  LOCALES.map((locale) => {
    const lang = bcp47Locale(locale);
    if (locale === "en") return ["root", { label: "English", lang: "en" }];
    return [
      locale,
      {
        label: languageName(locale),
        lang,
        ...(isRtl(locale) ? { dir: "rtl" } : {}),
      },
    ];
  }),
);
