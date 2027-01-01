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

export function createRenderer(canvas: HTMLCanvasElement, size: number) {
  canvas.width = canvas.height = size;
  const gl = canvas.getContext("webgl2", { alpha: true, failIfMajorPerformanceCaveat: true, antialias: false, depth: false, stencil: false });
  return gl ? accelerated(gl, size) : null;
}
