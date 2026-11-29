/** Clipboard write primitives. Flow, feedback and state live in `$lib/scrap`. */

export async function copyText(text: string): Promise<boolean> {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		return false;
	}
}
