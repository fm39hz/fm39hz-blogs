import assert from 'node:assert/strict';
import { describe, it as test } from 'node:test';
import { resolveLanguage } from '$lib/locale';
import type { Language, PostMeta } from '$lib/types';
import type { SeriesDefinition } from '../../content/series';
import {
	buildSeriesInfo,
	type SeriesValidationEntry,
	seriesForSlug,
	validateSeriesCatalog,
} from './series';

const language: Language = 'en';

function metadata(): PostMeta {
	return { title: 'Article', description: 'Desc', pubDatetime: '2026-01-01', tags: [] };
}

function entry(slug: string, lang: Language = language): SeriesValidationEntry {
	return { name: `${slug}.md`, slug, lang, metadata: metadata() };
}

function definition(parts: string[]): SeriesDefinition {
	return { id: 'gamedev-101', titles: { en: 'Game Dev 101', vi: 'Lập trình game 101' }, parts };
}

describe('series catalog validation', () => {
	test('rejects a part with no article', () => {
		assert.throws(
			() => validateSeriesCatalog([entry('part-1')], [definition(['part-2'])]),
			/part "part-2" has no article/,
		);
	});

	test('rejects a duplicate part and a slug owned by two series', () => {
		assert.throws(
			() => validateSeriesCatalog([entry('part-1')], [definition(['part-1', 'part-1'])]),
			/duplicate part/,
		);
		assert.throws(
			() =>
				validateSeriesCatalog(
					[entry('part-1')],
					[definition(['part-1']), { ...definition(['part-1']), id: 'other' }],
				),
			/belongs to both/,
		);
	});

	test('finds the owning series by slug', () => {
		const catalog = [definition(['part-1', 'part-2'])];
		assert.equal(seriesForSlug('part-2', catalog)?.id, 'gamedev-101');
		assert.equal(seriesForSlug('part-3', catalog), null);
	});
});

describe('series navigation', () => {
	test('numbers visible parts in catalog order', () => {
		const info = buildSeriesInfo(
			'part-2',
			definition(['part-1', 'part-2', 'part-3']),
			[entry('part-3'), entry('part-1'), entry('part-2')],
			language,
		);
		assert.equal(info.title, 'Game Dev 101');
		assert.deepEqual(
			info.parts.map((part) => [part.slug, part.order]),
			[
				['part-1', 1],
				['part-2', 2],
				['part-3', 3],
			],
		);
		assert.equal(info.prev?.slug, 'part-1');
		assert.equal(info.next?.slug, 'part-3');
		assert.equal(info.totalParts, 3);
	});

	test('skips unpublished parts and renumbers the rest', () => {
		const info = buildSeriesInfo(
			'part-3',
			definition(['part-1', 'part-2', 'part-3']),
			[entry('part-1'), entry('part-3')],
			language,
		);
		assert.deepEqual(
			info.parts.map((part) => [part.slug, part.order]),
			[
				['part-1', 1],
				['part-3', 2],
			],
		);
		assert.equal(info.currentOrder, 2);
		assert.equal(info.totalParts, 2);
		assert.equal(info.prev?.slug, 'part-1');
	});

	test('uses the title in the reader language', () => {
		const vi = resolveLanguage('vi');
		const info = buildSeriesInfo('part-1', definition(['part-1']), [entry('part-1', vi)], vi);
		assert.equal(info.title, 'Lập trình game 101');
	});
});
