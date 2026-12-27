export const WORDMARK_TEXT = 'krampus.';
export const MAX_PIXEL_RATIO = 2;
export const PIXEL_BUDGET = 8_000_000;
export const FIT_MARGIN = 1.3;
export const CAMERA_FOV = 45;
export const REDUCED_MOTION_ANGLE = 0.35;
export const SPIN_RADIANS_PER_SECOND = 0.45;

export function capPixelRatio(
	devicePixelRatio: number,
	cssWidth: number,
	cssHeight: number,
	maxRatio = MAX_PIXEL_RATIO,
	pixelBudget = PIXEL_BUDGET
): number {
	const dpr = Math.min(Math.max(devicePixelRatio, 0), maxRatio);
	if (dpr <= 0 || cssWidth <= 0 || cssHeight <= 0) {
		return 1;
	}

	const area = cssWidth * cssHeight;
	if (area * dpr * dpr <= pixelBudget) {
		return dpr;
	}

	return Math.max(0.5, Math.min(dpr, Math.sqrt(pixelBudget / area)));
}

export function cameraDistance(
	boundsWidth: number,
	boundsHeight: number,
	boundsDepth: number,
	aspect: number,
	fovDeg = CAMERA_FOV,
	margin = FIT_MARGIN
): number {
	const projectedWidth = Math.hypot(Math.max(boundsWidth, 0), Math.max(boundsDepth, 0)) * margin;
	const projectedHeight = Math.max(boundsHeight, 0) * margin;
	const halfTan = Math.tan(((fovDeg * Math.PI) / 180) / 2);
	const safeAspect = Math.max(aspect, 1e-6);
	const distForHeight = projectedHeight / 2 / halfTan;
	const distForWidth = projectedWidth / 2 / (halfTan * safeAspect);
	return Math.max(distForHeight, distForWidth) + Math.max(boundsDepth, 0);
}

export function shouldAnimate(prefersReducedMotion: boolean, documentHidden: boolean): boolean {
	return !prefersReducedMotion && !documentHidden;
}

export function shouldAntialias(pixelRatio: number): boolean {
	return pixelRatio <= 1;
}

export function centerOffset(min: number, max: number): number {
	if (!Number.isFinite(min) || !Number.isFinite(max)) {
		return 0;
	}

	return -(min + max) / 2 || 0;
}
