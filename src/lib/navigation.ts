import { docMeta, isChinese, pagePath, localeOf, isHome, sharedPath } from "./docs";
import { buildNavigation } from "./navigation-tree.mjs";
export { topNavigation } from "./top-navigation";
import { getCollection } from "astro:content";
export type Language = string;
export const prefix = (lang: Language) => lang === "en" ? "" : "/" + lang;
const entries = await getCollection("docs");
const pages = entries.filter(page => !isHome(page) && ["en", "zh-Hans"].includes(localeOf(page)));
const languages = [...new Set(entries.map(localeOf))].sort();
export const routes = new Set(entries.map(page => pagePath(page.id).replace(/\/$/, "") || "/"));

const routeKey = (path: string) => path.replace(/\/$/, "") || "/";
const routeByLanguage = new Map<string, Map<string, string>>();
const canonicalRoute = (path: string, lang: Language) =>
  pagePath(lang === "en" ? path.replace(/^\//, "") : `${lang}${path === "/" ? "" : path}`);
for (const entry of entries) {
  const lang = localeOf(entry);
  const page = sharedPath(entry);
  const route = routeKey(pagePath(entry.id));
  const languageRoutes = routeByLanguage.get(lang) ?? new Map<string, string>();
  routeByLanguage.set(lang, languageRoutes);
  const existing = languageRoutes.get(page);
  // If both the old (`es-ES/...`) and new (`es/...`) directory exist for the
  // same page, prefer the canonical directory; otherwise keep whichever route
  // Weblate actually generated.
  if (!existing || route === routeKey(canonicalRoute(page, lang))) {
    languageRoutes.set(page, route);
  }
}

export const routeFor = (path: string, lang: Language) => routeByLanguage.get(lang)?.get(routeKey(path)) ?? null;
export const href = (path: string, lang: Language) => routeFor(path, lang) ?? path;
export const alternatives = (path: string) => languages
  .map(lang => ({ lang, url: routeFor(path, lang) }))
  .filter((item): item is { lang: Language; url: string } => Boolean(item.url));
export const languageName = (lang: string) => new Intl.DisplayNames([lang], { type: "language" }).of(lang);
export interface NavItem {
  title: [string, string];
  path?: string;
  collapsed?: boolean;
  items?: NavItem[];
}
export const navigation: NavItem[] = buildNavigation(
  pages.map((page) => ({
    path: docMeta(page).path,
    title: docMeta(page).title,
    zh: isChinese(page),
    hidden: !page.data.nav || page.data.layout === "page",
    ...page.data.sidebar,
  })),
);
function flatten(items: NavItem[]): { path: string; label: [string, string] }[] {
  return items.flatMap((item) => [
    ...(item.path ? [{ path: item.path, label: item.title }] : []),
    ...flatten(item.items || []),
  ]);
}
export const allPages = flatten(navigation);
export const copy = (lang: Language) => ({
  docs: lang === "zh-Hans" ? "指导" : "Guide",
  search: lang === "zh-Hans" ? "搜索文档" : "Search docs",
  menu: lang === "zh-Hans" ? "菜单" : "Menu",
  onPage: lang === "zh-Hans" ? "本页目录" : "On this page",
  edit: lang === "zh-Hans" ? "在 GitHub 上编辑此页面" : "Edit page on GitHub",
  previous: lang === "zh-Hans" ? "上一页" : "Previous page",
  next: lang === "zh-Hans" ? "下一页" : "Next page",
});

export function breadcrumbItems(path: string, lang: Language) {
  const find = (items: NavItem[], parents: NavItem[] = []): NavItem[] | undefined => {
    for (const item of items) {
      if (item.path === path) return [...parents, item];
      const found = item.items && find(item.items, [...parents, item]);
      if (found) return found;
    }
  };
  const index = lang === "zh-Hans" ? 1 : 0;
  return [
    { name: lang === "zh-Hans" ? "首页" : "Home", path: href("/", lang) },
    ...(
      find(navigation) ||
      (path === "/sponsors" ? [{ title: ["Sponsors", "赞助"] as [string, string], path }] : [])
    ).map((item) => {
      const name = item.title[index];
      return item.path ? { name, path: href(item.path, lang) } : { name, path: undefined };
    }),
  ];
}
