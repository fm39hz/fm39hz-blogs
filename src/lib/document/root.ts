import type { Language, TextDirection } from '$lib/locale';
import { isThemeMode, type ThemeMode } from '$lib/types';

/**
 * The only module that writes to <html>. That element sits outside the Svelte
 * tree and Svelte has no `<svelte:html>`, so its attributes cannot be rendered
 * from a template:
 *   - lang / dir: the server renders them; client-side locale switches update them here.
 *   - data-theme: app.html sets it before hydration (no flash); toggles update it here.
 *   - --site-header-h: published by SiteHeader so sticky offsets follow real height.
 */

const root = () => document.documentElement;

export function setRootLocale(lang: Language, dir: TextDirection): void {
	root().lang = lang;
	root().dir = dir;
}

/** Theme app.html applied before hydration — the single source for the initial value. */
export function rootTheme(): ThemeMode {
	const applied = root().dataset.theme;
	return isThemeMode(applied) ? applied : 'dark';
}

export function setRootTheme(mode: ThemeMode): void {
	root().dataset.theme = mode;
}

export type TransitionDirection = 'forward' | 'backward';

/** Desktop header height, published for the article toolbar and hash targets. */
export function setRootHeaderHeight(px: number): void {
	root().style.setProperty('--site-header-h', px > 0 ? `${px}px` : '0px');
}

export function setTransitionDirection(direction: TransitionDirection | null): void {
	if (direction) {
		root().dataset.transitionDirection = direction;
	} else {
		delete root().dataset.transitionDirection;
	}
}
