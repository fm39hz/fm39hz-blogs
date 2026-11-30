import assert from 'node:assert/strict';
import { describe, it as test } from 'node:test';
import {
	type LinkSource,
	type LinkTarget,
	parseArticleLink,
	resolveArticleLink,
} from './article-links';
import type { PublicationState } from './publication-state';

function target(
	slug: string,
	lang: 'en' | 'vi',
	state: PublicationState,
	ids: string[] = [],
): LinkTarget {
	return {
		slug,
		lang,
		state,
		headings: ids.map((id, index) => ({ id, text: id, depth: 2 + index })),
	};
}

function source(state: PublicationState, lang: 'en' | 'vi' = 'en'): LinkSource {
	return { slug: 'current', lang, state, headings: [] };
}

describe('article reference parsing', () => {
	test('accepts source-relative Markdown targets with locale and anchor', () => {
		assert.deepEqual(parseArticleLink('part-2.md'), { slug: 'part-2' });
		assert.deepEqual(parseArticleLink('./part-2.md'), { slug: 'part-2' });
		assert.deepEqual(parseArticleLink('part-2.vi.md#heading'), {
			slug: 'part-2',
			lang: 'vi',
			anchor: 'heading',
		});
	});

	test('leaves every other link alone', () => {
		for (const url of [
			'/articles/part-2',
			'https://example.com/x.md',
			'../part-2.md',
			'#intro',
		]) {
			assert.equal(parseArticleLink(url), null);
		}
	});
});

describe('article reference policy', () => {
	const published = [target('part-2', 'en', 'public'), target('part-2', 'vi', 'public')];

	test('published sources link to the same-language version', () => {
		assert.deepEqual(resolveArticleLink({ slug: 'part-2' }, source('public'), published), {
			status: 'ok',
			href: '/articles/part-2',
		});
		assert.deepEqual(
			resolveArticleLink({ slug: 'part-2' }, source('public', 'vi'), published),
			{
				status: 'ok',
				href: '/vi/articles/part-2',
			},
		);
	});

	test('public sources cannot link forward or at private articles', () => {
		assert.equal(
			resolveArticleLink({ slug: 'part-2' }, source('public'), [
				target('part-2', 'en', 'draft'),
			]).status,
			'forward-reference',
		);
		assert.equal(
			resolveArticleLink({ slug: 'part-2' }, source('public'), [
				target('part-2', 'en', 'scheduled'),
			]).status,
			'forward-reference',
		);
		assert.equal(
			resolveArticleLink({ slug: 'part-2' }, source('public'), [
				target('part-2', 'en', 'private'),
			]).status,
			'private-target',
		);
	});

	test('unpublished sources may reference freely during drafting', () => {
		assert.equal(
			resolveArticleLink({ slug: 'part-2' }, source('draft'), [
				target('part-2', 'en', 'draft'),
			]).status,
			'preview-only',
		);
	});

	test('a missing target and a locale fallback are distinct', () => {
		assert.equal(
			resolveArticleLink({ slug: 'nope' }, source('public'), published).status,
			'unknown-slug',
		);
		assert.deepEqual(
			resolveArticleLink({ slug: 'part-2' }, source('public', 'vi'), [
				target('part-2', 'en', 'public'),
			]),
			{ status: 'locale-fallback', href: '/articles/part-2' },
		);
	});

	test('anchors are translated to the target language by heading index', () => {
		const resolved = resolveArticleLink(
			{ slug: 'part-2', anchor: 'intro' },
			source('public', 'vi'),
			[
				target('part-2', 'en', 'public', ['intro']),
				target('part-2', 'vi', 'public', ['gioi-thieu']),
			],
		);
		assert.equal(resolved.href, '/vi/articles/part-2#gioi-thieu');
	});
});
