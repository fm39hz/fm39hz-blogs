import { readdir, readFile } from 'node:fs/promises';
import { mdsvex } from 'mdsvex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { SERIES } from '../src/content/series';
import {
	collectArticleLinks,
	type LinkOccurrence,
	type LinkSource,
	type LinkTarget,
	parseArticleLink,
	resolveArticleLink,
} from '../src/lib/content/article-links';
import { toPostMeta } from '../src/lib/content/frontmatter';
import { assertEquivalentHeadings, contentLocale, contentSlug } from '../src/lib/content/policy';
import { type PublicationState, publicationState } from '../src/lib/content/publication-state';
import { validateSeriesCatalog } from '../src/lib/content/series';
import type { ContentHeading } from '../src/lib/content/types';
import { SCHEDULED_POST_MARGIN_MS } from '../src/lib/data/publication';
import type { Language } from '../src/lib/locale';
import { remarkHeadingSlugs } from '../src/lib/markdown/headingSlug';

/** Sriracha's precomposed Vietnamese glyphs come from its `vietnamese`
 * subset. Decomposed text resolves each combining mark through the later
 * `latin` face instead, so accents sit at wrong anchors. Require NFC in source.
 */
function assertNfc(source: string, name: string): void {
	const lines = source.split(/\r?\n/);
	for (const [index, line] of lines.entries()) {
		if (line !== line.normalize('NFC')) {
			throw new Error(`${name}:${index + 1}: text must be NFC (decomposed diacritics)`);
		}
	}
}

function isLinkOccurrences(value: unknown): value is LinkOccurrence[] {
	return (
		Array.isArray(value) &&
		value.every(
			(item) =>
				typeof item === 'object' &&
				item !== null &&
				typeof Reflect.get(item, 'url') === 'string' &&
				typeof Reflect.get(item, 'line') === 'number',
		)
	);
}

/** Catalog used by both validation and the build-time link rewrite. */
export function linkCatalog(
	entries: readonly {
		slug: string;
		lang: Language;
		metadata: { headings?: ContentHeading[] };
		state: PublicationState;
	}[],
): LinkTarget[] {
	return entries.map((entry) => ({
		slug: entry.slug,
		lang: entry.lang,
		state: entry.state,
		headings: entry.metadata.headings ?? [],
	}));
}

export function linkStatesByFile(
	entries: readonly { name: string; state: PublicationState }[],
): Map<string, PublicationState> {
	return new Map(entries.map((entry) => [entry.name, entry.state]));
}

export async function validateContent() {
	const directory = new URL('../src/content/articles/', import.meta.url);
	const files = (await readdir(directory)).filter((name) => name.endsWith('.md')).sort();
	const now = Date.now();
	const entries = await Promise.all(
		files.map(async (name) => {
			const source = await readFile(new URL(name, directory), 'utf8');
			assertNfc(source, name);
			const result = await mdsvex({
				extensions: ['.md'],
				highlight: false,
				remarkPlugins: [remarkGfm, remarkMath, remarkHeadingSlugs, collectArticleLinks],
			}).markup({ content: source, filename: name });
			const metadata = toPostMeta(result?.data?.fm, name);
			return {
				name,
				slug: contentSlug(name),
				lang: contentLocale(name, metadata.lang),
				metadata,
				state: publicationState(metadata, now, SCHEDULED_POST_MARGIN_MS),
				links: isLinkOccurrences(result?.data?.articleLinks)
					? result.data.articleLinks
					: [],
			};
		}),
	);
	const groups = new Map<string, typeof entries>();
	for (const entry of entries) {
		const group = groups.get(entry.slug) ?? [];
		if (group.some((other) => other.lang === entry.lang)) {
			throw new Error(`${entry.slug}: duplicate ${entry.lang} translation (${entry.name})`);
		}
		group.push(entry);
		groups.set(entry.slug, group);
	}
	validateSeriesCatalog(entries, SERIES);
	for (const [slug, group] of groups) {
		if (group.length === 2) {
			assertEquivalentHeadings(
				group[0].metadata.headings ?? [],
				group[1].metadata.headings ?? [],
				`${slug} (${group[0].name}, ${group[1].name})`,
			);
			if (group[0].state !== group[1].state) {
				console.warn(
					`${slug}: translations are ${group[0].state} (${group[0].name}) and ` +
						`${group[1].state} (${group[1].name}); series parts differ by locale`,
				);
			}
		}
	}

	const catalog = linkCatalog(entries);
	for (const entry of entries) {
		const source: LinkSource = {
			slug: entry.slug,
			lang: entry.lang,
			state: entry.state,
			headings: entry.metadata.headings ?? [],
		};
		for (const link of entry.links) {
			const ref = parseArticleLink(link.url);
			if (!ref) continue;
			const resolved = resolveArticleLink(ref, source, catalog);
			const at = `${entry.name}:${link.line}`;
			switch (resolved.status) {
				case 'unknown-slug':
					throw new Error(`${at}: no article matches "${ref.slug}"`);
				case 'private-target':
					throw new Error(`${at}: "${ref.slug}" is private and must never be referenced`);
				case 'forward-reference':
					throw new Error(
						`${at}: published article links forward to unpublished "${ref.slug}". ` +
							'Publish the target first or remove the link.',
					);
				case 'locale-fallback':
					console.warn(
						`${at}: "${ref.slug}" has no ${entry.lang} version; linking to ${resolved.href}`,
					);
					break;
				default:
					break;
			}
		}
	}
	return entries;
}
