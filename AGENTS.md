# AGENTS.md

## Project Overview

SvelteKit 2 blog (Svelte 5 runes) deployed to Vercel. Bilingual (EN/VI) using Paraglide i18n. Markdown content with custom rehype/remark plugins for diagrams, table labels, and checkboxes.

## Essential Commands

```bash
# Development
bun run dev

# Build
bun run build

# Type and style checks
bun run check

# SCSS lint
bun run lint:styles

# Format/lint (auto-fix)
bun run format

# Preview production build
bun run preview
```

## Package Manager

**Bun** (not npm/yarn/pnpm). Lock file: `bun.lock`.

## Code Style & Formatting

**Biome** with strict settings for TypeScript, Svelte, JSON, and related files:
- **Indentation**: Tabs (not spaces)
- **Quotes**: Single quotes
- **Semicolons**: Always
- **Line width**: 100 characters
- **Line endings**: LF

SCSS uses **Stylelint standard-scss** with two-space indentation and CSS Modules class names in
camelCase. Run `bun run format` to auto-fix. Pre-commit hooks run Biome and Stylelint through
lint-staged.

## Project Structure

```
src/
├── app.html              # HTML shell
├── app.d.ts              # SvelteKit type declarations
├── hooks.server.ts       # Paraglide middleware (locale detection)
├── hooks.ts              # Client hooks
├── content/
│   ├── articles/*.md     # Blog posts (English only, .en.md for i18n)
│   └── pages/*.md        # Static pages
├── lib/
│   ├── config.ts         # Site configuration (URL, socials, features)
│   ├── locale.ts         # Language type + LANGUAGES/BASE_LANGUAGE from project.inlang
│   ├── types.ts          # TypeScript interfaces (PostMeta, BlogConfig)
│   ├── i18n.ts           # Translation helper (useTranslations)
│   ├── i18n-state.svelte.ts  # Reactive locale state
│   ├── design-system/    # Tokens, primitives, foundations
│   │   ├── tokens/       # Animation, colors, layout, spacing, typography
│   │   ├── foundations/  # SCSS for prose and code styling
│   │   └── primitives/   # Base components (Icon)
│   ├── components/
│   │   ├── content/      # mdsvex layout, contract.ts + components Markdown renders through
│   │   ├── layout/       # Header, Footer, GearMenu, ThemeToggle
│   │   └── ui/           # Reusable components (PostCard, TableOfContents, etc.)
│   ├── attachments/      # Svelte attachments (read-only observers such as inView)
│   ├── data/server.ts    # Content loading (import.meta.glob)
│   ├── markdown/         # Custom rehype plugins
│   ├── utils/            # Utility functions
│   ├── document/root.ts  # The only writer of <html> attributes (lang, dir, data-theme)
│   └── state/            # Svelte state (lightbox, toast)
├── routes/               # File-based routing
│   ├── +layout.svelte    # Root layout (Header, Footer, analytics)
│   ├── articles/[slug]/  # Dynamic article pages
│   └── ...               # Other routes
├── styles/               # Global SCSS
└── lib/paraglide/        # Generated i18n (gitignored)
```

## Editorial Voice and Content Editing

For any task that drafts, rewrites, proofreads, or reviews prose in `src/content/articles/` or
`src/content/pages/`, use the project skill
`fm39hz-editorial-voice`. Load it and every
reference it routes to in full before editing.

The skill is authoritative for voice anchors, claim discipline, sarcasm and examples, formal article
boundaries, ASCII punctuation, and editorial verification. Explicit instructions in the current task
override the skill.

## Subagent Budget

Subagents are an exception for bounded, independent, read-heavy work. The primary agent owns edits,
integration, tests, and the final judgment.

- Use no subagent when direct inspection can settle the question without materially polluting the
  primary context.
- Use one subagent for a routine audit. Use two only when both tasks are independent and both results
  are necessary. Never exceed the project limit in `.codex/config.toml`.
- Never use `gpt-5.6-sol` for a subagent and never let a subagent inherit a Sol parent implicitly.
- Default to `gpt-5.6-luna` with `low` or `medium` effort. Use `gpt-5.6-terra` with `medium` effort for
  formal mathematics or cross-layer architecture. Use `high` only after a concrete unresolved
  counterexample or contradiction exists. Do not use `xhigh`, `max`, or `ultra` for subagents.
- Prefer the project agents in `.codex/agents/`: `prose_auditor`, `formal_auditor`,
  `architecture_auditor`, and `trilogy_auditor`.
- Do not spawn agents merely to run builds, formatting, mechanical scans, or a second generic review.
  Run those checks directly in the primary thread.
- Subagents are read-only and must not spawn further subagents.

When spawning, pass `fork_turns = "none"` by default. Use only the smallest recent-turn fork needed
when the task cannot be stated independently; do not pass full history. The task prompt should name
the exact files or definitions, one objective, the relevant invariants, and the return schema. Point
to local files instead of pasting their contents. Aim for a prompt under 180 words.

Ask for `PASS` or at most five load-bearing findings with `severity`, `path:line`, `defect`, and a
minimal rationale. Do not request a work log, broad summary, rewritten article, or repeated context.
Stop after one sufficient pass unless the returned evidence exposes a specific unresolved defect.

## Content System

### Article Format

Files in `src/content/articles/`. Frontmatter fields:

```yaml
---
author: FM39hz
pubDatetime: 2025-07-07
modDatetime: 2026-08-17  # Auto-updated by pre-commit hook
title: Post Title
featured: false
draft: false
tags:
  - tag1
  - tag2
description: Brief description
---
```

**Gotcha**: The pre-commit hook (`scripts/update-dates.mjs`) automatically updates `modDatetime` when you modify an article. New articles get `pubDatetime` set automatically.

### Content Loading

`src/lib/data/server.ts` uses `import.meta.glob` for efficient content loading:
- `loadPosts()` - metadata only for list pages
- `loadPageEntriesAsync(slug)` - full content for individual pages
- `listArticleSlugs()` - for prerender entries

### Publication states and cross-references

`publicationState()` (`src/lib/content/publication-state.ts`) separates authorial intent
(`private` / `draft` / `scheduled` / `public`) from preview visibility: preview shows every
state, production only `public`. `visibility: private` in frontmatter is for notes and fixtures
that must never be published (`render-fixtures*.md` uses it); they are still compiled by
`bun run build`, so a broken diagram there still fails the build.

Articles reference each other with source-relative Markdown links (`part-2.md`,
`part-2.vi.md#anchor`). `scripts/validate-content.ts` rejects unknown slugs, references to
private articles, and **forward links from a published article to an unpublished one** with
file:line; `remarkArticleLinks` rewrites valid refs to localized URLs in `vite.config.ts`.
Internal `#anchor` links are remapped by heading index across translations. `handleHttpError`
is deliberately not configured: a genuinely broken URL still fails prerendering.

### Series

`src/content/series.ts` is the only place series are declared: `id`, localized `titles`, and an
ordered `parts` list of slugs. Article frontmatter has no `series` field. `buildSeriesInfo()`
numbers the visible parts 1..N in catalog order; unpublished parts are skipped by the normal
publication filter. `validateSeriesCatalog()` rejects unknown or duplicate slugs and cross-series
membership at config load.

### Slug Parsing

`src/lib/content/policy.ts` handles language-aware file names (suffixes derive from `LANGUAGES`):
- `contentSlug()` strips the `.<locale>.md` / `.md` suffix
- `contentLocale()` resolves and validates the file's language

## i18n (Paraglide)

- **Locales**: `project.inlang/settings.json` is the SSOT. Code uses `Language`, `LANGUAGES`,
  `BASE_LANGUAGE`, `resolveLanguage` (`$lib/locale`) and `localeFromUrl`
  (`$lib/utils/localized-url`); never hard-code `'en'`/`'vi'` or cast to them.
- **Messages**: `messages/{locale}.json`
- **Generated code**: `src/lib/paraglide/` (gitignored)
- **Strategy**: URL-based (`/vi/...` prefix for Vietnamese)

Use `useTranslations()` from `$lib/i18n.ts` for UI strings. Messages are accessed via `$lib/paraglide/messages`.

## Markdown Processing

**MDX** via `mdsvex` with these plugins:

### Remark Plugins
- `remark-gfm` - GitHub Flavored Markdown
- `remark-footnotes` (v2) - GFM footnotes; remark-gfm 4 cannot extend mdsvex's bundled remark-parse 8
- `remark-math` - LaTeX math
- `remark-toc` - Table of contents
- Custom heading-range plugin for collapsible TOC

The TOC marker heading (`## Table of contents` / `## Mục lục`) is defined once per language in
`src/lib/markdown/toc.ts` (`TOC_TITLES`); remark-toc, heading-range, heading metadata and the
copy-as-Markdown export all derive their patterns from it.

### Rehype Plugins
- `rehype-slug` - Auto-generate heading IDs
- `rehype-katex-svelte` - Math rendering
- `rehypeTableLabels` - Add `data-label` to table cells for responsive layout
- `rehypeTableCellCheckboxes` - Checkbox styling
- `rehypeFootnoteNumbers` - Number footnote references (remark-footnotes v2 shows identifiers)

### Special Code Blocks

````markdown
```mermaid
graph LR
  A --> B
```

```vega-lite
{"$schema": "https://vega.github.io/schema/vega-lite/v5.json", ...}
```
````

Both are prerendered to SVG at build time: Mermaid by pele (`src/lib/markdown/mermaid.ts`), Vega-Lite
by a headless Vega View (`src/lib/markdown/vega.ts`). Label widths for both come from
`fontMetrics.ts` (`sriracha-metrics.json`); a broken diagram fails the build. Copying a figure as PNG
inlines the label faces bundled at build (`src/lib/assets/fonts/` + `fonts.json`, regenerate with
`bun run font:diagram`), so the export never calls Google at click time. The PNG is cached by its
pinned CSS (which includes the theme) and pixel scale. The highlighter emits
`<Components.Figure>` (diagrams) and
`<Components.CodeBlock>` (Shiki) from the content layout `src/lib/components/content/Layout.svelte`;
`.md` files compile in legacy mode because mdsvex wraps them in `<Layout {...$$props}>`. Diagrams
are themed only through the `--diagram-*` tokens in `global.scss` (see `STYLING.md`).

## Design System

Located in `$lib/design-system/`:

- **Tokens**: CSS custom properties and Sass breakpoints in `tokens/` and `styles/global.scss`; runtime animation helpers read the CSS tokens
- **Foundations**: SCSS for prose content and code blocks
- **Primitives**: Base components (Icon)

Use CSS custom properties for style values. `bun run check` includes Stylelint for SCSS.
Follow [`src/lib/design-system/STYLING.md`](src/lib/design-system/STYLING.md) for selector ownership,
inheritance, and component boundaries.

## Component Patterns

### Svelte 5 Runes

All components use Svelte 5 runes mode (enabled globally in `vite.config.ts`):
- `$state()` for reactive state
- `$props()` for component props
- `$effect()` for side effects
- `$derived()` for computed values

### CSS Modules

Components use CSS Modules for scoped styles:
```
ComponentName.svelte
ComponentName.module.scss
```

CSS Modules localize class names but do not isolate descendant selectors from nested child
components. Keep layout selectors on the component's own root and direct children; child components
own their internal elements.

### DOM Ownership

- Render structure, reactive attributes, classes, and event handlers through Svelte templates and
  state. Put visual behavior in CSS instead of writing `element.style` or `classList` from code.
- Use `<svelte:window>` and `<svelte:document>` for global event handlers so Svelte owns their
  lifecycle.
- Markdown renders through Svelte components, never through post-mount enhancement. Interactive or
  stateful content (figures, code blocks, card tables, table checkboxes) is a named export of the
  content layout that the highlighter or a rehype plugin emits as `Components.<Name>`; do not query,
  wrap, or patch the rendered prose from an action.
- `src/lib/components/content/contract.ts` types every build → component prop. Emit with
  `emitComponent(name, props)` (never hand-built `JSON.stringify` strings); components declare
  `$props()` with the same types, and `Layout.svelte` `satisfies` the contract so a missing export
  or prop mismatch fails type-checking. Compute derived facts (SVG size, glyphs, cell status) at
  build with hast tools rather than parsing markup strings in the browser.
- Use DOM APIs only at browser or third-party-library boundaries, or to read geometry. Observers
  live in attachments that report state; the template renders the consequence. Do not reparent or
  remove nodes owned by a Svelte template.
- The accepted DOM writes are exactly these; justify any new one the same way:
  - `<html>` attributes via `$lib/document/root.ts` (outside the Svelte tree; no `<svelte:html>`).
  - TOC list centering via `scrollTo` (element scroll position has no declarative binding).
- Prefer Svelte primitives over hand-rolled browser code: `MediaQuery` (`svelte/reactivity`),
  `prefersReducedMotion` (`svelte/motion`), `bind:clientWidth`/`bind:scrollY`, `on` from
  `svelte/events` for non-passive listeners. Page scroll lock is the CSS rule
  `:root:has([data-scroll-lock])`; render the attribute, never style `body`.
- Libraries must not mutate the DOM either: use their pure parts (e.g. `rough.generator()` path
  data) and render the result in a template.
- Transform static Markdown structure with remark/rehype at build time. Use `{@html}` only for
  trusted or sanitized content.

### Typing Rules

- No `as` casts (other than `as const`), `any`, or `@ts-ignore`. Narrow with type guards; validate
  untyped input at its boundary: frontmatter via `toPostMeta` (`src/lib/content/frontmatter.ts`),
  locales via `isLanguage`/`resolveLanguage`, theme via `isThemeMode`.
- Derive types from their source instead of restating them: `Language` from paraglide's
  `locales`, `ThemeMode` from `THEMES`, `UIStrings` from `useTranslations`, page `data` from
  `PageProps` (`./$types`), content props from `contract.ts`.
- Per-language data is `Record<Language, …>` (date locales, TOC titles) so a new language is a type
  error until it is filled in.
- Element classes use Svelte's array/object form (`class={[styles.a, on && styles.b]}`); only
  string-typed component props (e.g. `Icon`'s `class`) take a composed string.
- HTML-ish component props extend `svelte/elements` types (`HTMLAttributes<…>`), not
  `[key: string]: unknown`.

### Class-Based Components

Complex components use class-based patterns (e.g., `SiteHeader` in `header.svelte.ts`):
- State managed via `$state()` class fields
- Side effects in `$effect()` blocks
- Exported to `.svelte` files for use with `new ClassName()`

## Testing

`bun run test` runs the `*.test.ts` suites (Bun's test runner). `*.selfcheck.ts` files are
standalone assertions: run each with `bun <file>`. Use `bun run check` for Svelte diagnostics and
SCSS linting.

`src/content/articles/render-fixtures.md` (+ `.vi.md`) is a private page holding every content
feature: inline marks, lists, quotes, code, each table shape, every diagram/chart kind, math, images
and disclosures. It is visible in preview at `/articles/render-fixtures` but never published; `bun run
build` still compiles it, so a broken fixture fails the build. When the content pipeline gains a
feature, add a section to both files at the same heading level (bilingual TOC check).

## Deployment

**Vercel** with `@sveltejs/adapter-vercel`. Configuration in `vite.config.ts`.

Prerendering enabled globally (`src/routes/+layout.js`). Individual routes can override.

## Gotchas

1. **Paraglide generates code**: `src/lib/paraglide/` is gitignored. Run `bun run dev` to regenerate.

2. **Pre-commit auto-dates**: `scripts/update-dates.mjs` modifies article frontmatter on commit. Don't manually set `modDatetime`.

3. **MDX escapes**: Use `{@html \`...\`}` for raw HTML in mdsvex. See diagram handling in `vite.config.ts`.

4. **Biome strictness**: Many TypeScript rules disabled for `.svelte`/`.ts` files (SvelteKit conventions). See `biome.json` overrides.

5. **Tab indentation**: Biome enforces tabs. Don't use spaces.

6. **Content paths**: `import.meta.glob` needs literal patterns, so the article glob lives in
   `src/lib/content/renderer.ts` and `src/lib/server/article-repository.server.ts`.

7. **Theme persistence**: Theme stored in localStorage. `app.html` applies it before hydration; `$lib/animations/theme.ts` toggles and persists through `$lib/document/root.ts`.

8. **Analytics**: Vercel Analytics and Speed Insights injected in root layout. Disable via environment variables.

## Key Files for Reference

- `vite.config.ts` - Build config, mdsvex setup, diagram handling
- `src/lib/config.ts` - Site metadata, features, social links
- `src/lib/types.ts` - TypeScript interfaces
- `src/lib/data/server.ts` - Content loading patterns
- `src/lib/i18n.ts` - Translation usage patterns
- `biome.json` - Formatting/linting rules
- `scripts/update-dates.mjs` - Pre-commit date automation
