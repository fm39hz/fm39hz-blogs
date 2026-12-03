import assert from 'node:assert/strict';
import { describe, it as test } from 'node:test';
import { titleMotion } from '$lib/design-system/tokens/titleMotion';
import { type TitleBox, titlePath } from './titlePath';

const start: TitleBox = {
	top: 136,
	left: 140,
	width: 1000,
	height: 44,
	fontSize: 24,
	lineHeight: 30,
};
const end: TitleBox = {
	top: 133,
	left: 480,
	width: 320,
	height: 22,
	fontSize: 14,
	lineHeight: 20,
};

describe('article title path', () => {
	test('starts and ends exactly on the measured boxes', () => {
		const from = titlePath({ progress: 0, start, end, floorTop: 116 });
		const to = titlePath({ progress: 1, start, end, floorTop: 116 });
		assert.equal(from.viewTop, start.top);
		assert.equal(from.viewLeft, start.left);
		assert.equal(from.width, start.width);
		assert.equal(to.viewTop, end.top);
		assert.equal(to.viewLeft, end.left);
		assert.equal(to.width, end.width);
		assert.equal(to.fontSize, end.fontSize);
	});

	test('never crosses the sticky header floor', () => {
		for (let i = 0; i <= 20; i++) {
			const path = titlePath({ progress: i / 20, start, end, floorTop: 116 });
			assert.ok(path.viewTop >= 116 + titleMotion.clearancePx);
		}
	});

	test('drops ahead of the horizontal slide', () => {
		const lower = { ...end, top: 220 };
		const half = titlePath({ progress: 0.5, start, end: lower, floorTop: 0 });
		const drop = (half.viewTop - start.top) / (lower.top - start.top);
		const slide = (half.viewLeft - start.left) / (end.left - start.left);
		assert.ok(drop > slide);
	});

	test('clamps progress outside the scroll range', () => {
		const before = titlePath({ progress: -1, start, end, floorTop: 0 });
		const after = titlePath({ progress: 2, start, end, floorTop: 0 });
		assert.deepEqual(before, titlePath({ progress: 0, start, end, floorTop: 0 }));
		assert.deepEqual(after, titlePath({ progress: 1, start, end, floorTop: 0 }));
	});
});
