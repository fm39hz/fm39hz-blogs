import { titleMotion } from '$lib/design-system/tokens/titleMotion';

export type TitleBox = {
	top: number;
	left: number;
	width: number;
	height: number;
	fontSize: number;
	lineHeight: number;
};

export type TitlePathInput = {
	progress: number;
	start: TitleBox;
	end: TitleBox;
	/** Absolute viewport top the projected title must stay below. */
	floorTop: number;
};

export type TitlePath = {
	x: number;
	y: number;
	viewTop: number;
	viewLeft: number;
	width: number;
	height: number;
	fontSize: number;
	lineHeight: number;
};

function clamp01(value: number): number {
	return Math.min(1, Math.max(0, value));
}

function lerp(a: number, b: number, t: number): number {
	return a + (b - a) * t;
}

/** Scroll progress → transform + viewport position. Vertical leads, horizontal
 * trails, and the floor keeps the projection clear of the sticky site header.
 */
export function titlePath({ progress, start, end, floorTop }: TitlePathInput): TitlePath {
	const p = clamp01(progress);
	const py = 1 - (1 - p) ** titleMotion.dropExponent;
	const px = p ** titleMotion.slideExponent;
	const viewTop = Math.max(lerp(start.top, end.top, py), floorTop + titleMotion.clearancePx);
	const viewLeft = lerp(start.left, end.left, px);

	return {
		x: viewLeft - start.left,
		y: viewTop - start.top,
		viewTop,
		viewLeft,
		width: lerp(start.width, end.width, p),
		height: lerp(start.height, end.height, p),
		fontSize: lerp(start.fontSize, end.fontSize, p),
		lineHeight: lerp(start.lineHeight, end.lineHeight, p),
	};
}
