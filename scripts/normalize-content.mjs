import { readdir, readFile, writeFile } from 'node:fs/promises';
import { relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = new URL('../src/content/', import.meta.url);

async function markdownFiles(dir) {
	const files = [];
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		const url = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, dir);
		if (entry.isDirectory()) files.push(...(await markdownFiles(url)));
		else if (entry.name.endsWith('.md')) files.push(url);
	}
	return files;
}

/** Accepts staged paths from lint-staged; with no args, normalizes all content. */
const args = process.argv.slice(2);
const targets = args.length
	? args.map((path) => pathToFileURL(path))
	: await markdownFiles(root);

for (const url of targets) {
	const source = await readFile(url, 'utf8');
	const nfc = source.normalize('NFC');
	if (source === nfc) continue;
	await writeFile(url, nfc);
	console.log(`normalized ${relative(process.cwd(), fileURLToPath(url))}`);
}
