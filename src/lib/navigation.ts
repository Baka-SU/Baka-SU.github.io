import { docMeta, isChinese, pagePath, localeOf, isHome } from "./docs";
import { buildNavigation } from "./navigation-tree.mjs";
export { topNavigation } from "./top-navigation";
import { getCollection } from "astro:content";
export type Language = string;
export const prefix = (lang: Language) => lang === "en" ? "" : "/" + lang;
const entries = await getCollection("docs");
const pages = entries.filter(page => !isHome(page) && ["en", "zh-Hans"].includes(localeOf(page)));
const languages = [...new Set(entries.map(localeOf))].sort();
export const routes = new Set(entries.map(page => pagePath(page.id).replace(/\/$/, "") || "/"));
const localized = (path: string, lang: Language) => prefix(lang) + (path === "/" ? "" : path) || "/";
export const href = (path: string, lang: Language) => {
  const url = localized(path, lang);
  return routes.has(url) ? url : path;
};
export const alternatives = (path: string) => languages
  .map(lang => ({ lang, url: localized(path, lang) }))
  .filter(item => routes.has(item.url));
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
