<script lang="ts">
import Icon from '$lib/design-system/primitives/Icon.svelte';
import { useTranslations } from '$lib/i18n';
import { locale } from '$lib/i18n-state.svelte';
import { CopyAction } from '$lib/scrap/copy.svelte';
import type { ScrapPayload } from '$lib/scrap/model';
import styles from './CopyButton.module.scss';

/**
 * Copy button for one scrap. `pinned` = top-right corner of the nearest
 * positioned ancestor (the scrap shell); otherwise the parent places it.
 */
let { payload, pinned = false }: { payload: ScrapPayload; pinned?: boolean } = $props();

let i18n = $derived(useTranslations(locale.value));
let action = new CopyAction(
	() => payload,
	() => i18n,
);
let label = $derived(
	{
		code: i18n.a11y.copyCode,
		figure: i18n.a11y.copyFigure,
		image: i18n.a11y.copyImage,
		markdown: i18n.a11y.copyMarkdown,
	}[payload.kind],
);
</script>

<button
  type="button"
  class={[styles.btn, pinned && styles.pinned, action.done && styles.copied]}
  onclick={() => action.run()}
  onpointerenter={() => payload.prepare?.()}
  onfocus={() => payload.prepare?.()}
  disabled={action.pending}
  aria-busy={action.pending}
  aria-label={label}
  title={label}
>
  {#if action.pending}
    <Icon icon="ph:circle-notch" class={`${styles.icon} ${styles.spinning}`} />
  {:else}
    <Icon icon={action.done ? 'ph:check' : 'ph:paperclip'} class={styles.icon} />
  {/if}
</button>
