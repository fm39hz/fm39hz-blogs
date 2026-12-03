import { DismissibleCollapsible } from '$lib/ui/dismissibleCollapsible.svelte';

/**
 * Site header chrome: one sticky bar on every breakpoint.
 * Only the nav panel has state; scroll never hides the chrome.
 */
export class SiteHeader {
	readonly nav = new DismissibleCollapsible({
		scrollLock: true,
		// Scrim is outside rootEl → document outside-click closes (like GearMenu)
		outsideClick: true,
	});

	close = () => this.nav.close();
}
