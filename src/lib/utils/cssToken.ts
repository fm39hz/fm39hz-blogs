/** Reads a CSS custom property from :root. The fallback covers SSR and the
 * first render before the stylesheet is available; without one, a missing
 * token is a configuration error. */
export function cssToken(name: string, fallback?: string): string {
	if (typeof document === 'undefined') return fallback ?? '';
	const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
	if (value) return value;
	if (fallback !== undefined) return fallback;
	throw new Error(`Missing design token ${name}`);
}
