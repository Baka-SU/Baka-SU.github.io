#!/usr/bin/env node
// One-shot helper to align Hosted Weblate `website-*` components with BakaSU's BCP-47 docs layout.
// Usage:
//   node scripts/configure-weblate.mjs --dry-run
//   WEBLATE_TOKEN=<token> node scripts/configure-weblate.mjs
//
// Only touches `website-*` components in project `bakasu`. Leaves `manager-common`,
// `manager-wear` (Android XML), and `glossary` untouched.

const API_BASE = "https://hosted.weblate.org/api";
const PROJECT = "bakasu";
const DRY_RUN = process.argv.includes("--dry-run");
const TOKEN = process.env.WEBLATE_TOKEN?.trim() || "";

if (!DRY_RUN && !TOKEN) {
  console.error("Missing WEBLATE_TOKEN. Run with --dry-run to preview changes without a token.");
  process.exit(1);
}

const headers = {
  "Content-Type": "application/json",
  ...(TOKEN ? { Authorization: `Token ${TOKEN}` } : {}),
};

async function api(path, options = {}) {
  const url = path.startsWith("http") ? path : `${API_BASE}${path}`;
  const res = await fetch(url, { ...options, headers: { ...headers, ...options.headers } });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`${options.method || "GET"} ${url} -> ${res.status}: ${text.slice(0, 400)}`);
  }
  return text ? JSON.parse(text) : null;
}

const data = await api(`/projects/${PROJECT}/components/?page_size=100`);
const components = data.results ?? [];
const websiteComponents = components.filter((c) => c.slug.startsWith("website-"));
const indexComp = websiteComponents.find((c) => c.slug === "website-index");

console.log(`Found ${components.length} components (${websiteComponents.length} website-*).`);
console.log(DRY_RUN ? "Mode: DRY RUN (no changes will be written)\n" : "Mode: APPLY\n");

const desiredPatch = {
  language_code_style: "bcp",
  new_lang: "contact",
};

let patchedCount = 0;
for (const comp of websiteComponents) {
  const patch = {};
  if (comp.language_code_style !== desiredPatch.language_code_style) {
    patch.language_code_style = desiredPatch.language_code_style;
  }
  if (comp.new_lang !== desiredPatch.new_lang) {
    patch.new_lang = desiredPatch.new_lang;
  }
  if (!Object.keys(patch).length) {
    console.log(`OK    ${comp.slug}`);
    continue;
  }
  patchedCount++;
  console.log(`PATCH ${comp.slug} -> ${JSON.stringify(patch)}`);
  if (!DRY_RUN) {
    await api(`/components/${PROJECT}/${comp.slug}/`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  }
}

const hasSponsors = websiteComponents.some((c) => c.filemask === "docs/*/sponsors.md");
if (hasSponsors) {
  console.log("\nOK    website-sponsors (docs/*/sponsors.md) already exists");
} else if (indexComp) {
  const payload = {
    name: "Website: sponsors.md",
    slug: "website-sponsors",
    file_format: "markdown",
    filemask: "docs/*/sponsors.md",
    template: "docs/en/sponsors.md",
    source_language: "en",
    vcs: indexComp.vcs || "github",
    repo: indexComp.repo,
    push: indexComp.push || indexComp.repo,
    branch: indexComp.branch || "main",
    push_branch: indexComp.push_branch || "weblate-main",
    language_code_style: "bcp",
    new_lang: "contact",
    edit_template: false,
    manage_units: false,
    push_on_commit: true,
    allow_translation_propagation: true,
  };
  console.log(`\nPOST  /projects/${PROJECT}/components/ -> ${JSON.stringify(payload, null, 2)}`);
  if (!DRY_RUN) {
    await api(`/projects/${PROJECT}/components/`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
}

console.log(`\nSummary: ${patchedCount} component(s) to patch, sponsors component: ${hasSponsors ? "exists" : "to create"}.`);
console.log("\nSkipped (left untouched): glossary, manager-common, manager-wear.");
console.log("Reminder:");
console.log("  - `language_aliases` is project-level (affects Android manager-* XML too) and uses `repo_code:weblate_code` order, so review it carefully in Weblate UI before editing.");
console.log("  - PR #57 still carries legacy `:::` callout strings cached in Weblate; after locking/saving pending work, update or reset Weblate so it pulls clean HTML comment markers from `main`.");
console.log("  - Revoke your temporary WEBLATE_TOKEN after running this script.");
