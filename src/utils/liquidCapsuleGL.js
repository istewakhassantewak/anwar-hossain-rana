const MAX_STRANDS = 10;
const STRAND_PTS = 10;
const MAX_RIPPLES = 5;

const VS_QUAD = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FS_GBUFFER = `#version 300 es
precision highp float;
precision highp int;

#define MAXS ${MAX_STRANDS}
#define NP ${STRAND_PTS}
#define MAXR ${MAX_RIPPLES}

uniform vec2 uRes;
uniform float uDpr;
uniform vec4 uBtn;    // cx, cy, halfWidth, halfHeight
uniform vec4 uBtnZ;   // top, sink, dome, unused
uniform vec4 uBtnZ2;  // lift, bevelRadius, unused, unused
uniform int uNS;
uniform vec4 uPts[MAXS * NP];
uniform vec4 uBox[MAXS];
uniform vec4 uAnc[MAXS];
uniform vec4 uRip[MAXR];
uniform float uZTop;

out vec4 outG;

uint gMask[MAXS];

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

vec2 button2D(vec2 p) {
  vec2 q = p - uBtn.xy;
  float d = length(vec2(max(abs(q.x) - max(0.0, uBtn.z - uBtn.w), 0.0), q.y)) - uBtn.w;
  if (d > 110.0) return vec2(d, 0.0);

  float inner = clamp(-d / max(1.0, uBtn.w), 0.0, 1.0);
  float disp = uBtnZ.z * (1.0 - (1.0 - inner) * (1.0 - inner));
  float body = smoothstep(1.0, -14.0, d);
  float lift = 0.0;

  for (int i = 0; i < MAXS; i++) {
    if (i >= uNS) break;
    vec4 an = uAnc[i];
    if (an.z <= 0.0) continue;
    vec2 dp = p - an.xy;
    float r2 = dot(dp, dp);
    lift += an.z * exp(-r2 / max(12.0, 2.0 * an.w * an.w));
  }

  for (int i = 0; i < MAXR; i++) {
    vec4 r = uRip[i];
    if (r.w <= 0.0) continue;
    float sg = 12.0 + r.z * 42.0;
    float rd = length(p - r.xy);
    float ring = exp(-pow(rd - r.z * 115.0, 2.0) / (2.0 * sg * sg * 0.16));
    lift += r.w * 1.15 * ring * exp(-r.z * 3.8);
  }

  disp += lift * body;
  return vec2(d, disp);
}

float sdButton(vec2 bd, float z) {
  float hh = 0.5 * (uBtnZ.x + uBtnZ.y);
  float zc = 0.5 * (uBtnZ.x - uBtnZ.y) + uBtnZ2.x;
  float re = min(uBtnZ2.y, hh);
  vec2 w = vec2(bd.x + re, abs(z - zc) - hh + re);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - re - bd.y;
}

float sdSeg(vec3 p, vec4 a, vec4 b) {
  vec3 pa = p - a.xyz;
  vec3 ba = b.xyz - a.xyz;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
  return length(pa - ba * h) - mix(a.w, b.w, h);
}

float map(vec3 p, vec2 bd, out float dB, out float dS) {
  dB = sdButton(bd, p.z);
  float ds = 1e5;
  for (int s = 0; s < MAXS; s++) {
    if (s >= uNS) break;
    uint m = gMask[s];
    if (m == 0u) continue;
    float dd = 1e5;
    for (int j = 0; j < NP - 1; j++) {
      if ((m & (1u << uint(j))) == 0u) continue;
      dd = min(dd, sdSeg(p, uPts[s * NP + j], uPts[s * NP + j + 1]));
    }
    ds = smin(ds, dd, 2.5);
  }
  dS = ds;
  return smin(dB, ds, 5.5);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;

  for (int s = 0; s < MAXS; s++) {
    gMask[s] = 0u;
    if (s >= uNS) continue;
    vec4 bb = uBox[s];
    if (p.x < bb.x || p.y < bb.y || p.x > bb.z || p.y > bb.w) continue;
    uint m = 0u;
    for (int j = 0; j < NP - 1; j++) {
      vec4 a = uPts[s * NP + j];
      vec4 b = uPts[s * NP + j + 1];
      vec2 pa = p - a.xy;
      vec2 ba = b.xy - a.xy;
      float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
      if (length(pa - ba * h) - max(a.w, b.w) < 7.5) {
        m |= (1u << uint(j));
      }
    }
    gMask[s] = m;
  }

  vec2 bd = button2D(p);
  float z = uZTop;
  float minD = 1e5;
  float dB = 1e5;
  float dS = 1e5;
  bool hit = false;

  for (int i = 0; i < 48; i++) {
    float d = map(vec3(p, z), bd, dB, dS);
    minD = min(minD, d);
    if (d < 0.03) {
      hit = true;
      break;
    }
    z -= max(d * 0.85, 0.02);
    if (z < 0.0) break;
  }

  if (!hit) {
    outG = vec4(clamp(minD / 4.0, 0.0, 1.0), 0.0, 0.0, 0.0);
    return;
  }

  vec3 pos = vec3(p, z);
  const vec2 k = vec2(1.0, -1.0);
  const float e = 0.35;
  float t0, t1;
  vec3 n = k.xyy * map(pos + k.xyy * e, button2D(pos.xy + k.xy * e), t0, t1)
         + k.yyx * map(pos + k.yyx * e, button2D(pos.xy + k.yy * e), t0, t1)
         + k.yxy * map(pos + k.yxy * e, button2D(pos.xy + k.yx * e), t0, t1)
         + k.xxx * map(pos + k.xxx * e, button2D(pos.xy + k.xx * e), t0, t1);
  n = normalize(n);
  float mat = 1.0 + smoothstep(-1.5, 1.5, dB - dS);
  outG = vec4(n.xy * 0.5 + 0.5, clamp(z / 128.0, 0.0, 1.0), mat * 0.25);
}`;

const FS_SHADE = `#version 300 es
precision highp float;

uniform sampler2D uG;
uniform sampler2D uLabel;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform vec4 uLabelBox;
uniform vec2 uLabelTx;
uniform float uZMax;
uniform float uLift;
uniform vec4 uBtnP;
uniform vec4 uGlow;

out vec4 outC;

vec3 KEY;

vec4 dec(vec4 g) {
  if (g.a < 0.1) return vec4(g.r * 4.0, 0.0, 0.0, 0.0);
  return vec4(g.rg * 2.0 - 1.0, g.b * 128.0, g.a * 4.0);
}

vec2 uvOf(vec2 p) {
  return vec2(p.x * uDpr / uRes.x, 1.0 - p.y * uDpr / uRes.y);
}

vec4 gAt(ivec2 c) {
  return dec(texelFetch(uG, clamp(c, ivec2(0), ivec2(uRes) - 1), 0));
}

float hAt(vec2 p, float lod) {
  return textureLod(uG, uvOf(p), lod).b * 128.0;
}

float softbox(vec3 R, vec3 c, vec2 size, float edge) {
  float cd = dot(R, c);
  if (cd <= 0.0) return 0.0;
  vec3 t1 = normalize(cross(c, vec3(0.0, 0.0, 1.0)));
  vec3 t2 = cross(t1, c);
  vec2 q = abs(vec2(dot(R, t1), dot(R, t2)) / cd) / size;
  return (1.0 - smoothstep(edge, 1.0, q.x)) * (1.0 - smoothstep(edge, 1.0, q.y));
}

vec3 env(vec3 R) {
  vec2 rd = normalize(R.xy + vec2(1e-5));
  float keySide = 0.5 + 0.5 * dot(rd, normalize(KEY.xy));
  vec3 c = vec3(0.02, 0.015, 0.02);
  c += vec3(0.96, 0.92, 0.94) * 5.2 * softbox(R, normalize(vec3(-0.34, -0.42, 0.84)), vec2(0.32, 0.25), 0.7);
  c += vec3(0.7, 0.8, 1.0) * 6.5 * softbox(R, normalize(vec3(-0.96, 0.08, 0.2)), vec2(0.75, 0.035), 0.7);
  c += vec3(1.0, 0.45, 0.5) * 4.2 * softbox(R, normalize(vec3(0.95, -0.12, 0.24)), vec2(0.75, 0.035), 0.7);
  c += vec3(1.0) * 4.5 * softbox(R, normalize(vec3(0.45, 0.55, 0.75)), vec2(0.08, 0.08), 0.5);
  float wall = 1.0 - smoothstep(0.0, 0.12, R.z);
  c += vec3(0.32, 0.06, 0.1) * wall * wall * keySide * keySide;
  return c;
}

float softShadow(vec2 p, float h0) {
  vec2 L2 = normalize(KEY.xy);
  float tanE = KEY.z / length(KEY.xy);
  float res = 1.0;
  float s = 1.2;
  for (int i = 0; i < 20; i++) {
    float zr = h0 + s * tanE;
    if (zr > uZMax) break;
    float hgt = hAt(p + L2 * s, log2(1.0 + s * 0.08 * uDpr));
    res = min(res, (1.5 - 0.65 * uLift) * (zr - hgt) / s);
    if (res < -0.2) break;
    s += 1.1 + s * 0.18;
  }
  res = clamp(res, 0.0, 1.0);
  return res * res * (3.0 - 2.0 * res);
}

vec3 shadeLabel(vec2 lu, float sh) {
  vec2 tx = uLabelTx;
  float mx = texture(uLabel, lu + vec2(tx.x, 0.0)).a - texture(uLabel, lu - vec2(tx.x, 0.0)).a;
  float my = texture(uLabel, lu + vec2(0.0, tx.y)).a - texture(uLabel, lu - vec2(0.0, tx.y)).a;
  vec3 N = normalize(vec3(-mx * 1.15, -my * 1.15, 1.0));
  vec3 R = reflect(vec3(0.0, 0.0, -1.0), N);
  vec3 silver = vec3(0.92, 0.93, 0.96);
  float t = clamp((lu.y - 0.3) / 0.4, 0.0, 1.0);
  float grad = mix(1.08, 0.72, smoothstep(0.0, 1.0, t));
  vec3 col = silver * grad * (0.84 + 0.16 * sh);
  col += env(R) * silver * 0.25;
  float edge = clamp(length(vec2(mx, my)) * 1.6, 0.0, 1.0);
  float facing = dot(normalize(vec2(mx, my) + 1e-5), normalize(KEY.xy));
  col *= 1.0 - 0.22 * edge * smoothstep(0.0, 0.8, -facing);
  col += vec3(1.0) * 0.55 * edge * smoothstep(0.1, 0.9, facing);
  return col;
}

vec3 shadeGoo(vec2 p, vec4 g) {
  vec3 N = vec3(g.xy, sqrt(max(1e-4, 1.0 - dot(g.xy, g.xy))));
  float strandness = clamp(g.w - 1.0, 0.0, 1.0);
  vec3 V = vec3(0.0, 0.0, 1.0);
  float NdV = clamp(N.z, 0.03, 1.0);
  vec3 R = reflect(-V, N);
  float F = 0.05 + 0.95 * pow(1.0 - NdV, 5.0);
  float sh = softShadow(p, g.z + 0.5);

  vec3 dN = vec3(N.xy, 0.0) * 0.06 + vec3(0.01, 0.008, 0.0);
  vec3 spec = vec3(env(normalize(R + dN)).r, env(R).g, env(normalize(R - dN)).b) * F * mix(0.55, 1.0, sh);

  vec3 Hh = normalize(KEY + V);
  float NdH = max(dot(N, Hh), 0.0);
  float a2 = 0.003;
  float D = a2 / (3.14159 * pow(NdH * NdH * (a2 - 1.0) + 1.0, 2.0));
  spec += vec3(0.95, 0.92, 0.96) * D * F * 0.52 * sh;

  float matte = (1.0 - strandness) * 0.88;
  vec3 rough = vec3(0.95, 0.88, 0.90) * pow(max(dot(R, normalize(vec3(-0.34, -0.42, 0.84))), 0.0), 8.0) * F * 0.72;
  spec = mix(spec, rough, matte);

  vec3 tint = uGlow.rgb * (0.04 + 0.08 * strandness + 0.04 * uLift);
  vec3 col = tint + spec;

  // Rotating specular rim highlight
  float bevel = 1.0 - smoothstep(0.32, 0.88, N.z);
  vec2 cq = (p - uBtnP.xy) / max(vec2(1.0), uBtnP.zw);
  float glint = pow(0.5 + 0.5 * cos(atan(cq.y, cq.x) - uTime * 0.95), 24.0);
  vec3 rimC = mix(vec3(0.85, 0.9, 1.0), uGlow.rgb, 0.35) * 0.65 + vec3(1.0) * glint * 1.35;
  col += rimC * bevel * 0.48 * (1.0 - strandness) * mix(0.7, 1.0, sh);

  // Embossed silver label inside capsule top
  vec2 lu = (p - uLabelBox.xy) / (2.0 * uLabelBox.zw) + 0.5;
  if (lu.x > 0.0 && lu.y > 0.0 && lu.x < 1.0 && lu.y < 1.0) {
    float m = texture(uLabel, lu).a * (1.0 - smoothstep(0.15, 0.5, strandness));
    if (m > 0.004) {
      col = mix(col, shadeLabel(lu, sh), m);
    }
  }
  return col;
}

float sdPill(vec2 q, vec2 b) {
  return length(vec2(max(abs(q.x) - max(0.0, b.x - b.y), 0.0), q.y)) - b.y;
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  KEY = normalize(vec3(-0.45, -0.56, 0.74));
  ivec2 c = ivec2(gl_FragCoord.xy);
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec4 g = gAt(c);

  vec3 col = vec3(0.0);
  float a = 0.0;

  if (g.w < 0.5) {
    float cov = clamp(0.5 - g.x * uDpr, 0.0, 1.0);
    if (cov > 0.0) {
      vec4 n0 = gAt(c + ivec2(1, 0));
      vec4 n1 = gAt(c - ivec2(1, 0));
      vec4 n2 = gAt(c + ivec2(0, 1));
      vec4 n3 = gAt(c - ivec2(0, 1));
      vec4 gn = n0.w > 0.5 ? n0 : n1.w > 0.5 ? n1 : n2.w > 0.5 ? n2 : n3.w > 0.5 ? n3 : vec4(0.0);
      col = gn.w > 0.5 ? shadeGoo(p, gn) : vec3(0.014);
      a = cov;
    }
  } else {
    col = shadeGoo(p, g);
    a = 1.0;
  }

  col = pow(aces(col * 0.96), vec3(1.0 / 2.2));
  float gd = max(sdPill(p - uBtnP.xy, uBtnP.zw), 0.0);
  float ga = uGlow.a * (exp(-gd / 14.0) * 0.72 + exp(-gd / 46.0) * 0.28);
  vec3 outRgb = col * a + uGlow.rgb * ga * (1.0 - a);
  float outA = a + ga * (1.0 - a);
  outC = vec4(outRgb, outA);
}`;

function compileShader(gl, type, source) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, source.trim());
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function linkProgram(gl, fsSource, uniformNames) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VS_QUAD);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  const u = {};
  for (const name of uniformNames) {
    u[name] = gl.getUniformLocation(prog, name);
  }
  return { prog, u };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function sdCapsule2D(px, py, cx, cy, hw, hh) {
  const qx = px - cx;
  const qy = py - cy;
  const ax = Math.max(Math.abs(qx) - Math.max(0, hw - hh), 0);
  const ay = qy;
  const d = Math.hypot(ax, ay) - hh;

  const innerW = Math.max(0, hw - hh);
  const clampedX = Math.max(-innerW, Math.min(innerW, qx));
  const dx = qx - clampedX;
  const dy = qy;
  const len = Math.hypot(dx, dy) || 1;
  return {
    d,
    bx: cx + clampedX + (dx / len) * hh,
    by: cy + (dy / len) * hh,
    nx: dx / len,
    ny: dy / len,
  };
}

let activeGLButtons = 0;
const MAX_GL_BUTTONS = 6;

export function mountLiquidCapsuleGL(hostEl, buttonEl, options) {
  if (activeGLButtons >= MAX_GL_BUTTONS) return null;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'absolute',
    left: '50%',
    top: '50%',
    transform: 'translate(-50%, -50%)',
    pointerEvents: 'none',
    display: 'block',
  });

  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  activeGLButtons++;
  hostEl.appendChild(canvas);

  const gProg = linkProgram(gl, FS_GBUFFER, [
    'uRes',
    'uDpr',
    'uBtn',
    'uBtnZ',
    'uBtnZ2',
    'uNS',
    'uPts',
    'uBox',
    'uAnc',
    'uRip',
    'uZTop',
  ]);
  const sProg = linkProgram(gl, FS_SHADE, [
    'uG',
    'uLabel',
    'uRes',
    'uDpr',
    'uTime',
    'uLabelBox',
    'uLabelTx',
    'uZMax',
    'uLift',
    'uBtnP',
    'uGlow',
  ]);

  if (!gProg || !sProg) {
    activeGLButtons = Math.max(0, activeGLButtons - 1);
    canvas.remove();
    return null;
  }

  let destroyed = false;
  let variant = options.variant || 'primary';
  let labelText = (options.label || '').toUpperCase();
  const reducedMotion = !!options.reducedMotion;

  const PAD = 68;
  let cssW = 320;
  let cssH = 160;
  let resW = 640;
  let resH = 320;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let pillHW = 100;
  let pillHH = 26;
  let labelHW = 64;
  let labelHH = 14;

  const vao = gl.createVertexArray();
  const fbo = gl.createFramebuffer();
  let gTex = null;

  // Offscreen 2D label canvas
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 512;
  labelCanvas.height = 128;
  const lCtx = labelCanvas.getContext('2d');
  const labelTex = gl.createTexture();

  const renderLabelTexture = () => {
    if (!lCtx) return;
    const rect = buttonEl.getBoundingClientRect();
    const w = Math.max(120, Math.round(rect.width) || 200);
    const h = Math.max(36, Math.round(rect.height) || 50);

    pillHW = w * 0.5;
    pillHH = h * 0.5;

    cssW = Math.round(w + PAD * 2);
    cssH = Math.round(h + PAD * 2);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    resW = Math.max(64, Math.round(cssW * dpr));
    resH = Math.max(64, Math.round(cssH * dpr));

    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.width = resW;
    canvas.height = resH;

    if (gTex) gl.deleteTexture(gTex);
    gTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, gTex);
    const levels = Math.floor(Math.log2(Math.max(resW, resH))) + 1;
    gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, resW, resH);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      gTex,
      0
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    // Draw high-DPI crisp label
    const lw = 512;
    const lh = 128;
    lCtx.clearRect(0, 0, lw, lh);
    const fontSize = clamp(Math.round(h * 0.31), 11, 15) * 2.1;
    lCtx.font = `700 ${fontSize}px "Plus Jakarta Sans", -apple-system, sans-serif`;
    lCtx.textAlign = 'center';
    lCtx.textBaseline = 'middle';
    lCtx.fillStyle = '#ffffff';
    lCtx.fillText(labelText, lw * 0.5, lh * 0.52);

    const measured = lCtx.measureText(labelText).width / 2.1;
    labelHW = Math.min(pillHW - 12, Math.max(40, measured * 0.5 + 14));
    labelHH = Math.min(pillHH - 6, 16);

    gl.bindTexture(gl.TEXTURE_2D, labelTex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      labelCanvas
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  renderLabelTexture();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (!destroyed) renderLabelTexture();
    });
  }

  const ro =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => renderLabelTexture())
      : null;
  if (ro) ro.observe(buttonEl);

  const ptr = {
    x: -9999,
    y: -9999,
    cx: -9999,
    cy: -9999,
    present: false,
    down: false,
  };

  const springs = {
    lift: 0,
    liftV: 0,
    press: 0,
    pressV: 0,
    pressTarget: 0,
  };

  const strands = [];
  const ripples = [];
  let lastStrandAt = 0;
  let simTime = reducedMotion ? 2.5 : 0;

  const springStep = (valKey, velKey, target, omega, zeta, dt) => {
    springs[velKey] +=
      (omega * omega * (target - springs[valKey]) -
        2 * zeta * omega * springs[velKey]) *
      dt;
    springs[valKey] += springs[velKey] * dt;
  };

  const spawnStrand = (bx, by, nx, ny, cx, cy, kind) => {
    if (strands.length >= MAX_STRANDS) return;
    const pts = new Float32Array(STRAND_PTS * 3);
    const prev = new Float32Array(STRAND_PTS * 3);
    const rad = new Float32Array(STRAND_PTS);
    for (let i = 0; i < STRAND_PTS; i++) {
      pts[i * 3] = bx;
      pts[i * 3 + 1] = by;
      pts[i * 3 + 2] = 6.0;
      prev[i * 3] = bx;
      prev[i * 3 + 1] = by;
      prev[i * 3 + 2] = 6.0;
      rad[i] = kind === 'micro' ? 1.8 : 2.6;
    }
    strands.push({
      kind,
      state: 'grow',
      pos: pts,
      prev,
      rad,
      anchorX: bx,
      anchorY: by,
      nx,
      ny,
      mound: 0,
      life: 0,
      retract: 0,
      phase: Math.random() * Math.PI * 2,
      spread: (Math.random() - 0.5) * 18,
      dead: false,
    });
  };

  const spawnRipple = (x, y, amp) => {
    ripples.push({ x, y, age: 0, amp });
    if (ripples.length > MAX_RIPPLES) ripples.shift();
  };

  const ptsBuf = new Float32Array(MAX_STRANDS * STRAND_PTS * 4);
  const boxBuf = new Float32Array(MAX_STRANDS * 4);
  const ancBuf = new Float32Array(MAX_STRANDS * 4);
  const ripBuf = new Float32Array(MAX_RIPPLES * 4);

  const stepPhysics = (dt) => {
    if (!reducedMotion) simTime += dt;
    const cx = cssW * 0.5;
    const cy = cssH * 0.5;

    const sdf = ptr.present
      ? sdCapsule2D(ptr.x, ptr.y, cx, cy, pillHW, pillHH)
      : { d: 9999, bx: cx, by: cy, nx: 0, ny: 1 };

    const isInside = ptr.present && sdf.d <= 0;
    const targetLift = isInside ? 1 : ptr.present && sdf.d < 110 ? 0.35 : 0;

    springStep('lift', 'liftV', targetLift, 11, 0.92, dt);
    springStep('press', 'pressV', springs.pressTarget, 30, 0.75, dt);

    if (!reducedMotion) {
      const reach = 105;
      if (ptr.present && !isInside && sdf.d < reach) {
        const wanted = Math.max(1, Math.round((1 - sdf.d / reach) * 5));
        const activeCount = strands.filter((s) => s.state !== 'recoil').length;
        if (activeCount < wanted && simTime - lastStrandAt > 0.045) {
          const tx = -sdf.ny;
          const ty = sdf.nx;
          const off = (Math.random() - 0.5) * 26;
          const border = sdCapsule2D(
            sdf.bx + tx * off,
            sdf.by + ty * off,
            cx,
            cy,
            pillHW,
            pillHH
          );
          spawnStrand(border.bx, border.by, border.nx, border.ny, cx, cy, 'reach');
          lastStrandAt = simTime;
        }
      } else {
        for (const s of strands) {
          s.state = 'recoil';
        }
      }
    }

    // Integrate strand nodes
    for (let i = strands.length - 1; i >= 0; i--) {
      const s = strands[i];
      s.life += dt;
      if (s.state === 'recoil') s.retract += dt;

      const tipX = ptr.present ? ptr.x + s.spread * 0.3 : s.anchorX;
      const tipY = ptr.present ? ptr.y + s.spread * 0.3 : s.anchorY;
      const dx = tipX - s.anchorX;
      const dy = tipY - s.anchorY;
      const distToCursor = Math.hypot(dx, dy);

      if (s.state === 'grow' && distToCursor > 118) {
        s.state = 'recoil';
      }

      const stretchProg =
        s.state === 'recoil'
          ? Math.max(0, 1 - s.retract * 6.5)
          : Math.min(1, s.life * 8.5);

      if (s.state === 'recoil' && stretchProg <= 0.02) {
        strands.splice(i, 1);
        continue;
      }

      s.mound += ((s.state === 'recoil' ? 0 : 6.0) - s.mound) * (1 - Math.exp(-dt * 12));

      const px = -s.ny;
      const py = s.nx;
      for (let j = 0; j < STRAND_PTS; j++) {
        const u = j / (STRAND_PTS - 1);
        const w = Math.sin(simTime * 5.2 + s.phase + u * 3.2) * 3.2 * Math.sin(u * Math.PI);
        const curX = s.anchorX + dx * u * stretchProg + px * w * u;
        const curY = s.anchorY + dy * u * stretchProg + py * w * u;
        const curZ = 6.5 + Math.sin(u * Math.PI) * 3.5;

        s.pos[j * 3] = curX;
        s.pos[j * 3 + 1] = curY;
        s.pos[j * 3 + 2] = curZ;

        const baseR = 4.6 * stretchProg;
        const midPinch = 1 - 0.55 * Math.sin(u * Math.PI);
        s.rad[j] = Math.max(0.4, baseR * midPinch + (u > 0.85 ? 1.1 * stretchProg : 0));
      }
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].age += dt;
      if (ripples[i].age > 1.2) ripples.splice(i, 1);
    }
  };

  const renderFrame = () => {
    const cx = cssW * 0.5;
    const cy = cssH * 0.5;
    const topZ = 14 - springs.press * 3.2;
    const sinkZ = 5;
    const domeZ = 1.3;
    const liftZ = springs.lift * 12;

    const count = Math.min(strands.length, MAX_STRANDS);
    let maxZ = topZ + domeZ + liftZ + 6;
    ptsBuf.fill(0);
    boxBuf.fill(0);
    ancBuf.fill(0);
    ripBuf.fill(0);

    for (let sIdx = 0; sIdx < count; sIdx++) {
      const s = strands[sIdx];
      let minX = 1e6;
      let minY = 1e6;
      let maxX = -1e6;
      let maxY = -1e6;
      let maxR = 0;
      for (let j = 0; j < STRAND_PTS; j++) {
        const px = s.pos[j * 3];
        const py = s.pos[j * 3 + 1];
        const pz = s.pos[j * 3 + 2];
        const pr = s.rad[j];
        const off = (sIdx * STRAND_PTS + j) * 4;
        ptsBuf[off] = px;
        ptsBuf[off + 1] = py;
        ptsBuf[off + 2] = pz;
        ptsBuf[off + 3] = pr;
        minX = Math.min(minX, px);
        minY = Math.min(minY, py);
        maxX = Math.max(maxX, px);
        maxY = Math.max(maxY, py);
        maxR = Math.max(maxR, pr);
        maxZ = Math.max(maxZ, pz + pr + 4);
      }
      const pad = maxR + 9;
      boxBuf.set([minX - pad, minY - pad, maxX + pad, maxY + pad], sIdx * 4);
      ancBuf.set([s.anchorX, s.anchorY, s.mound, 16], sIdx * 4);
    }

    ripples.forEach((rp, idx) => {
      ripBuf.set([rp.x, rp.y, rp.age, rp.amp], idx * 4);
    });

    // Pass 1: 3D G-Buffer Raymarch
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, resW, resH);
    gl.useProgram(gProg.prog);
    gl.bindVertexArray(vao);
    gl.uniform2f(gProg.u.uRes, resW, resH);
    gl.uniform1f(gProg.u.uDpr, dpr);
    gl.uniform4f(gProg.u.uBtn, cx, cy, pillHW, pillHH);
    gl.uniform4f(gProg.u.uBtnZ, topZ, sinkZ, domeZ, 0);
    gl.uniform4f(gProg.u.uBtnZ2, liftZ, 3.0, 0, 0);
    gl.uniform1i(gProg.u.uNS, count);
    gl.uniform4fv(gProg.u.uPts, ptsBuf);
    gl.uniform4fv(gProg.u.uBox, boxBuf);
    gl.uniform4fv(gProg.u.uAnc, ancBuf);
    gl.uniform4fv(gProg.u.uRip, ripBuf);
    gl.uniform1f(gProg.u.uZTop, maxZ);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, gTex);
    gl.generateMipmap(gl.TEXTURE_2D);

    // Pass 2: Metallic/Glass Lighting + Outer Crimson/Silver Glow
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, resW, resH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(sProg.prog);
    gl.uniform1i(sProg.u.uG, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, labelTex);
    gl.uniform1i(sProg.u.uLabel, 1);
    gl.uniform2f(sProg.u.uRes, resW, resH);
    gl.uniform1f(sProg.u.uDpr, dpr);
    gl.uniform1f(sProg.u.uTime, simTime);
    gl.uniform4f(sProg.u.uLabelBox, cx, cy, labelHW, labelHH);
    gl.uniform2f(sProg.u.uLabelTx, 2.2 / 512, 2.2 / 128);
    gl.uniform1f(sProg.u.uZMax, maxZ);
    gl.uniform1f(sProg.u.uLift, springs.lift);
    gl.uniform4f(sProg.u.uBtnP, cx, cy, pillHW, pillHH);

    const glow =
      variant === 'primary'
        ? [1.0, 0.08, 0.22, 0.36 * (1 + 0.65 * springs.lift)]
        : [0.85, 0.88, 1.0, 0.14 * (1 + 0.65 * springs.lift)];
    gl.uniform4f(sProg.u.uGlow, glow[0], glow[1], glow[2], glow[3]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const syncLocalPtr = () => {
    const rect = canvas.getBoundingClientRect();
    ptr.x = ptr.cx - rect.left;
    ptr.y = ptr.cy - rect.top;
  };

  const onPointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    ptr.cx = e.clientX;
    ptr.cy = e.clientY;
    ptr.present = true;
  };

  const onPointerLeave = () => {
    ptr.present = false;
    ptr.down = false;
    springs.pressTarget = 0;
  };

  const onPointerDown = (e) => {
    ptr.cx = e.clientX;
    ptr.cy = e.clientY;
    ptr.present = true;
    ptr.down = true;
    syncLocalPtr();
    springs.pressTarget = 1;
    spawnRipple(ptr.x, ptr.y, 1.2);
  };

  const onPointerUp = (e) => {
    if (ptr.down) {
      ptr.down = false;
      springs.pressTarget = 0;
      ptr.cx = e.clientX;
      ptr.cy = e.clientY;
      syncLocalPtr();
      spawnRipple(ptr.x, ptr.y, 1.5);
    }
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  window.addEventListener('blur', onPointerLeave);
  document.documentElement.addEventListener('pointerleave', onPointerLeave);
  buttonEl.addEventListener('pointerdown', onPointerDown, { passive: true });

  let visible = true;
  const io =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          (entries) => {
            visible = entries[0]?.isIntersecting ?? true;
          },
          { rootMargin: '120px' }
        )
      : null;
  if (io) io.observe(buttonEl);

  let rafId = 0;
  let lastNow = performance.now();

  const loop = (now) => {
    if (destroyed) return;
    rafId = window.requestAnimationFrame(loop);
    if (!visible || document.hidden) {
      lastNow = now;
      return;
    }
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    syncLocalPtr();
    stepPhysics(dt);
    renderFrame();
  };

  rafId = window.requestAnimationFrame(loop);

  return {
    setVariant(nextVariant) {
      variant = nextVariant;
    },
    setLabel(nextLabel) {
      const upper = (nextLabel || '').toUpperCase();
      if (upper !== labelText) {
        labelText = upper;
        renderLabelTexture();
      }
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('blur', onPointerLeave);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      buttonEl.removeEventListener('pointerdown', onPointerDown);
      if (gTex) gl.deleteTexture(gTex);
      gl.deleteTexture(labelTex);
      gl.deleteFramebuffer(fbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(gProg.prog);
      gl.deleteProgram(sProg.prog);
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
      canvas.remove();
      activeGLButtons = Math.max(0, activeGLButtons - 1);
    },
  };
}
