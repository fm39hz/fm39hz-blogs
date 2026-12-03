<script lang="ts">
import { onMount } from 'svelte';
import { MediaQuery } from 'svelte/reactivity';
import IconButton from '$lib/components/ui/IconButton/IconButton.svelte';
import NavLink from '$lib/components/ui/NavLink/NavLink.svelte';
import cfg from '$lib/config';
import { setRootHeaderHeight } from '$lib/document/root';
import { useTranslations } from '$lib/i18n';
import type { Language } from '$lib/locale';
import { cssToken } from '$lib/utils/cssToken';
import { getLocalizedPath } from '$lib/utils/localized-url';
import GearMenu from '../GearMenu/GearMenu.svelte';
import styles from './Header.module.scss';
import { SiteHeader } from './header.svelte';

let { locale }: { locale: Language } = $props();
let t = $derived(useTranslations(locale));
const header = new SiteHeader();
let headerHeight = $state(0);
// Breakpoint SSOT is the --bp-sm token (STYLING.md); read once in the browser.
let breakpoint = $state('40rem');
let desktop = $derived(new MediaQuery(`min-width: ${breakpoint}`, false));

onMount(() => {
	breakpoint = cssToken('--bp-sm', breakpoint);
});

$effect(() => {
	if (desktop.current) header.close();
});
$effect(() => setRootHeaderHeight(headerHeight));
</script>

<svelte:window onkeydown={header.nav.handleKeydown} />
<svelte:document onclick={header.nav.handleDocumentClick} />

<header
  bind:this={header.nav.rootEl}
  bind:clientHeight={headerHeight}
  data-site-header
  class={styles.root}
  data-open={header.nav.open ? 'true' : undefined}
  data-scroll-lock={header.nav.locksScroll || undefined}
>
  <div class={styles.shell}>
    <div class={styles.bar}>
      <a id="skip-link" href="#main-content" class={styles.skipLink}>{t.a11y.skipToContent}</a>
      <a href={getLocalizedPath('/', locale)} class={styles.title}>{cfg.site.title}</a>
      <IconButton
        {...header.nav.menu.trigger}
        class={styles.menuBtn}
        icon={header.nav.open ? 'ph:x' : 'ph:list'}
        aria-label={header.nav.open ? t.a11y.closeMenu : t.a11y.openMenu}
      />
    </div>

    <nav class={styles.panel} aria-label={t.a11y.navPrimary}>
      <ul {...header.nav.menu.content} class={styles.list}>
        <li>
          <NavLink href={getLocalizedPath('/articles', locale)} onclick={header.close}>{t.nav.posts}</NavLink>
        </li>
        {#if cfg.features.showArchives}
          <li>
            <NavLink href={getLocalizedPath('/archives', locale)} onclick={header.close}>{t.nav.archives}</NavLink>
          </li>
        {/if}
        <li>
          <NavLink href={getLocalizedPath('/author', locale)} onclick={header.close}>{t.nav.about}</NavLink>
        </li>
        <li class={styles.utils}>
          {#if cfg.features.search !== false}
            <IconButton
              href={getLocalizedPath('/search', locale)}
              icon="ph:magnifying-glass"
              title={t.nav.search}
              onclick={header.close}
            />
          {/if}
          <GearMenu />
        </li>
      </ul>
    </nav>
  </div>
</header>

<!-- Visual dim only — dismiss via DismissibleCollapsible outside-click / Escape -->
{#if header.nav.open}
  <div class={styles.scrim} aria-hidden="true"></div>
{/if}
