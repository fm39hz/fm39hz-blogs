import type { UIStrings } from '$lib/i18n';
import type { ToastTone } from '$lib/state/toast.svelte';
import type { CopyResult, ScrapPayload } from './model';

/**
 * Turn a copy outcome into what the reader is told. The message depends on the
 * payload too: `text` is the expected result for a code block, but a fallback
 * when the affordance promised an image.
 */
export function copyFeedback(
	payload: ScrapPayload,
	result: CopyResult,
	t: UIStrings,
): { message: string; tone: ToastTone } {
	if (result === 'image') return { message: t.post.copiedImage, tone: 'success' };
	if (result === 'failed') return { message: t.post.copyFailed, tone: 'error' };
	if (payload.image) return { message: t.post.copiedTextOnly, tone: 'success' };
	const message = payload.kind === 'markdown' ? t.post.copiedMarkdown : t.post.copied;
	return { message, tone: 'success' };
}
