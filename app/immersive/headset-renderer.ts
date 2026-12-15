// The 48 views are arranged in twelve 2×2 sheets. Each of the 47 adjacent
// pairs has a measured motion field, packed 8×6 in a lossless data texture.
// R/G = 128 + 5 × (dx, dy) in 704 px reference space, at 8 px intervals.
export const views = 48;
export const sheetCount = views / 4;
const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(2.0 * p - 1.0, 0.0, 1.0);
  uv = vec2(p.x, 1.0 - p.y);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D firstView, nextView, vectors;
uniform float angle;
uniform vec2 pixel;

vec2 motion(vec2 point, vec2 cell) {
  vec2 rg = texture(vectors, (cell + clamp(point, 0.0, 1.0)) / vec2(8.0, 6.0)).rg;
  return (rg * 255.0 - 128.0) / (5.0 * 704.0);
}

vec4 viewAt(sampler2D sheet, vec2 point, float index, float strength) {
  vec2 quadrant = vec2(mod(index, 2.0), mod(floor(index * .5), 2.0));
  vec2 p = (quadrant + clamp(point, pixel, 1.0 - pixel)) * .5;
  vec4 detail = texture(sheet, p);
  // Recover fine detail softened by fractional sampling, without a bright
  // fringe on the transparent outline of the microphone.
  vec4 around = texture(sheet, p + vec2(pixel.x, 0.0)) + texture(sheet, p - vec2(pixel.x, 0.0))
              + texture(sheet, p + vec2(0.0, pixel.y)) + texture(sheet, p - vec2(0.0, pixel.y));
  return detail + strength * (detail - around * .25);
}

void main() {
  float i = min(floor(angle), 46.0);
  float t = angle - i;
  vec2 cell = vec2(mod(i, 8.0), floor(i / 8.0));
  // The field is measured midway between poses. Follow the same surface
  // in both views *before* combining their premultiplied colours.
  vec2 velocity = motion(uv, cell);
  velocity = motion(uv + (.5 - t) * velocity, cell);
  float sharpen = .12 + .96 * t * (1.0 - t);
  vec4 a = viewAt(firstView, uv - t * velocity, i, sharpen);
  vec4 b = viewAt(nextView, uv + (1.0 - t) * velocity, i + 1.0, sharpen);
  color = clamp(mix(a, b, smoothstep(.06, .94, t)), 0.0, 1.0);
  color.rgb = min(color.rgb, vec3(color.a));
}`;

function accelerated(gl: WebGL2RenderingContext, size: number) {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) { gl.deleteProgram(program); return null; }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.uniform2f(gl.getUniformLocation(program, "pixel"), .5 / size, .5 / size);
  gl.uniform1i(gl.getUniformLocation(program, "firstView"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "nextView"), 1);
  gl.uniform1i(gl.getUniformLocation(program, "vectors"), 2);
  const angleUniform = gl.getUniformLocation(program, "angle");
  const textures: WebGLTexture[] = [];
  function bind(slot: number, index: number) {
    gl.activeTexture(gl.TEXTURE0 + slot);
    gl.bindTexture(gl.TEXTURE_2D, textures[index]);
  }
  function add(index: number, image: HTMLImageElement) {
    const texture = gl.createTexture();
    if (!texture) throw new Error("Texture unavailable");
    textures[index] = texture;
    bind(index === sheetCount ? 2 : 0, index);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  }
  function paint(angle: number) {
    const a = Math.min(Math.floor(angle), views - 2);
    bind(0, a >> 2);
    bind(1, (a + 1) >> 2);
    gl.uniform1f(angleUniform, angle);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return { add, paint, dispose() {
    textures.forEach(texture => gl.deleteTexture(texture));
    gl.useProgram(null);
    gl.deleteProgram(program);
  } };
}

// Software path for browsers with WebGL disabled. Interpolate two pairs of
// 8-bit channels together so the inner loop allocates no arrays or objects.
function lerp(a: number, b: number, weight: number) {
  const mask = 0x00ff00ff, inv = 256 - weight;
  const rb = (a & mask) * inv + (b & mask) * weight + 0x800080;
  const ga = ((a >>> 8) & mask) * inv + ((b >>> 8) & mask) * weight + 0x800080;
  return ((rb >>> 8) & mask) | (ga & 0xff00ff00);
}
function sample(pixels: Uint32Array, x: number, y: number, size: number) {
  const ix = x | 0, iy = y | 0, index = ix + iy * size;
  const fx = ((x - ix) * 256) | 0, fy = ((y - iy) * 256) | 0;
  return lerp(lerp(pixels[index], pixels[index + 1], fx),
              lerp(pixels[index + size], pixels[index + size + 1], fx), fy);
}

function software(ctx: CanvasRenderingContext2D, size: number) {
  const staging = document.createElement("canvas");
  staging.width = staging.height = Math.max(704, 2 * size);
  const read = staging.getContext("2d", { willReadFrequently: true })!;
  const frames: Uint32Array[] = [], fields: Float32Array[] = [];
  const output = ctx.createImageData(size, size);
  const pixels = new Uint32Array(output.data.buffer);
  function add(index: number, image: HTMLImageElement) {
    read.globalCompositeOperation = "copy";
    read.drawImage(image, 0, 0);
    if (index === sheetCount) {
      for (let i = 0; i < views - 1; i++) {
        const data = read.getImageData(i % 8 * 88, (i >> 3) * 88, 88, 88).data;
        const field = fields[i] = new Float32Array(88 * 88 * 2);
        for (let j = 0; j < field.length; j++) {
          field[j] = (data[(j >> 1) * 4 + j % 2] - 128) * size / (5 * 704);
        }
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const data = read.getImageData(i % 2 * size, (i >> 1) * size, size, size).data;
        frames[index * 4 + i] = new Uint32Array(data.buffer);
      }
    }
  }
  const row = new Float32Array(88 * 2);
  const step = 88 / size;
  function paint(angle: number) {
    const a = Math.min(Math.floor(angle), views - 2), t = angle - a;
    const first = frames[a], next = frames[a + 1], field = fields[a];
    const weight = Math.round(t * t * (3 - 2 * t) * 256);
    // All views have transparent margins. Keep one full grid cell for sampling.
    for (let y = Math.ceil(size / 88); y < size - size / 88; y++) {
      const gy = (y + .5) * step - .5, iy = Math.floor(gy), v = gy - iy;
      for (let j = 0, k = iy * 176; j < 176; j++, k++) {
        row[j] = field[k] + v * (field[k + 176] - field[k]);
      }
      for (let x = Math.ceil(size / 88); x < size - size / 88; x++) {
        const gx = (x + .5) * step - .5, p = (gx | 0) * 2, u = gx - p * .5;
        // Most of the canvas is transparent. No need for sub-pixel
        // sampling or an extra buffer clear outside the moving object.
        const index = y * size + x;
        if (!(row[p] || row[p + 1] || row[p + 2] || row[p + 3])) {
          pixels[index] = first[index] === next[index] ? first[index] : lerp(first[index], next[index], weight);
          continue;
        }
        const dx = row[p] + u * (row[p + 2] - row[p]);
        const dy = row[p + 1] + u * (row[p + 3] - row[p + 1]);
        const from = x - t * dx, top = y - t * dy;
        pixels[index] = lerp(sample(first, from, top, size), sample(next, from + dx, top + dy, size), weight);
      }
    }
    ctx.putImageData(output, 0, 0);
  }
  return { add, paint, dispose() {
    frames.length = fields.length = 0;
    staging.width = staging.height = 1;
  } };
}

export function createRenderer(canvas: HTMLCanvasElement, size: number) {
  canvas.width = canvas.height = size;
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false });
  if (gl) return accelerated(gl, size);
  const ctx = canvas.getContext("2d", { alpha: true });
  return ctx && software(ctx, size);
}
