import type { Attachment } from 'svelte/attachments';
import { titleMotion } from '$lib/design-system/tokens/titleMotion';
import { titlePath } from '$lib/utils/titlePath';

export interface TitleTransitionFrame {
	progress: number;
	/** Sticky group pinned: the toolbar's own title takes over, the projection freezes. */
	pinned: boolean;
	x: number;
	y: number;
	width: number;
	height: number;
	fontSize: number;
	lineHeight: number;
}

/** One rAF-scheduled read per scroll frame; Svelte alone renders the projection.
 * Source and target are untransformed, aria-hidden layout probes, never clones
 * of the moving DOM node. No reparenting, inline style writes or scroll writes.
 *
 * `sticky` is the toolbar group that pins while the title collapses, and it is
 * the only ResizeObserver target. The observer exists solely to invalidate the
 * cached font sizes, and both endpoints share the rem type scale with that
 * group, so its box size changes exactly when those caches go stale. Endpoint
 * rects and the scroll range are re-read live on every frame, so no other node
 * is a signal: the root fires on unrelated document growth, and the header is
 * the element this adapter writes its own frame into.
 *
 * Geometry lives in the pure `titlePath` helper with its policy in
 * `design-system/tokens/titleMotion`: the title drops below the sticky site
 * header first, then slides into the toolbar slot, and `floorTop` keeps it
 * visible even when the source rect scrolls up faster than it drops. The raw
 * target is additionally damped over time so wheel/trackpad jitter is absorbed.
 *
 * The adapter stops at the pin: once `pinned` is true the sticky group no
 * longer moves, its own compact title is on screen, and the projected h1 is
 * frozen over it.
 */
export function titleTransition(
	source: () => HTMLElement | undefined,
	target: () => HTMLElement | undefined,
	sticky: () => HTMLElement | undefined,
	floorTop: () => number,
	onFrame: (frame: TitleTransitionFrame | null) => void,
): Attachment<HTMLElement> {
	return (header) => {
		const from = source();
		const to = target();
		const group = sticky();
		if (!from || !to || !group) return;
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
		let active = true;
		let resizeFrame = 0;
		let raf = 0;
		let lastTime = 0;
		let pinAt = 0;
		let pinned = false;
		let startFont = 0;
		let endFont = 0;
		let startLine = 0;
		let endLine = 0;
		let targetFrame: TitleTransitionFrame | null = null;
		let currentFrame: TitleTransitionFrame | null = null;
		let sourceTop = 0;
		let sourceLeft = 0;
		let targetViewTop = 0;
		let targetViewLeft = 0;
		let currentViewTop = 0;
		let currentViewLeft = 0;

		function atRest(scrollY: number) {
			return pinned && scrollY >= pinAt;
		}

		function compute(): TitleTransitionFrame | null {
			const scrollY = window.scrollY;
			if (atRest(scrollY) || !header || !from || !to || !group) return null;
			const start = from.getBoundingClientRect();
			const end = to.getBoundingClientRect();
			// The source header stays in normal flow. Its document bottom is
			// where the following toolbar starts sticking, even while scrolled.
			const distance = header.getBoundingClientRect().bottom + scrollY;
			pinAt = distance;
			let progress = Math.min(1, Math.max(0, scrollY / Math.max(1, distance)));
			if (reducedMotion.matches) progress = progress < 1 ? 0 : 1;
			pinned = progress === 1;

			const path = titlePath({
				progress,
				start: {
					top: start.top,
					left: start.left,
					width: start.width,
					height: start.height,
					fontSize: startFont,
					lineHeight: startLine,
				},
				end: {
					top: end.top,
					left: end.left,
					width: end.width,
					height: end.height,
					fontSize: endFont,
					lineHeight: endLine,
				},
				floorTop: floorTop(),
			});

			sourceTop = start.top;
			sourceLeft = start.left;
			targetViewTop = path.viewTop;
			targetViewLeft = path.viewLeft;

			return {
				progress,
				pinned,
				x: path.x,
				y: path.y,
				width: path.width,
				height: path.height,
				fontSize: path.fontSize,
				lineHeight: path.lineHeight,
			};
		}

		function mix(a: number, b: number, t: number): number {
			return a + (b - a) * t;
		}

		function blend(
			a: TitleTransitionFrame,
			b: TitleTransitionFrame,
			t: number,
		): TitleTransitionFrame {
			return {
				progress: b.progress,
				pinned: b.pinned,
				x: mix(a.x, b.x, t),
				y: mix(a.y, b.y, t),
				width: mix(a.width, b.width, t),
				height: mix(a.height, b.height, t),
				fontSize: mix(a.fontSize, b.fontSize, t),
				lineHeight: mix(a.lineHeight, b.lineHeight, t),
			};
		}

		function gap(a: TitleTransitionFrame, b: TitleTransitionFrame): number {
			return Math.max(
				Math.abs(a.x - b.x),
				Math.abs(a.y - b.y),
				Math.abs(a.width - b.width),
				Math.abs(a.height - b.height),
				Math.abs(a.fontSize - b.fontSize),
				Math.abs(a.lineHeight - b.lineHeight),
			);
		}

		function schedule() {
			if (raf || !active) return;
			raf = requestAnimationFrame(step);
		}

		/** At most one projection per animation frame. The target comes from a
		 * fresh read; the rendered frame eases toward it so scroll jitter is
		 * absorbed instead of replayed. */
		function step(now: number) {
			raf = 0;
			if (!active) return;
			const next = compute();
			if (next) targetFrame = next;
			if (!targetFrame) return;

			const dt = lastTime
				? Math.min(titleMotion.maxFrameMs, now - lastTime)
				: titleMotion.firstFrameMs;
			lastTime = now;
			const alpha = reducedMotion.matches ? 1 : 1 - Math.exp(-dt / titleMotion.dampingMs);
			let frame = currentFrame ? blend(currentFrame, targetFrame, alpha) : targetFrame;
			if (!currentFrame) {
				currentViewTop = targetViewTop;
				currentViewLeft = targetViewLeft;
			} else {
				// Blend where the title is on screen, not by its transform: the
				// source rect jumps with scroll and would pull it under the header.
				currentViewTop = mix(currentViewTop, targetViewTop, alpha);
				currentViewLeft = mix(currentViewLeft, targetViewLeft, alpha);
				frame = {
					...frame,
					x: currentViewLeft - sourceLeft,
					y: currentViewTop - sourceTop,
				};
			}
			currentFrame = frame;
			onFrame(frame);

			if (!reducedMotion.matches && gap(frame, targetFrame) > titleMotion.settlePx) {
				schedule();
			} else lastTime = 0;
		}

		function measure() {
			if (!from || !to) return;
			const start = getComputedStyle(from);
			const end = getComputedStyle(to);
			startFont = Number.parseFloat(start.fontSize);
			endFont = Number.parseFloat(end.fontSize);
			startLine = Number.parseFloat(start.lineHeight);
			endLine = Number.parseFloat(end.lineHeight);
			schedule();
		}

		measure();
		window.addEventListener('scroll', schedule, { passive: true });
		const observer = new ResizeObserver(() => {
			cancelAnimationFrame(resizeFrame);
			resizeFrame = requestAnimationFrame(measure);
		});
		observer.observe(group);
		reducedMotion.addEventListener('change', schedule);
		void document.fonts.ready.then(() => {
			if (active) measure();
		});

		return () => {
			active = false;
			window.removeEventListener('scroll', schedule);
			cancelAnimationFrame(raf);
			cancelAnimationFrame(resizeFrame);
			raf = 0;
			observer.disconnect();
			reducedMotion.removeEventListener('change', schedule);
			onFrame(null);
		};
	};
}
