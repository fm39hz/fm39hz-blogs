/**
 * Article-to-article references.
 *
 * Authors write source-relative Markdown links (`part-2.md`, `./part-2.md`,
 * `part-2.vi.md#anchor`). One resolver decides where they point, in which
 * language, and whether the link is legal for the source's publication state.
 *
 * Build-safe: relative imports only (vite.config.ts loads this module).
 */

import type { Link, Root } from 'mdast';
import visit from 'unist-util-visit';
import { BASE_LANGUAGE, isLanguage, type Language } from '../locale';
import { contentSlug, translatedFragment } from './policy';
import type { PublicationState } from './publication-state';
import type { ContentHeading } from './types';

export interface ArticleRef {
	slug: string;
	lang?: Language;
	anchor?: string;
}

export interface LinkTarget {
	slug: string;
	lang: Language;
	state: PublicationState;
	headings: ContentHeading[];
}

export interface LinkSource {
	slug: string;
	lang: Language;
	state: PublicationState;
	headings: ContentHeading[];
}

export type LinkStatus =
	| 'ok'
	| 'locale-fallback'
	| 'preview-only'
	| 'forward-reference'
	| 'private-target'
	| 'unknown-slug';

export interface ResolvedArticleLink {
	status: LinkStatus;
	href: string;
}

export interface LinkOccurrence {
	url: string;
	line: number;
}

/** Only source-relative `.md` links are article refs. Everything else is left alone. */
export function parseArticleLink(url: string): ArticleRef | null {
	const hashAt = url.indexOf('#');
	const path = hashAt >= 0 ? url.slice(0, hashAt) : url;
	const anchor = hashAt >= 0 ? url.slice(hashAt + 1) : undefined;
	if (!path.endsWith('.md')) return null;
	const name = path.startsWith('./') ? path.slice(2) : path;
	if (!name || name.includes('/') || name.includes('\\')) return null;
	const suffix = /\.([a-z]{2})\.md$/.exec(name)?.[1];
	return {
		slug: contentSlug(name),
		...(suffix && isLanguage(suffix) ? { lang: suffix } : {}),
		...(anchor ? { anchor } : {}),
	};
}

/**
 * Mirrors `articlePath` without the paraglide runtime, which is not available
 * while Vite loads its config. Keep the two in sync if the URL strategy changes.
 */
function articleLinkPath(slug: string, lang: Language): string {
	return lang === BASE_LANGUAGE ? `/articles/${slug}` : `/${lang}/articles/${slug}`;
}

/**
 * Resolve one ref against the whole catalog, including unpublished states.
 * A public source may not point forward (draft/scheduled) or at a private
 * article; the author decides those rules, this function only applies them.
 */
export function resolveArticleLink(
	ref: ArticleRef,
	source: LinkSource,
	catalog: readonly LinkTarget[],
): ResolvedArticleLink {
	const candidates = catalog.filter(
		(target) => target.slug === ref.slug && (!ref.lang || target.lang === ref.lang),
	);
	if (candidates.length === 0) return { status: 'unknown-slug', href: '' };

	const target =
		candidates.find((candidate) => candidate.lang === source.lang) ??
		candidates.find((candidate) => candidate.lang === BASE_LANGUAGE) ??
		candidates[0]!;
	const localeFallback = !ref.lang && target.lang !== source.lang;

	let anchor = '';
	if (ref.anchor) {
		// An unqualified anchor may have been copied from any translation. Prefer
		// the base-language heading that owns it, then translate by heading index.
		const anchorSource =
			candidates.find(
				(candidate) =>
					candidate.lang === BASE_LANGUAGE &&
					candidate.headings.some((heading) => heading.id === ref.anchor),
			) ??
			candidates.find((candidate) =>
				candidate.headings.some((heading) => heading.id === ref.anchor),
			);
		if (anchorSource)
			anchor = translatedFragment(`#${ref.anchor}`, anchorSource.headings, target.headings);
	}
	const href = `${articleLinkPath(target.slug, target.lang)}${anchor}`;

	if (source.state !== 'public') return { status: 'preview-only', href };
	if (target.state === 'private') return { status: 'private-target', href };
	if (target.state === 'draft' || target.state === 'scheduled')
		return { status: 'forward-reference', href };
	return { status: localeFallback ? 'locale-fallback' : 'ok', href };
}

/** Same-document anchors differ by locale; map them by heading index. */
export function resolveInternalAnchor(
	anchor: string,
	source: LinkSource,
	catalog: readonly LinkTarget[],
): string {
	const other =
		catalog.find(
			(target) =>
				target.slug === source.slug &&
				target.lang === BASE_LANGUAGE &&
				target.lang !== source.lang,
		) ?? catalog.find((target) => target.slug === source.slug && target.lang !== source.lang);
	return other ? translatedFragment(`#${anchor}`, other.headings, source.headings) : '';
}

/** mdast pass: collect link URLs with their line numbers for early validation. */
export function collectArticleLinks() {
	return (tree: Root, file: { data: { articleLinks?: LinkOccurrence[] } }) => {
		const links: LinkOccurrence[] = [];
		visit(tree, 'link', (node: Link) => {
			links.push({ url: node.url, line: node.position?.start.line ?? 0 });
		});
		file.data.articleLinks = links;
	};
}

function isHeadings(value: unknown): value is ContentHeading[] {
	return (
		Array.isArray(value) &&
		value.every(
			(item) =>
				typeof item === 'object' &&
				item !== null &&
				typeof Reflect.get(item, 'id') === 'string' &&
				typeof Reflect.get(item, 'text') === 'string' &&
				typeof Reflect.get(item, 'depth') === 'number',
		)
	);
}

/** mdast pass: rewrite valid refs to localized URLs; validation rejects the rest. */
export function remarkArticleLinks({
	catalog,
	statesByFile,
}: {
	catalog: readonly LinkTarget[];
	statesByFile: ReadonlyMap<string, PublicationState>;
}) {
	return (tree: Root, file: { filename?: string; data: { fm?: Record<string, unknown> } }) => {
		const name = file.filename?.split(/[/\\]/).pop() ?? '';
		const fm = file.data.fm ?? {};
		const slug = contentSlug(name);
		const lang = isLanguage(fm.lang) ? fm.lang : BASE_LANGUAGE;
		const source: LinkSource = {
			slug,
			lang,
			state: statesByFile.get(name) ?? 'public',
			headings: isHeadings(fm.headings) ? fm.headings : [],
		};
		visit(tree, 'link', (node: Link) => {
			const ref = parseArticleLink(node.url);
			if (ref) {
				node.url = resolveArticleLink(ref, source, catalog).href;
				return;
			}
			if (node.url.startsWith('#')) {
				const anchor = resolveInternalAnchor(node.url.slice(1), source, catalog);
				if (anchor) node.url = anchor;
			}
		});
	};
}
