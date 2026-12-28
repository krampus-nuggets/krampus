import { createNoiseTile, NOISE_TILE_SIZE, scrollOffsets } from './grid';

const FAR_SCALE = 0.73;
const CREST_THRESHOLD = 1.36;
const FOAM_THRESHOLD = 1.16;
const FOAM_BRIGHTNESS = 0.32;

const VERTEX_SHADER = `#version 300 es
layout(location = 0) in vec2 aPosition;
uniform vec2 uGrid;
uniform vec4 uOffsets;
out vec2 vNear;
out vec2 vFar;

void main() {
	vec2 cell = vec2(aPosition.x + 1.0, 1.0 - aPosition.y) * 0.5 * uGrid;
	vNear = (cell + uOffsets.xy) / ${NOISE_TILE_SIZE.toFixed(1)};
	vFar = (cell * ${FAR_SCALE} + uOffsets.zw) / ${NOISE_TILE_SIZE.toFixed(1)};
	gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform sampler2D uNoise;
in vec2 vNear;
in vec2 vFar;
out vec4 fragColor;

void main() {
	vec3 height = texture(uNoise, vNear).rgb + texture(uNoise, vFar).rgb;
	float crest = step(${CREST_THRESHOLD}, height.r) * (1.0 - step(${CREST_THRESHOLD}, height.g));
	float foam = step(${FOAM_THRESHOLD}, height.b) * ${FOAM_BRIGHTNESS};
	fragColor = vec4(vec3(max(crest, foam)), 1.0);
}
`;

export type OceanHandle = {
	resize: (columns: number, rows: number) => void;
	draw: (step: number) => void;
	dispose: () => void;
};

function attachShader(
	gl: WebGL2RenderingContext,
	program: WebGLProgram,
	type: number,
	source: string
): void {
	const shader = gl.createShader(type);
	if (!shader) {
		return;
	}

	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	gl.attachShader(program, shader);
	gl.deleteShader(shader);
}

export function createOcean(canvas: HTMLCanvasElement): OceanHandle | null {
	const gl = canvas.getContext('webgl2', {
		antialias: false,
		depth: false,
		stencil: false,
		powerPreference: 'low-power'
	});
	if (!gl) {
		return null;
	}

	const program = gl.createProgram();
	attachShader(gl, program, gl.VERTEX_SHADER, VERTEX_SHADER);
	attachShader(gl, program, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		gl.deleteProgram(program);
		return null;
	}

	const triangle = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

	const noise = gl.createTexture();
	gl.bindTexture(gl.TEXTURE_2D, noise);
	gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
	gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, NOISE_TILE_SIZE, NOISE_TILE_SIZE);
	gl.texSubImage2D(
		gl.TEXTURE_2D,
		0,
		0,
		0,
		NOISE_TILE_SIZE,
		NOISE_TILE_SIZE,
		gl.RGBA,
		gl.UNSIGNED_BYTE,
		createNoiseTile()
	);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

	gl.useProgram(program);
	const gridUniform = gl.getUniformLocation(program, 'uGrid');
	const offsetsUniform = gl.getUniformLocation(program, 'uOffsets');

	return {
		resize(columns, rows) {
			canvas.width = columns;
			canvas.height = rows;
			gl.viewport(0, 0, columns, rows);
			gl.uniform2f(gridUniform, columns, rows);
		},
		draw(step) {
			const { near, far } = scrollOffsets(step);
			gl.uniform4f(offsetsUniform, near.x, near.y, far.x, far.y);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},
		dispose() {
			gl.deleteTexture(noise);
			gl.deleteBuffer(triangle);
			gl.deleteProgram(program);
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		}
	};
}
