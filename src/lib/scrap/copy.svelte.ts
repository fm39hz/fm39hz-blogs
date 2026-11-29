import type { UIStrings } from '$lib/i18n';
import { notify } from '$lib/state/toast.svelte';
import { copyFeedback } from './feedback';
import { copyScrap, type ScrapPayload } from './model';

/** How long the button keeps its done/failed mark (the toast lives longer). */
const FLASH_MS = 1400;

export type CopyStatus = 'idle' | 'pending' | 'done' | 'failed';

/**
 * One copy interaction: idle → pending → done | failed, plus the shared
 * feedback. Owning the whole flow keeps every affordance identical and stops a
 * second click from starting the same work again.
 */
export class CopyAction {
	status = $state<CopyStatus>('idle');
	#payload: () => ScrapPayload;
	#t: () => UIStrings;
	#timer: ReturnType<typeof setTimeout> | undefined;

	constructor(payload: () => ScrapPayload, t: () => UIStrings) {
		this.#payload = payload;
		this.#t = t;
	}

	get pending(): boolean {
		return this.status === 'pending';
	}

	get done(): boolean {
		return this.status === 'done';
	}

	async run(): Promise<void> {
		if (this.status === 'pending') return;
		const payload = this.#payload();
		this.status = 'pending';
		const result = await copyScrap(payload);
		const { message, tone } = copyFeedback(payload, result, this.#t());
		notify(message, tone);
		clearTimeout(this.#timer);
		this.status = result === 'failed' ? 'failed' : 'done';
		this.#timer = setTimeout(() => {
			this.status = 'idle';
		}, FLASH_MS);
	}
}
