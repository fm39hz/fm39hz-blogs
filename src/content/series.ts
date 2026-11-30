/**
 * Series catalog: the single source of truth for membership, reading order and
 * localized titles. Article frontmatter does not carry series metadata.
 *
 * Build-safe: relative imports only (vite.config.ts loads this module).
 */

import type { Language } from '../lib/locale';

export interface SeriesDefinition {
	id: string;
	/** Every language must be filled in; adding a locale is a type error. */
	titles: Record<Language, string>;
	/** Slugs in reading order. Order is the position here, not authored anywhere else. */
	parts: string[];
}

export const SERIES: readonly SeriesDefinition[] = [
	{
		id: 'gamedev-101',
		titles: { en: 'Game Dev 101', vi: 'Game Dev 101' },
		parts: [
			'my-thought-about-games',
			'so-what-does-gameness-settle',
			'another-way-to-think-about-game-architecture',
		],
	},
	{
		id: 'render-test',
		titles: { en: 'Render Test', vi: 'Kiểm tra render' },
		parts: ['render-fixtures'],
	},
];
