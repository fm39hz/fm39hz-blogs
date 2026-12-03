/** Motion policy for the collapsing article title.
 * Pure constants (no CSS reads) so the geometry can be tested in isolation.
 */
export const titleMotion = {
	/** ease-out exponent: the vertical drop leads */
	dropExponent: 3,
	/** ease-in exponent: the horizontal slide trails */
	slideExponent: 2,
	/** minimum gap under the sticky site header, px */
	clearancePx: 4,
	/** exponential damping time constant, ms */
	dampingMs: 60,
	/** clamp for a long frame (tab switch), ms */
	maxFrameMs: 50,
	/** assumed duration of the first frame, ms */
	firstFrameMs: 16,
	/** stop easing once every channel is this close, px */
	settlePx: 0.3,
} as const;
