/**
 * Measuring side of the sticky chrome. The header element is the source of
 * truth; `root.ts` publishes its height as `--site-header-h` for CSS consumers
 * and this getter serves JS consumers (no second guessed value).
 */
export function siteHeaderBottom(): number {
	if (typeof document === 'undefined') return 0;
	const header = document.querySelector<HTMLElement>('[data-site-header]');
	return header ? header.getBoundingClientRect().bottom : 0;
}
