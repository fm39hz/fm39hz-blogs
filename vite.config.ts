import { fileURLToPath } from 'node:url';
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import type { Heading, Root, RootContent } from 'mdast';
import headingRange from 'mdast-util-heading-range';
import { mdsvex } from 'mdsvex';
import rehypeKatexSvelte from 'rehype-katex-svelte';
import rehypeSlug from 'rehype-slug';
import remarkFootnotes from 'remark-footnotes';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkToc from 'remark-toc';
import { createHighlighter } from 'shiki';
import { defineConfig } from 'vite';
import { linkCatalog, linkStatesByFile, validateContent } from './scripts/validate-content';
import { emitComponent } from './src/lib/components/content/contract';
import { remarkArticleLinks } from './src/lib/content/article-links';
import { isPublished } from './src/lib/content/policy';
import { SCHEDULED_POST_MARGIN_MS } from './src/lib/data/publication';
import { resolveLanguage } from './src/lib/locale';
import { remarkHeadingSlugs } from './src/lib/markdown/headingSlug';
import { renderMermaidArt } from './src/lib/markdown/mermaid';
import { rehypeFootnotes } from './src/lib/markdown/rehypeFootnotes';
import { rehypeImages } from './src/lib/markdown/rehypeImages';
import { rehypeResponsiveTables } from './src/lib/markdown/rehypeResponsiveTables';
import { rehypeTableCellCheckboxes } from './src/lib/markdown/rehypeTableCellCheckboxes';
import { rehypeTableLabels } from './src/lib/markdown/rehypeTableLabels';
import { TOC_PATTERN, TOC_TITLES } from './src/lib/markdown/toc';
import { renderVegaLiteArt } from './src/lib/markdown/vega';

let highlighterPromise: ReturnType<typeof createHighlighter> | null = null;

const tocOptions: Parameters<typeof remarkToc>[0] = {
	tight: true,
	heading: `(${TOC_PATTERN})`,
};

export default defineConfig(async () => {
	const content = await validateContent();
	const publication = {
		mode: 'public' as const,
		now: Date.now(),
		scheduledMarginMs: SCHEDULED_POST_MARGIN_MS,
	};
	const articlePaths = content
		.filter(({ metadata }) => isPublished(metadata, publication))
		.flatMap(({ slug }) => [`/articles/${slug}`, `/vi/articles/${slug}`] as `/${string}`[]);
	return {
		build: { chunkSizeWarningLimit: 1500 },
		plugins: [
			sveltekit({
				prerender: {
					entries: [
						'*',
						'/vi',
						'/vi/articles',
						'/vi/topics',
						'/vi/archives',
						'/vi/author',
						...articlePaths,
					],
				},
				compilerOptions: {
					// .md stays legacy: mdsvex wraps content in `<Layout {...$$props}>`.
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules')
							? undefined
							: !filename.endsWith('.md'),
					experimental: { async: true },
					warningFilter: (warning) =>
						!['script_context_deprecated'].includes(warning.code),
				},
				adapter: adapter(),
				preprocess: [
					mdsvex({
						extensions: ['.svx', '.md'],
						layout: fileURLToPath(
							new URL('./src/lib/components/content/Layout.svelte', import.meta.url),
						),
						highlight: {
							// Fences render through layout components (Components.*), never raw
							// HTML the client has to enhance. Props are typed by components/content/contract.ts.
							highlighter: async (code: string, lang: string | null | undefined) => {
								if (lang === 'mermaid') {
									return emitComponent('Figure', {
										kind: 'mermaid',
										source: code,
										art: renderMermaidArt(code),
									});
								}
								if (
									lang === 'vega-lite' ||
									lang === 'vegalite' ||
									lang === 'vega'
								) {
									const { art, label } = await renderVegaLiteArt(code);
									return emitComponent('Figure', {
										kind: 'vega-lite',
										source: code,
										art,
										label,
									});
								}
								if (!highlighterPromise) {
									highlighterPromise = createHighlighter({
										themes: ['everforest-light', 'everforest-dark'],
										langs: [
											'javascript',
											'typescript',
											'python',
											'css',
											'html',
											'bash',
											'json',
											'markdown',
											'svelte',
											'rust',
											'go',
											'yaml',
											'diff',
											'csharp',
										],
									});
								}
								const highlighter = await highlighterPromise;
								const html = highlighter
									.codeToHtml(code, {
										lang: lang ?? '',
										themes: {
											light: 'everforest-light',
											dark: 'everforest-dark',
										},
										defaultColor: false,
									})
									.replace(/\s+tabindex="0"/g, '');
								return emitComponent('CodeBlock', { html, source: code });
							},
						},
						remarkPlugins: [
							remarkGfm,
							// GFM footnotes: remark-gfm 4 cannot extend mdsvex's bundled remark-parse 8.
							remarkFootnotes,
							remarkMath,
							remarkHeadingSlugs,
							[
								remarkArticleLinks,
								{
									catalog: linkCatalog(content),
									statesByFile: linkStatesByFile(content),
								},
							],
							[remarkToc, tocOptions],
							[
								function () {
									// heading-range: start=TOC heading, nodes=list, end=next same-rank heading.
									// Must re-emit end or that h2 is deleted from the tree.
									// summary may only hold phrasing — put heading *text*, not the h2 node
									// (block h2 inside summary breaks HTML and swallows following content).
									return function (
										tree: Root,
										file: { data: { fm?: { lang?: string } } },
									) {
										headingRange(
											tree,
											TOC_PATTERN,
											(
												_start: Heading,
												nodes: RootContent[],
												end?: Heading,
											) => {
												// Summary is the canonical marker for the file's language.
												const label =
													TOC_TITLES[resolveLanguage(file.data.fm?.lang)];
												const out: RootContent[] = [
													{
														type: 'html',
														value: `<details class="prose-toc"><summary>${label}</summary>`,
													},
													...nodes,
													{ type: 'html', value: '</details>' },
												];
												if (end) out.push(end);
												return out;
											},
										);
									};
								},
							],
						],
						rehypePlugins: [
							rehypeSlug,
							rehypeKatexSvelte,
							rehypeTableLabels,
							rehypeTableCellCheckboxes,
							rehypeFootnotes,
							rehypeResponsiveTables,
							// Last: table cells are already extracted as HTML strings above.
							rehypeImages,
						],
					}),
				],
				extensions: ['.svelte', '.svx', '.md'],
				experimental: { remoteFunctions: true, handleRenderingErrors: true },
			}),
			paraglideVitePlugin({
				project: './project.inlang',
				outdir: './src/lib/paraglide',
				strategy: ['url', 'baseLocale'],
			}),
		],
	};
});
