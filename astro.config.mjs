import { copyFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import vue from "@astrojs/vue";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import Icons from "unplugin-icons/vite";
import { satteri } from "@astrojs/markdown-satteri";
import { docsMarkdown } from "./scripts/docs-plugin.mjs";
import { sitemapLocales, starlightLocales } from "./scripts/locales.mjs";
import { buildStarlightSidebar } from "./scripts/starlight-sidebar.mjs";

// Legacy `/path.html` aliases for bookmarked VitePress URLs.
function legacyHtmlAliases() {
  const walk = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
    );
  return {
    name: "bakasu-legacy-html-aliases",
    hooks: {
      "astro:build:done": ({ dir }) => {
        const out = resolve(fileURLToPath(dir));
        for (const file of walk(out)) {
          if (!file.endsWith("/index.html") || dirname(file) === out) continue;
          copyFileSync(file, `${dirname(file)}.html`);
        }
      },
    },
  };
}

export default defineConfig({
  site: "https://bakasu.org",
  output: "static",
  publicDir: "./docs/public",
  integrations: [
    starlight({
      title: "BakaSU",
      description:
        "KernelSU-based ROOT with enhanced Non-GKI compatibility, minimal hooks, and multi-manager support.",
      locales: starlightLocales,
      defaultLocale: "root",
      disable404Route: true,
      pagefind: true,
      lastUpdated: false,
      markdown: {
        processedDirs: ["./docs"],
      },
      editLink: {
        baseUrl: "https://github.com/Baka-SU/Baka-SU.github.io/edit/main/",
      },
      social: [
        { icon: "github", label: "GitHub", href: "https://github.com/Baka-SU" },
        { icon: "telegram", label: "Telegram", href: "https://t.me/BAKASU_grp" },
      ],
      expressiveCode: {
        themes: ["github-light", "github-dark"],
        useStarlightDarkModeSwitch: true,
        shiki: {
          langAlias: { rc: "ini" },
        },
        styleOverrides: {
          borderRadius: "0.75rem",
          codeFontFamily: "var(--font-mono)",
          codeFontSize: "0.84375rem",
          codeLineHeight: "1.55",
          frames: {
            shadowColor: "none",
            editorActiveTabIndicatorHeight: "0",
            terminalTitlebarDotsOpacity: "0",
          },
        },
      },
      customCss: ["./src/styles/starlight.css"],
      sidebar: buildStarlightSidebar(),
      components: {
        Head: "./src/components/starlight/Head.astro",
        SiteTitle: "./src/components/starlight/SiteTitle.astro",
        PageFrame: "./src/components/starlight/PageFrame.astro",
        Sidebar: "./src/components/starlight/Sidebar.astro",
        PageTitle: "./src/components/starlight/PageTitle.astro",
        TableOfContents: "./src/components/starlight/TableOfContents.astro",
        Footer: "./src/components/starlight/Footer.astro",
      },
      head: [
        { tag: "meta", attrs: { name: "color-scheme", content: "light dark" } },
        { tag: "link", attrs: { rel: "describedby", href: "/llms.txt", type: "text/plain" } },
        { tag: "link", attrs: { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" } },
        { tag: "meta", attrs: { property: "og:image", content: "https://bakasu.org/social-card.png" } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
        { tag: "meta", attrs: { name: "twitter:image", content: "https://bakasu.org/social-card.png" } },
      ],
    }),
    vue(),
    sitemap({
      filter: (page) => !page.endsWith("/404"),
      i18n: { defaultLocale: "en", locales: sitemapLocales },
    }),
    legacyHtmlAliases(),
  ],
  markdown: {
    processor: satteri({ features: { gfm: true, smartPunctuation: false }, mdastPlugins: [docsMarkdown] }),
    shikiConfig: {
      themes: { light: "github-light", dark: "github-dark" },
      langAlias: { rc: "ini" },
      wrap: false,
    },
  },
  vite: {
    plugins: [tailwindcss(), Icons({ compiler: "astro" })],
    worker: { format: "es" },
  },
  devToolbar: { enabled: false },
});
