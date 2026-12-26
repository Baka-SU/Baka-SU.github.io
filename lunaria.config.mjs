import { html } from "@lunariajs/core";
import { defineConfig } from "@lunariajs/core/config";
import { LOCALES, languageName } from "./scripts/locales.mjs";

export default defineConfig({
  repository: {
    name: "Baka-SU/Baka-SU.github.io",
    branch: "main",
    hosting: "github",
  },
  sourceLocale: {
    label: "English",
    lang: "en",
  },
  locales: LOCALES.filter((lang) => lang !== "en").map((lang) => ({
    label: languageName(lang),
    lang,
  })),
  files: [
    {
      include: ["docs/en/**/*.md"],
      pattern: "docs/@lang/@path",
      type: "universal",
    },
  ],
  tracking: {
    ignoredKeywords: ["lunaria-ignore", "typo"],
  },
  outDir: "./dist/translations",
  dashboard: {
    title: "BakaSU Translation Status",
    description:
      "Live localization progress across all BakaSU documentation languages, synced via Hosted Weblate.",
    site: "https://bakasu.org/translations/",
    basesToHide: ["docs/"],
    favicon: {
      external: [{ link: "https://bakasu.org/favicon.svg", type: "image/svg+xml" }],
    },
  },
  renderer: {
    slots: {
      afterTitle: () => html`
        <p style="margin-top: 0.75rem;">
          Translations are managed on
          <a href="https://hosted.weblate.org/projects/bakasu/" target="_blank" rel="noopener noreferrer">
            Hosted Weblate
          </a>
          — please do not edit translated files under <code>docs/&lt;lang&gt;/</code> directly in Git.
          <a href="/">Back to BakaSU docs</a>
        </p>
      `,
    },
  },
});
