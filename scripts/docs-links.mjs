import { existsSync } from "node:fs";
import { join } from "node:path";

export const SITE = "https://bakasu.org";

// Resolve Weblate's English links relative to the Markdown source, even when
// the generated HTML is served with a trailing slash.
export function localizedLink(url, source, root) {
  const [locale, ...parts] = source.split("/");
  if (!locale || locale === "en" || !parts.length || !url || /^[#?]/.test(url)) return url;
  const target = URL.parse(url, SITE + "/" + parts.join("/"));
  if (!target || target.origin !== SITE) return url;

  const path = target.pathname.replace(/^\/en(?=\/|$)/, "").replace(/\.md$/, "");
  const page = path.replace(/\/$/, "").replace(/\/index$/, "");
  const hasPage = (lang) =>
    (page && existsSync(join(root, lang, page + ".md"))) ||
    existsSync(join(root, lang, page, "index.md"));
  const suffix = (path.endsWith("/") ? "/" : "") + target.search + target.hash;
  if (hasPage(locale)) return "/" + locale + page + suffix;
  if (hasPage("en")) return (page || "/") + target.search + target.hash;
  return url;
}
