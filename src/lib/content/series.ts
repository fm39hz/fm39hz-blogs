/**
 * Series catalog validation and navigation.
 *
 * Membership, order and localized titles live in `src/content/series.ts`.
 * Navigation is derived from the public article catalog at build time, so an
 * unpublished part is absent and the visible parts are numbered 1..N.
 */

import type { Language } from '$lib/locale';
import type { PostMeta } from '$lib/types';
import type { SeriesDefinition } from '../../content/series';
import type { SeriesInfo, SeriesPart } from './types';

export interface SeriesArticle {
	slug: string;
	lang: Language;
	metadata: PostMeta;
}

export interface SeriesValidationEntry extends SeriesArticle {
	name: string;
}

/** The catalog is the authority: check it against the articles that exist. */
export function validateSeriesCatalog(
	entries: readonly SeriesValidationEntry[],
	catalog: readonly SeriesDefinition[],
): void {
	const ids = new Set<string>();
	const owner = new Map<string, string>();
	const knownSlugs = new Set(entries.map((entry) => entry.slug));

	for (const definition of catalog) {
		if (ids.has(definition.id))
			throw new Error(`${definition.id}: duplicate series id in catalog`);
		ids.add(definition.id);

		const parts = new Set<string>();
		for (const slug of definition.parts) {
			if (parts.has(slug))
				throw new Error(`${definition.id}: duplicate part "${slug}" in catalog`);
			parts.add(slug);
			if (!knownSlugs.has(slug))
				throw new Error(`${definition.id}: part "${slug}" has no article`);
			const previous = owner.get(slug);
			if (previous && previous !== definition.id)
				throw new Error(`"${slug}" belongs to both ${previous} and ${definition.id}`);
			owner.set(slug, definition.id);
		}
	}
}

export function seriesForSlug(
	slug: string,
	catalog: readonly SeriesDefinition[],
): SeriesDefinition | null {
	return catalog.find((definition) => definition.parts.includes(slug)) ?? null;
}

/**
 * `articles` are already filtered by the publication context and localized.
 * Parts with no visible article are skipped; the remaining ones are numbered
 * by their position in the visible sequence, not by their catalog index.
 */
export function buildSeriesInfo(
	currentSlug: string,
	definition: SeriesDefinition,
	articles: readonly SeriesArticle[],
	locale: Language,
): SeriesInfo {
	const bySlug = new Map<string, SeriesArticle>();
	for (const article of articles) {
		if (!bySlug.has(article.slug)) bySlug.set(article.slug, article);
	}

	let order = 0;
	const parts: SeriesPart[] = definition.parts.flatMap((slug) => {
		const article = bySlug.get(slug);
		if (!article) return [];
		order += 1;
		return [
			{
				slug,
				title: article.metadata.title,
				order,
				lang: article.lang,
				isCurrent: slug === currentSlug,
			},
		];
	});
	const currentIndex = parts.findIndex((part) => part.isCurrent);
	return {
		id: definition.id,
		title: definition.titles[locale],
		currentOrder: currentIndex >= 0 ? parts[currentIndex]!.order : 0,
		totalParts: parts.length,
		parts,
		prev: currentIndex > 0 ? parts[currentIndex - 1] : undefined,
		next:
			currentIndex >= 0 && currentIndex < parts.length - 1
				? parts[currentIndex + 1]
				: undefined,
	};
}
