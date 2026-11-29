/**
 * Bundle the diagram label faces used by the PNG export.
 *
 * The export rasterizes an SVG loaded as an image, and an SVG image cannot load
 * webfonts (or any external resource): each face has to travel as a data URL
 * inside the markup. Asking Google for a per-diagram `text=` subset at click
 * time put network round trips inside the copy gesture, so the subsets are
 * produced here once and shipped as hashed build assets.
 *
 * One face per family the diagram CSS tokens can paint with (`--diagram-font`,
 * `--diagram-font-mono`); the manifest tells the client which file is which.
 *
 * Charset: printable ASCII, Vietnamese (precomposed plus combining marks) and a
 * few symbols labels use. A glyph outside it falls back to the rasterizer's
 * default face, the same way an unreachable font did.
 *
 * Usage: bun scripts/build-diagram-font.ts [--force]
 */

import { access, mkdir, writeFile } from 'node:fs/promises';
import { FONT_CSS_API } from '../src/lib/design-system/tokens/fonts';
import { DIAGRAM_FONT_FAMILY, DIAGRAM_FONT_MONO_FAMILY } from '../src/lib/markdown/fontMetrics';

const DIRECTORY = 'src/lib/assets/fonts';
const MANIFEST = `${DIRECTORY}/fonts.json`;
const USER_AGENT =
	'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

/** One entry per label family the export must be able to paint. */
const FACES = [
	{ family: DIAGRAM_FONT_FAMILY, file: 'sriracha-diagram.woff2', query: DIAGRAM_FONT_FAMILY },
	{
		family: DIAGRAM_FONT_MONO_FAMILY,
		file: 'jetbrains-mono-diagram.woff2',
		query: `${DIAGRAM_FONT_MONO_FAMILY}:wght@400`,
	},
];

/** Vietnamese subsets, straight from the `unicode-range` Google publishes. */
const VIETNAMESE_RANGES: [number, number][] = [
	[0x0102, 0x0103],
	[0x0110, 0x0111],
	[0x0128, 0x0129],
	[0x0168, 0x0169],
	[0x01a0, 0x01a1],
	[0x01af, 0x01b0],
	[0x0300, 0x0301],
	[0x0303, 0x0304],
	[0x0308, 0x0309],
	[0x0323, 0x0323],
	[0x0329, 0x0329],
	[0x1ea0, 0x1ef9],
	[0x20ab, 0x20ab],
];

/** Punctuation and arrows that show up in chart labels and axis titles. */
const EXTRA_SYMBOLS = '…–—‘’“”•·×÷±≈≤≥→←↑↓↔°€';

function charset(): string {
	const chars = new Set<string>();
	for (let code = 0x20; code <= 0x7e; code++) chars.add(String.fromCodePoint(code));
	for (const [from, to] of VIETNAMESE_RANGES) {
		for (let code = from; code <= to; code++) chars.add(String.fromCodePoint(code));
	}
	for (const char of EXTRA_SYMBOLS) chars.add(char);
	return [...chars].sort().join('');
}

function exists(path: string): Promise<boolean> {
	return access(path).then(
		() => true,
		() => false,
	);
}

async function fontFileUrl(family: string, text: string): Promise<string> {
	const query = new URLSearchParams({ family, text });
	const response = await fetch(`${FONT_CSS_API}?${query}`, {
		headers: { 'user-agent': USER_AGENT },
	});
	if (!response.ok) throw new Error(`stylesheet for ${family}: ${response.status}`);
	const url = /url\((https:[^)]+)\)/.exec(await response.text())?.[1];
	if (!url) throw new Error(`stylesheet for ${family} has no font file URL`);
	return url;
}

async function download(file: string, query: string, text: string): Promise<number> {
	const response = await fetch(await fontFileUrl(query, text));
	if (!response.ok) throw new Error(`font file for ${file}: ${response.status}`);
	const bytes = new Uint8Array(await response.arrayBuffer());
	if (String.fromCharCode(...bytes.subarray(0, 4)) !== 'wOF2')
		throw new Error(`font file for ${file} is not WOFF2`);
	await writeFile(`${DIRECTORY}/${file}`, bytes);
	return bytes.byteLength;
}

const force = process.argv.includes('--force');
const present = await Promise.all(
	[MANIFEST, ...FACES.map((face) => `${DIRECTORY}/${face.file}`)].map(exists),
);

if (!force && present.every(Boolean)) {
	console.log(`${MANIFEST} exists; pass --force to regenerate.`);
} else {
	const text = charset();
	await mkdir(DIRECTORY, { recursive: true });
	for (const face of FACES) {
		const size = await download(face.file, face.query, text);
		console.log(`${DIRECTORY}/${face.file}: ${size} bytes (${face.family})`);
	}
	const manifest = FACES.map(({ family, file }) => ({ family, file }));
	await writeFile(MANIFEST, `${JSON.stringify(manifest, null, '\t')}\n`);
	console.log(`${MANIFEST}: ${manifest.length} faces for ${text.length} glyphs.`);
}
