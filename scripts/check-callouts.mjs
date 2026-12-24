import { globSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { htmlToHast, markdownToHtml } from "satteri";
import { containerMarker } from "./containers.mjs";
import { docsMarkdown } from "./docs-plugin.mjs";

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
for (const file of globSync("docs/*/**/*.md", { exclude: ["docs/public/**"] })) {
  const source = readFileSync(file, "utf8");
  if (!source.includes("<!--") && !source.includes(":::")) continue;
  try {
    const { html } = markdownToHtml(source, {
      fileURL: pathToFileURL(file),
      mdastPlugins: [docsMarkdown],
      features: { gfm: true, smartPunctuation: false },
    });
    // HTML parsing implicitly closes an unterminated aside at end of file.
    if (html.match(/<aside\b/g)?.length !== html.match(/<\/aside>/g)?.length) {
      throw new Error("Unclosed callout; missing closing comment");
    }
    check(htmlToHast(html, { fragment: true }));
  } catch (error) {
    console.error(`${file}: ${error.message}`);
    process.exitCode = 1;
  }
  checked++;
}
console.log(`Checked callouts in ${checked} documents`);
