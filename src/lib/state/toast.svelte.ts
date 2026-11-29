import { Toaster } from 'melt/builders';

export type ToastTone = 'success' | 'error';

export interface ToastData {
	message: string;
	tone: ToastTone;
}

// Global toaster instance for copy notifications and warnings
export const globalToaster = new Toaster<ToastData>({
	closeDelay: 3000,
});

/** Show one message. An identical toast already on screen is not stacked. */
export function notify(message: string, tone: ToastTone = 'success'): void {
	const showing = globalToaster.toasts.some(
		(toast) => toast.data.message === message && toast.data.tone === tone,
	);
	if (showing) return;
	globalToaster.addToast({ data: { message, tone } });
}
