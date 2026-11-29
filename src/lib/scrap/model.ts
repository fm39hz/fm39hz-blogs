/**
 * Notebook scrap = one visual unit in prose that can be copied.
 *
 * Payloads come from component props (code source, prerendered diagram art),
 * never from reading the rendered DOM.
 */

import bundledFaces from '$lib/assets/fonts/fonts.json';
import type { DiagramArt } from '$lib/components/content/contract';
import { copyText } from '$lib/utils/clipboard';

export type ScrapKind = 'code' | 'figure' | 'image' | 'markdown';

/** What actually reached the clipboard, so the UI can say which. */
export type CopyResult = 'image' | 'text' | 'failed';

export type ScrapPayload = {
	kind: ScrapKind;
	/** Canonical text for clipboard / paste into notes */
	text: string;
	/** Optional rich image (diagram/chart), produced on demand */
	image?: () => Promise<Blob>;
	/** Warm what `image` needs on hover/focus, before the click */
	prepare?: () => void;
};

/** Label faces shipped with the build (scripts/build-diagram-font.ts). */
const FACES: { family: string; file: string }[] = bundledFaces;

const FACE_URLS = import.meta.glob<string>('/src/lib/assets/fonts/*.woff2', {
	query: '?url',
	import: 'default',
	eager: true,
});

const SVG_NS = 'http://www.w3.org/2000/svg';

function toBase64(buffer: ArrayBuffer): string {
	const bytes = new Uint8Array(buffer);
	let binary = '';
	for (let i = 0; i < bytes.length; i += 0x8000) {
		binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
	}
	return btoa(binary);
}

function faceUrl(file: string): string | undefined {
	for (const [path, url] of Object.entries(FACE_URLS)) {
		if (path.endsWith(`/${file}`)) return url;
	}
	return undefined;
}

async function loadFace(family: string, file: string): Promise<string> {
	const url = faceUrl(file);
	if (!url) return '';
	try {
		const response = await fetch(url);
		if (!response.ok) throw new Error(`font ${response.status}`);
		const data = toBase64(await response.arrayBuffer());
		return `@font-face{font-family:'${family}';src:url(data:font/woff2;base64,${data}) format('woff2');}`;
	} catch {
		return '';
	}
}

const faceCss = new Map<string, Promise<string>>();

/**
 * An SVG decoded as an image cannot load webfonts, so each label face travels
 * inline as a data URL. It ships with the build; this reads the bundled asset
 * once per session (`prefetchDiagramFonts` warms it off the click path).
 */
function diagramFace(family: string): Promise<string> {
	const cached = faceCss.get(family);
	if (cached) return cached;
	const file = FACES.find((face) => face.family === family)?.file;
	if (!file) return Promise.resolve('');
	const pending = loadFace(family, file).then((css) => {
		if (!css) faceCss.delete(family);
		return css;
	});
	faceCss.set(family, pending);
	return pending;
}

/** Custom properties the export paints with, read from the figure's computed style. */
function pinnedStyle(art: DiagramArt, scope: Element): string {
	const style = getComputedStyle(scope);
	return art.paint
		.map((name) => [name, style.getPropertyValue(name).trim()] as const)
		.filter(([, value]) => value)
		.map(([name, value]) => `${name}:${value}`)
		.join(';');
}

/**
 * Faces the pinned values actually paint with. Only bundled families are
 * inlined; anything else falls back to the rasterizer's default face, the same
 * way an unreachable font did.
 */
function pinnedFaces(pinned: string): { family: string; file: string }[] {
	const first = new Set<string>();
	for (const declaration of pinned.split(';')) {
		const value = declaration.slice(declaration.indexOf(':') + 1);
		const family = value
			.split(',')[0]
			?.trim()
			.replace(/^['"]|['"]$/g, '');
		if (family) first.add(family);
	}
	return FACES.filter((face) => first.has(face.family));
}

/** Warm the bundled faces a figure needs, while it is on screen. */
export function prefetchDiagramFonts(art: DiagramArt, scope: Element): void {
	for (const face of pinnedFaces(pinnedStyle(art, scope))) void diagramFace(face.family);
}

const pngCache = new WeakMap<Element, { key: string; blob: Promise<Blob> }>();

/**
 * Rasterize prerendered diagram art to PNG. The cached blob is keyed by the
 * pinned custom properties (which include the theme) and the pixel scale, so a
 * theme change invalidates it automatically.
 */
export function diagramToPng(art: DiagramArt, scope: Element): Promise<Blob> {
	const pinned = pinnedStyle(art, scope);
	const scale = Math.max(2, globalThis.devicePixelRatio || 1);
	const key = `${pinned}|${scale}`;
	const cached = pngCache.get(scope);
	if (cached?.key === key) return cached.blob;
	const blob = rasterize(art, scope, pinned, scale);
	pngCache.set(scope, { key, blob });
	return blob;
}

async function rasterize(
	art: DiagramArt,
	scope: Element,
	pinned: string,
	scale: number,
): Promise<Blob> {
	const faces = await Promise.all(pinnedFaces(pinned).map((face) => diagramFace(face.family)));
	const standalone = `<svg xmlns="${SVG_NS}" width="${art.width}" height="${art.height}"><style>${faces.join('')}:root{${pinned}}</style>${art.svg}</svg>`;

	const url = URL.createObjectURL(
		new Blob([standalone], { type: 'image/svg+xml;charset=utf-8' }),
	);
	try {
		const img = new Image();
		img.src = url;
		await img.decode();
		const canvas = new OffscreenCanvas(art.width * scale, art.height * scale);
		const ctx = canvas.getContext('2d');
		if (!ctx) throw new Error('no 2d');
		ctx.fillStyle = getComputedStyle(scope).getPropertyValue('--diagram-surface').trim();
		ctx.fillRect(0, 0, canvas.width, canvas.height);
		ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
		return await canvas.convertToBlob({ type: 'image/png' });
	} finally {
		URL.revokeObjectURL(url);
	}
}

/**
 * Copy the rendered prose image as PNG. It is same-origin and already decoded
 * by the browser, so drawing the element skips both a fetch and a second decode.
 * A cross-origin image taints the canvas; `copyScrap` then falls back to text.
 */
export async function imageElementToPng(image: HTMLImageElement): Promise<Blob> {
	await image.decode();
	const canvas = new OffscreenCanvas(image.naturalWidth, image.naturalHeight);
	const ctx = canvas.getContext('2d');
	if (!ctx) throw new Error('no 2d');
	ctx.drawImage(image, 0, 0);
	return await canvas.convertToBlob({ type: 'image/png' });
}

/**
 * Write a scrap to the clipboard: PNG + text when an image exists, else text.
 * A rejected rich write is not a failed copy — the text payload still carries
 * the content, so the result says which one landed.
 */
export async function copyScrap(payload: ScrapPayload): Promise<CopyResult> {
	if (payload.image) {
		try {
			// Pass the pending Blob so the clipboard write stays inside the user gesture (Safari).
			const parts: Record<string, Blob | Promise<Blob>> = { 'image/png': payload.image() };
			if (payload.text)
				parts['text/plain'] = new Blob([payload.text], { type: 'text/plain' });
			await navigator.clipboard.write([new ClipboardItem(parts)]);
			return 'image';
		} catch {
			// fall through to text
		}
	}
	if (!payload.text) return 'failed';
	return (await copyText(payload.text)) ? 'text' : 'failed';
}
