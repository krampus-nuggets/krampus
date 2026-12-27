import {
	BufferGeometry,
	Color,
	Float32BufferAttribute,
	FrontSide,
	Group,
	LineBasicMaterial,
	LineSegments,
	Mesh,
	MeshBasicMaterial,
	PerspectiveCamera,
	Scene,
	ShapeGeometry,
	WebGLRenderer,
	type Shape,
	type Vector2
} from 'three';
import { FontLoader, type FontData } from 'three/addons/loaders/FontLoader.js';
import fontJson from '#lib/assets/helvetiker_regular.typeface.json';
import {
	CAMERA_FOV,
	capPixelRatio,
	cameraDistance,
	centerOffset,
	REDUCED_MOTION_ANGLE,
	shouldAnimate,
	shouldAntialias,
	SPIN_RADIANS_PER_SECOND,
	WORDMARK_TEXT
} from './fit';

const EXTRUDE_DEPTH = 0.22;
const SHAPE_DIVISIONS = 4;
const GLYPH_SIZE = 1;

export type WordmarkHandle = {
	dispose: () => void;
};

function contoursOf(shape: Shape, divisions: number): Vector2[][] {
	const extracted = shape.extractPoints(divisions);
	return [extracted.shape, ...extracted.holes];
}

function extrusionStrokeGeometry(shapes: Shape[], depth: number, divisions: number): BufferGeometry {
	const half = depth / 2;
	const positions: number[] = [];

	for (const shape of shapes) {
		for (const pts of contoursOf(shape, divisions)) {
			if (pts.length < 2) {
				continue;
			}

			for (let i = 0; i < pts.length; i++) {
				const a = pts[i];
				const b = pts[(i + 1) % pts.length];
				positions.push(a.x, a.y, half, b.x, b.y, half);
				positions.push(a.x, a.y, -half, b.x, b.y, -half);
				positions.push(a.x, a.y, half, a.x, a.y, -half);
			}
		}
	}

	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
	return geometry;
}

export function createWordmark(canvas: HTMLCanvasElement): WordmarkHandle {
	const font = new FontLoader().parse(fontJson as FontData);
	const shapes = font.generateShapes(WORDMARK_TEXT, GLYPH_SIZE);

	const fillGeometry = new ShapeGeometry(shapes);
	fillGeometry.computeBoundingBox();

	const box = fillGeometry.boundingBox;
	const boundsWidth = box ? box.max.x - box.min.x : 1;
	const boundsHeight = box ? box.max.y - box.min.y : 1;
	const boundsDepth = EXTRUDE_DEPTH;
	const offsetX = box ? centerOffset(box.min.x, box.max.x) : 0;
	const offsetY = box ? centerOffset(box.min.y, box.max.y) : 0;
	fillGeometry.translate(offsetX, offsetY, EXTRUDE_DEPTH / 2);

	const strokeGeometry = extrusionStrokeGeometry(shapes, EXTRUDE_DEPTH, SHAPE_DIVISIONS);
	strokeGeometry.translate(offsetX, offsetY, 0);

	const fillMaterial = new MeshBasicMaterial({ color: 0xffffff, side: FrontSide });
	const strokeMaterial = new LineBasicMaterial({ color: 0xffffff });

	const fill = new Mesh(fillGeometry, fillMaterial);
	const stroke = new LineSegments(strokeGeometry, strokeMaterial);

	const wordmark = new Group();
	wordmark.add(fill);
	wordmark.add(stroke);

	const scene = new Scene();
	scene.background = new Color(0x000000);
	scene.add(wordmark);

	const camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.1, 100);
	camera.position.set(0, 0, 4);
	camera.lookAt(0, 0, 0);

	const initialWidth = Math.max(canvas.clientWidth, 1);
	const initialHeight = Math.max(canvas.clientHeight, 1);
	const initialRatio = capPixelRatio(window.devicePixelRatio || 1, initialWidth, initialHeight);

	const renderer = new WebGLRenderer({
		canvas,
		alpha: false,
		antialias: shouldAntialias(initialRatio),
		powerPreference: 'low-power'
	});
	renderer.setClearColor(0x000000, 1);

	const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
	let prefersReducedMotion = motionQuery.matches;
	let documentHidden = document.hidden;

	const onMotionChange = () => {
		prefersReducedMotion = motionQuery.matches;
		if (prefersReducedMotion) {
			wordmark.rotation.y = REDUCED_MOTION_ANGLE;
		}
	};
	const onVisibilityChange = () => {
		documentHidden = document.hidden;
	};

	motionQuery.addEventListener('change', onMotionChange);
	document.addEventListener('visibilitychange', onVisibilityChange);

	if (prefersReducedMotion) {
		wordmark.rotation.y = REDUCED_MOTION_ANGLE;
	}

	const resize = () => {
		const width = canvas.clientWidth;
		const height = canvas.clientHeight;
		if (width <= 0 || height <= 0) {
			return;
		}

		const ratio = capPixelRatio(window.devicePixelRatio || 1, width, height);
		renderer.setPixelRatio(ratio);
		renderer.setSize(width, height, false);
		camera.aspect = width / height;
		camera.position.z = cameraDistance(boundsWidth, boundsHeight, boundsDepth, camera.aspect);
		camera.near = 0.1;
		camera.far = camera.position.z + boundsDepth * 4 + 10;
		camera.updateProjectionMatrix();
	};

	const observer = new ResizeObserver(resize);
	observer.observe(canvas);
	resize();

	let frame = 0;
	let last = performance.now();

	const tick = (now: number) => {
		frame = requestAnimationFrame(tick);
		const delta = (now - last) / 1000;
		last = now;
		if (shouldAnimate(prefersReducedMotion, documentHidden)) {
			wordmark.rotation.y += delta * SPIN_RADIANS_PER_SECOND;
		}
		renderer.render(scene, camera);
	};

	frame = requestAnimationFrame(tick);

	return {
		dispose() {
			cancelAnimationFrame(frame);
			observer.disconnect();
			motionQuery.removeEventListener('change', onMotionChange);
			document.removeEventListener('visibilitychange', onVisibilityChange);
			fillGeometry.dispose();
			strokeGeometry.dispose();
			fillMaterial.dispose();
			strokeMaterial.dispose();
			renderer.dispose();
		}
	};
}
