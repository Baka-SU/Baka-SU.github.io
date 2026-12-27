import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { markdownToMdast } from "satteri";
import { normalizeLocale } from "../scripts/locales.mjs";
import { rebrand } from "../scripts/rebrand.mjs";

const homeAction = z.object({ text: z.string(), link: z.string(), theme: z.string().optional() });
const homeFeature = z.object({ title: z.string(), details: z.string(), link: z.string().optional() });

interface MdNode {
  type: string;
  value?: string;
  depth?: number;
  children?: MdNode[];
}
const plain = (node: MdNode): string => node.value ?? (node.children ?? []).map(plain).join("");

function extractTitleFromFile(filePath: string, fallback: string) {
  try {
    const raw = readFileSync(resolve(filePath), "utf8").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    const body = raw.replace(/^---\n[\s\S]*?\n---\n?/, "");
    const tree = markdownToMdast(body) as unknown as MdNode;
    const heading = tree.children?.find((node) => node.type === "heading" && node.depth === 1);
    const title = heading ? plain(heading).replace(/\s*\{#[^}]+\}\s*$/, "").trim() : "";
    return rebrand(title || fallback);
  } catch {
    return rebrand(fallback);
  }
}

function localizeHeroLink(id: string, link: string) {
  if (/^(?:[a-z][\w+.-]*:|\/\/|#)/i.test(link)) return link;
  const firstSegment = id.split("/")[0];
  const locale = normalizeLocale(firstSegment);
  const clean = link.replace(/^\.\//, "/").replace(/\.md(?=[?#]|$)/, "");
  const rooted = clean.startsWith("/") ? clean : `/${clean}`;
  if (!locale || locale === "en") return rooted;
  if (rooted === `/${locale}` || rooted.startsWith(`/${locale}/`)) return rooted;
  return `/${locale}${rooted}`;
}

function normalizeEntryData(id: string, filePath: string, raw: Record<string, unknown>) {
  const layout = raw.layout === "home" || raw.layout === "page" ? raw.layout : "docs";
  const rawHero = raw.hero as
    | {
        name?: string;
        text?: string;
        tagline?: string;
        actions?: { text: string; link: string; theme?: string }[];
      }
    | undefined;
  const rawSidebar = (raw.sidebar && typeof raw.sidebar === "object" ? raw.sidebar : {}) as Record<
    string,
    unknown
  >;
  const title =
    (typeof raw.title === "string" && raw.title.trim()) ||
    (layout === "home" && rawHero?.name) ||
    extractTitleFromFile(filePath, id);
  const nextData: Record<string, unknown> = {
    ...raw,
    title: rebrand(title),
    description: typeof raw.description === "string" ? rebrand(raw.description) : undefined,
    layout,
    template: layout === "home" ? "splash" : "doc",
    nav: typeof raw.nav === "boolean" ? raw.nav : true,
    sidebar: {
      label: typeof rawSidebar.label === "string" ? rawSidebar.label : undefined,
      order: typeof rawSidebar.order === "number" ? rawSidebar.order : undefined,
      hidden: raw.nav === false || layout === "page",
    },
    bakaSidebar: {
      label: typeof rawSidebar.label === "string" ? rawSidebar.label : undefined,
      order: typeof rawSidebar.order === "number" ? rawSidebar.order : undefined,
      group:
        typeof rawSidebar.group === "string" || rawSidebar.group === false
          ? rawSidebar.group
          : undefined,
      parent: typeof rawSidebar.parent === "string" ? rawSidebar.parent : undefined,
      collapsed: typeof rawSidebar.collapsed === "boolean" ? rawSidebar.collapsed : undefined,
    },
  };
  if (layout === "home" && rawHero) {
    nextData.bakaHero = rawHero;
    nextData.hero = {
      title: rawHero.name || title,
      tagline: rawHero.tagline || rawHero.text || "",
      actions: (rawHero.actions ?? []).map((action) => ({
        text: action.text,
        link: localizeHeroLink(id, rebrand(action.link)),
        variant: action.theme === "brand" ? "primary" : "secondary",
      })),
    };
  } else {
    delete nextData.hero;
  }
  return nextData;
}

// Wrap Astro's `glob()` loader so Weblate-synced `docs/<lang>/**/*.md` files
// work untouched with Starlight's required `title`, `template`, and `sidebar` fields.
function bakasuDocsLoader() {
  const inner = glob({
    pattern: ["*/**/*.md", "!public/**"],
    base: "./docs",
    generateId: ({ entry }) =>
      entry
        .replace(/^en\//, "")
        .replace(/\.md$/, "")
        .replace(/^([^/]+)\/index$/, "$1"),
  });
  return {
    name: "bakasu-docs-loader",
    async load(context: Parameters<typeof inner.load>[0]) {
      const parseData = ((props: Parameters<typeof context.parseData>[0]) => {
        const next = normalizeEntryData(
          props.id,
          props.filePath ?? "",
          (props.data ?? {}) as Record<string, unknown>,
        );
        return context.parseData({ ...props, data: next });
      }) as typeof context.parseData;
      await inner.load({ ...context, parseData });
    },
  };
}

const docs = defineCollection({
  loader: bakasuDocsLoader(),
  schema: docsSchema({
    extend: z.object({
      layout: z.enum(["docs", "page", "home"]).default("docs"),
      nav: z.boolean().default(true),
      bakaSidebar: z
        .object({
          label: z.string().optional(),
          order: z.number().optional(),
          group: z.union([z.string(), z.literal(false)]).optional(),
          parent: z.string().optional(),
          collapsed: z.boolean().optional(),
        })
        .default({}),
      bakaHero: z
        .object({
          name: z.string(),
          text: z.string(),
          tagline: z.string(),
          actions: z.array(homeAction),
        })
        .optional(),
      features: z.array(homeFeature).optional(),
    }),
  }),
});

export const collections = { docs };
