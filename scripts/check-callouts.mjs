import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { htmlToHast, markdownToHtml } from "satteri";
import { containerMarker } from "./containers.mjs";
import { docsMarkdown } from "./docs-plugin.mjs";

function collectMarkdown(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (full === join("docs", "public")) continue;
      files.push(...collectMarkdown(full));
    } else if (entry.name.endsWith(".md")) {
      files.push(full);
    }
  }
  return files;
}

const normalizeSource = (raw) => raw.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");

// Check the rendered result, including any legacy markers left by a stale translation.
function check(node, inCallout = false) {
  if (node.tagName === "code" || node.tagName === "pre") return;
  if (node.type === "comment" && containerMarker.test(`<!--${node.value}-->`)) {
    throw new Error(`Unrendered container: ${node.value.trim()}`);
  }
  if (node.type === "text" && /(?:^|\s):::/.test(node.value)) {
    throw new Error("Replace legacy ::: markers with standalone HTML comments");
  }
  if (inCallout && /^(?:aside|h[1-6])$/.test(node.tagName)) {
    throw new Error("Callout extends into the next section or callout; check its closing comment");
  }
  if (node.tagName === "aside") {
    const blocks = node.children.filter((child) => child.type === "element");
    if (blocks.length < 2) throw new Error("Callout has a title but no body");
    inCallout = true;
  }
  for (const child of node.children ?? []) check(child, inCallout);
}

let checked = 0;
for (const file of collectMarkdown("docs")) {
  const source = normalizeSource(readFileSync(file, "utf8"));
  if (!source.includes("<!--") && !source.includes(":::") && !source.includes("<Badge")) continue;
  try {
    const { html } = markdownToHtml(source, {
      fileURL: pathToFileURL(file),
      mdastPlugins: [docsMarkdown],
      features: { gfm: true, smartPunctuation: false },
    });
    // HTML parsing implicitly closes unterminated containers at end of file.
    if ((html.match(/<aside\b/g)?.length ?? 0) !== (html.match(/<\/aside>/g)?.length ?? 0)) {
      throw new Error("Unclosed callout; missing closing comment");
    }
    if ((html.match(/<details\b/g)?.length ?? 0) !== (html.match(/<\/details>/g)?.length ?? 0)) {
      throw new Error("Unclosed details block; missing closing comment");
    }
    check(htmlToHast(html, { fragment: true }));
  } catch (error) {
    const display = relative(process.cwd(), file).split(sep).join("/");
    console.error(`${display}: ${error.message}`);
    process.exitCode = 1;
  }
  checked++;
}
console.log(`Checked callouts in ${checked} documents`);
