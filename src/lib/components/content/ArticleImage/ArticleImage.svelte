<script lang="ts">
import { page } from '$app/state';
import CopyButton from '$lib/components/ui/CopyButton/CopyButton.svelte';
import { imageElementToPng } from '$lib/scrap/model';
import type { ArticleImageProps } from '../contract';
import styles from './ArticleImage.module.scss';

/** Prose image emitted by `rehypeImages` (see contract.ts). */
let { src, alt = '', title }: ArticleImageProps = $props();

// Same resolution the browser uses for the rendered <img>, so the copied link
// points at the asset the reader is looking at (page URL, not the site root).
let absolute = $derived(new URL(src, page.url).href);
let markdown = $derived(
	`![${alt.replaceAll(']', '\\]')}](${/[\s()]/.test(absolute) ? `<${absolute}>` : absolute}${title ? ` "${title}"` : ''})`,
);

let image = $state<HTMLImageElement>();

function exportImage(): Promise<Blob> {
	return image ? imageElementToPng(image) : Promise.reject(new Error('image not mounted'));
}
</script>

<span class={styles.image} data-image>
  <img bind:this={image} {src} {alt} {title} />
  <CopyButton pinned payload={{ kind: 'image', text: markdown, image: exportImage }} />
</span>
