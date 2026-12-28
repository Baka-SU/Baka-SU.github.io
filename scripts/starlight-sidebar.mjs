import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { markdownToMdast } from "satteri";
import { parse as parseYaml } from "yaml";
import { buildNavigation } from "../src/lib/navigation-tree.mjs";
import { bcp47Locale } from "./locales.mjs";
import { rebrand } from "./rebrand.mjs";

const docsRoot = join(process.cwd(), "docs");
const zhTranslationKey = bcp47Locale("zh-Hans");

function walkMarkdown(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMarkdown(full));
    else if (entry.name.endsWith(".md")) out.push(full);
  }
  return out;
}

function splitFrontmatter(raw) {
  const text = raw.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: text };
  try {
    return { data: parseYaml(match[1]) ?? {}, body: match[2] };
  } catch {
    return { data: {}, body: match[2] };
  }
}

const plain = (node) => node.value ?? (node.children ?? []).map(plain).join("");

function readDocTitle(body, fallback) {
  const tree = markdownToMdast(body);
  const heading = tree.children?.find((node) => node.type === "heading" && node.depth === 1);
  const raw = heading ? plain(heading).replace(/\s*\{#[^}]+\}\s*$/, "").trim() : "";
  return rebrand(raw || fallback);
}

function loadLocalePages(locale, zh) {
  const base = join(docsRoot, locale);
  const pages = [];
  for (const file of walkMarkdown(base)) {
    const rel = relative(base, file).split(sep).join("/").replace(/\.md$/, "");
    const { data, body } = splitFrontmatter(readFileSync(file, "utf8"));
    if (data.layout === "home") continue;
    const path = "/" + rel.replace(/(^|\/)index$/, "");
    const title = rebrand((data.title || readDocTitle(body, rel)).trim());
    const sidebar = data.sidebar && typeof data.sidebar === "object" ? data.sidebar : {};
    pages.push({
      path,
      title,
      zh,
      hidden: data.nav === false || data.layout === "page",
      label: sidebar.label,
      order: sidebar.order,
      group: sidebar.group,
      parent: sidebar.parent,
      collapsed: sidebar.collapsed,
    });
  }
  return pages;
}

function toStarlightItems(items) {
  return items.map((item) => {
    const translations =
      item.title[1] && item.title[1] !== item.title[0]
        ? { [zhTranslationKey]: item.title[1] }
        : undefined;
    if (item.items?.length) {
      return {
        label: item.title[0],
        ...(translations ? { translations } : {}),
        collapsed: Boolean(item.collapsed),
        items: item.path
          ? [
              {
                label: item.title[0],
                ...(translations ? { translations } : {}),
                slug: item.path.replace(/^\/+/, ""),
                attrs: { "data-group-page": "true" },
              },
              ...toStarlightItems(item.items),
            ]
          : toStarlightItems(item.items),
      };
    }
    return {
      label: item.title[0],
      ...(translations ? { translations } : {}),
      slug: item.path.replace(/^\/+/, ""),
    };
  });
}

export function buildStarlightSidebar() {
  const pages = [...loadLocalePages("en", false), ...loadLocalePages("zh-Hans", true)];
  return toStarlightItems(buildNavigation(pages));
}
