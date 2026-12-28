export function shouldAnimate(prefersReducedMotion: boolean, documentHidden: boolean): boolean {
	return !prefersReducedMotion && !documentHidden;
}
