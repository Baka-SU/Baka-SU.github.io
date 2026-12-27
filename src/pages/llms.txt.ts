import type { APIRoute } from "astro";
import { SITE, getAllPortable, llmsSummary, markdownExportSlug } from "../lib/docs";
import { languageName } from "../../scripts/locales.mjs";

export const GET: APIRoute = async () => {
  const entries = await getAllPortable();
  const languages = [...new Set(entries.map(entry => entry.lang))].sort();
  const list = (lang: string) =>
    entries
      .filter((e) => e.lang === lang)
      .map((e) => `- [${e.content.match(/^# (.+)$/m)?.[1] ?? e.id}](${SITE}/${markdownExportSlug(e.id)}.md)`)
      .join("\n");
  return new Response(
    llmsSummary + languages.map(lang => `\n## Documentation (${languageName(lang)})\n\n${list(lang)}\n`).join(""),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
};
