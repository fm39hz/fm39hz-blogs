/**
 * Publication state is authorial intent, independent of where an article is
 * viewed. Do not fold it into visibility: preview shows every state, but only
 * `public` may reach the published site.
 *
 * Build-safe: relative imports only (vite.config.ts loads this module).
 */

import type { PostMeta } from '../types';
import type { PublicationContext } from './types';

export type PublicationState = 'private' | 'draft' | 'scheduled' | 'public';

/** Precedence matters: a private article stays private even if `draft` is false. */
export function publicationState(
	metadata: PostMeta,
	now: number,
	scheduledMarginMs: number,
): PublicationState {
	if (metadata.visibility === 'private') return 'private';
	if (metadata.draft) return 'draft';
	if (new Date(metadata.pubDatetime).getTime() - scheduledMarginMs >= now) return 'scheduled';
	return 'public';
}

/** Public builds render only public articles; preview renders everything. */
export function isVisible(state: PublicationState, context: PublicationContext): boolean {
	return context.mode === 'preview' || state === 'public';
}
