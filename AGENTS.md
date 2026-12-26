# AGENTS.md

Instructions for AI agents working in `Baka-SU.github.io` (BakaSU documentation, built with Astro 7, Tailwind CSS v4, TypeScript 7.1+, Vue 3, Sätteri, and Rust/wasm-pack).

## Research First (Mandatory)

Before writing or changing config, build scripts, or framework code in this repo:

1. **Search and fetch the latest official docs** for the relevant tool/version (Astro 7, TypeScript 7.1+ content mappers, Tailwind CSS v4, Vue 3, Vite 8 / Rolldown, Sätteri, `wasm-pack`, etc.). Do not rely on memory for APIs, compiler flags, or breaking changes.
2. **Inspect installed packages locally** (`node_modules/<pkg>/package.json`, `README.md`, presets such as `node_modules/astro/tsconfigs/*.json`, and CLI `--help` output) before configuring options or assuming compatibility.
3. **Read existing code and callers** before editing so changes match this repo's conventions and stay minimal.

## Verification

- Run `bun run check` (`scripts/check-callouts.mjs` + `astro sync` + `tsc --noEmit --runExternalCode`) after code, component, or config changes.
- Run `bun run docs:build` after changes to `astro.config.mjs`, Markdown plugins, `tools/gki-lkm-patcher/`, or build/asset pipelines.
- Note: `astro check` does not support TypeScript 7; type-checking uses native TypeScript 7.1 `contentMappers` (`@astrojs/ts-content-mapper` and `@vue/content-mapper`).
- In sandboxed environments where Astro telemetry hits `EPERM`, prefix Astro commands with `ASTRO_TELEMETRY_DISABLED=1`.

## Repo Conventions

- **Translations**: English (`docs/en/`) is the source language. Do not edit translated docs under `docs/<language>/` directly — translations are managed on Hosted Weblate (see [CONTRIBUTING.md](./CONTRIBUTING.md)).
- **Device submissions**: Follow the issue-template rules in [CONTRIBUTING.md](./CONTRIBUTING.md).
- **Styling & UI**:
  - Use semantic CSS tokens in `src/styles/global.css` (`--bg`, `--surface`, `--line`, `--accent`, etc.) with proper light and dark mode support.
  - Prefer pure CSS and tiny custom elements over adding heavy client-side JS frameworks.
  - Respect `prefers-reduced-motion` and keep accessible focus states (`focus-ring` / `:focus-visible`) and `forced-colors` fallbacks intact.
  - Keep `transition:persist` elements safe against duplicate event binding across `astro:page-load` navigations.
