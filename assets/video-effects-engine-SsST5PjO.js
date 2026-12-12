import{t as z,r as F}from"./gl-context-BUfdurFg.js";import{a as q}from"./clip-iris-DCfeUVVi.js";import{i as $,R as W}from"./gpu-grade-chain-LqnMdEBV.js";import{M as G}from"./motion-shader-renderer-VxjJpabc.js";import{g as j}from"./index-BzYm6Qkv.js";import{U as X,j as D,k as H,V as K,o as V,i as Y,l as Z,g as Q,h as J,e as tt,d as et,b as ot,m as rt}from"./pro-effects-WOAbCOZL.js";import{P as v}from"./pro-effect-prelude-D3K9Tyw0.js";import{i as at}from"./registry-DOinZVsg.js";import{i as it,d as nt}from"./burn-in-Bx1iLxNq.js";import{g as st}from"./plugin-host-Brw8pvpB.js";const ut=`${v}
uniform float u_kCb;
uniform float u_kCr;
uniform float u_kLuma;
uniform float u_core;
uniform float u_band;
uniform float u_hasKey;
uniform float u_highlight;
uniform float u_shadow;
uniform float u_pedestal;
uniform float u_chokeRadius;
uniform float u_softenRadius;
uniform float u_contrastGain;
uniform float u_midPoint;
uniform float u_uCb;
uniform float u_uCr;
uniform float u_spill;
uniform float u_desaturate;
uniform float u_cosIn;
uniform float u_cosOut;
uniform float u_rangeOn;
uniform float u_lumaRestore;
uniform float u_satGain;
uniform float u_hueCos;
uniform float u_hueSin;
uniform float u_lumGain;
uniform float u_colorActive;
uniform float u_output;

const float KB = 0.564;
const float KR = 0.713;
const float GOLDEN = 2.399963229728653;

float baseMatte(vec3 c) {
  if (u_hasKey < 0.5) return 1.0;
  float y = dot(c, vec3(0.299, 0.587, 0.114));
  float ys = max(y, 0.15);
  float d = length(vec2(((c.b - y) * KB) / ys - u_kCb, ((c.r - y) * KR) / ys - u_kCr));
  float keyed = u_band > 0.0 ? clamp(1.0 - (d - u_core) / u_band, 0.0, 1.0) : (d <= u_core ? 1.0 : 0.0);
  float ratio = y / u_kLuma;
  keyed *= (1.0 - u_highlight * smoothstep(1.15, 1.75, ratio)) * (1.0 - u_shadow * (1.0 - smoothstep(0.1, 0.6, ratio)));
  return clamp((1.0 - keyed - u_pedestal) / (1.0 - u_pedestal), 0.0, 1.0);
}
float matteAt(vec2 p) { return baseMatte(fetchPx(p).rgb); }
float kernelCount(float radius, float mx) { return min(mx, max(6.0, ceil(radius * 2.0) + 4.0)); }
vec2 offs(float i, float n, float radius) {
  float rho = radius * sqrt((i + 0.5) / n);
  float th = i * GOLDEN;
  return floor(vec2(rho * cos(th), rho * sin(th)) + 0.5);
}
// Choke: minimum of the matte over the disc.
float choked(vec2 p) {
  float acc = matteAt(p);
  float r = u_chokeRadius * u_resolution.y / 1080.0;
  if (r <= 0.0) return acc;
  float n = kernelCount(r, 12.0);
  for (int i = 0; i < 12; i++) {
    if (float(i) >= n) break;
    acc = min(acc, matteAt(p + offs(float(i), n, r)));
  }
  return acc;
}
void main() {
  vec2 p = pxPos();
  vec4 s = fetchPx(p);
  if (u_output > 2.5) { fragColor = emit(s.rgb, s.a); return; }
  float a = choked(p);
  float sr = u_softenRadius * u_resolution.y / 1080.0;
  if (sr > 0.0) {
    float n = kernelCount(sr, 16.0);
    float acc = a;
    for (int i = 0; i < 16; i++) {
      if (float(i) >= n) break;
      acc += choked(clamp(p + offs(float(i), n, sr), vec2(0.0), u_resolution - 1.0));
    }
    a = acc / (n + 1.0);
  }
  if (u_contrastGain != 1.0) a = clamp((a - u_midPoint) * u_contrastGain + u_midPoint, 0.0, 1.0);
  if (u_output > 0.5 && u_output < 1.5) { fragColor = vec4(vec3(clamp(a * s.a, 0.0, 1.0)), 1.0); return; }
  vec3 rgb = s.rgb;
  if (u_colorActive > 0.5) {
    float y = dot(rgb, vec3(0.299, 0.587, 0.114));
    float cb = (rgb.b - y) * KB;
    float cr = (rgb.r - y) * KR;
    if (u_rangeOn > 0.5) {
      float mag = length(vec2(cb, cr));
      float proj = cb * u_uCb + cr * u_uCr;
      if (mag > 1e-5 && proj > 0.0) {
        float w = clamp((proj / mag - u_cosOut) / (u_cosIn - u_cosOut + 1e-6), 0.0, 1.0);
        float hw = w * w * (3.0 - 2.0 * w);
        float rem = proj * u_spill * hw;
        cb -= u_uCb * rem;
        cr -= u_uCr * rem;
        float f = 1.0 - u_desaturate * hw * (1.0 - a);
        cb *= f;
        cr *= f;
        y += u_lumaRestore * rem;
      }
    }
    float rotCb = cb * u_hueCos - cr * u_hueSin;
    float rotCr = cb * u_hueSin + cr * u_hueCos;
    cb = rotCb * u_satGain;
    cr = rotCr * u_satGain;
    y *= u_lumGain;
    float nr = y + cr / KR;
    float nb = y + cb / KB;
    float ng = (y - 0.299 * nr - 0.114 * nb) / 0.587;
    rgb = clamp(vec3(nr, ng, nb), 0.0, 1.0);
  }
  float alpha = u_output < 0.5 ? s.a * a : s.a;
  fragColor = emit(rgb, alpha);
}
`,p=`${v}
float hashU(int a, int b, int c) {
  uint h = uint(a) * 374761393u + uint(b) * 668265263u;
  h += uint(c) * 2147483647u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  h ^= (h >> 16u);
  return float(h) / 4294967296.0;
}
float distPct(vec3 a, vec3 k) { return length((a - k) * 255.0) / 441.6729559300637 * 100.0; }
float matchW(float dist, float tol, float soft) {
  if (soft <= 0.0) return dist <= tol ? 1.0 : 0.0;
  return 1.0 - clamp((dist - tol) / soft, 0.0, 1.0);
}
// Golden-angle disc average, n samples (n <= 96).
vec4 discAvg(vec2 p, float r, float n) {
  vec4 acc = vec4(0.0);
  for (int i = 0; i < 96; i++) {
    if (float(i) >= n) break;
    float rho = r * sqrt((float(i) + 0.5) / n);
    float th = float(i) * 2.399963229728653;
    vec4 t = fetchCont(p + rho * vec2(cos(th), sin(th)));
    acc += vec4(t.rgb * t.a, t.a);
  }
  // Alpha-weighted colour so transparent texels (stored as rgb 0) never darken the edge.
  return vec4(acc.a > 0.0 ? acc.rgb / acc.a : vec3(0.0), acc.a / n);
}
// Strided gaussian: at most 13 taps per axis, bilinear between texels.
vec4 gblur(vec2 p, float r) {
  float sigma = max(0.1, r / 2.0);
  float extent = ceil(r);
  float stride = max(1.0, extent / 6.0);
  int taps = int(ceil(extent / stride));
  vec4 acc = vec4(0.0);
  float wsum = 0.0;
  for (int j = -6; j <= 6; j++) {
    if (j < -taps || j > taps) continue;
    float dy = float(j) * stride;
    float wy = exp(-(dy * dy) / (2.0 * sigma * sigma));
    for (int i = -6; i <= 6; i++) {
      if (i < -taps || i > taps) continue;
      float dx = float(i) * stride;
      float w = wy * exp(-(dx * dx) / (2.0 * sigma * sigma));
      acc += fetchCont(p + vec2(dx, dy)) * w;
      wsum += w;
    }
  }
  return acc / wsum;
}
`,ft=`${p}
uniform float u_radius;
uniform float u_count;
void main() {
  vec2 p = pxPos();
  vec4 s = discAvg(p, u_radius, u_count);
  fragColor = emit(s.rgb, s.a);
}
`,lt=`${p}
uniform float u_red;
uniform float u_green;
uniform float u_blue;
uniform float u_alpha;
void main() {
  vec2 p = pxPos();
  vec4 o = fetchPx(p);
  if (u_red >= 0.5) o.r = gblur(p, u_red).r;
  if (u_green >= 0.5) o.g = gblur(p, u_green).g;
  if (u_blue >= 0.5) o.b = gblur(p, u_blue).b;
  if (u_alpha >= 0.5) o.a = gblur(p, u_alpha).a;
  fragColor = emit(o.rgb, o.a);
}
`,ct=`${p}
uniform float u_blur;
uniform float u_count;
uniform float u_nx;
uniform float u_ny;
uniform float u_shiftPct;
uniform float u_bandPct;
uniform float u_fadePct;
void main() {
  vec2 p = pxPos();
  vec2 c = (u_resolution - 1.0) * 0.5;
  float span = abs(u_resolution.x * u_nx) + abs(u_resolution.y * u_ny);
  float d = dot(p - c, vec2(u_nx, u_ny)) - u_shiftPct * span;
  float halfBand = u_bandPct * span * 0.5;
  float fade = max(u_fadePct * span * 0.5, 0.001);
  float r = u_blur * clamp((abs(d) - halfBand) / fade, 0.0, 1.0);
  vec4 s = r < 0.5 ? fetchPx(p) : discAvg(p, r, u_count);
  fragColor = emit(s.rgb, s.a);
}
`,mt=`${p}
uniform float u_dark;
uniform float u_threshold;
uniform float u_softness;
void main() {
  vec4 s = texture(u_input, vUv);
  float l = luma(s.rgb);
  float edge = u_dark > 0.5 ? l - u_threshold : u_threshold - l;
  float cov = u_softness <= 0.0 ? (edge >= 0.0 ? 1.0 : 0.0) : clamp(edge / u_softness, 0.0, 1.0);
  fragColor = emit(s.rgb, s.a * cov);
}
`,ht=`${p}
uniform float u_keyR;
uniform float u_keyG;
uniform float u_keyB;
uniform float u_tolerance;
uniform float u_softness;
uniform float u_invert;
void main() {
  vec4 s = texture(u_input, vUv);
  float cov = 1.0 - matchW(distPct(s.rgb, vec3(u_keyR, u_keyG, u_keyB)), u_tolerance, u_softness);
  if (u_invert > 0.5) cov = 1.0 - cov;
  fragColor = emit(s.rgb, s.a * cov);
}
`,_t=`${p}
uniform float u_opacity;
uniform float u_ignore;
uniform float u_invert;
uniform float u_matte;
void main() {
  vec4 s = texture(u_input, vUv);
  float a = u_ignore > 0.5 ? 1.0 : s.a;
  if (u_invert > 0.5) a = 1.0 - a;
  a *= u_opacity;
  if (u_matte > 0.5) fragColor = vec4(vec3(clamp(a, 0.0, 1.0)), 1.0);
  else fragColor = emit(s.rgb, a);
}
`,pt=`${p}
uniform float u_keyR;
uniform float u_keyG;
uniform float u_keyB;
uniform float u_amount;
uniform float u_tolerance;
uniform float u_softness;
void main() {
  vec4 s = texture(u_input, vUv);
  float w = matchW(distPct(s.rgb, vec3(u_keyR, u_keyG, u_keyB)), u_tolerance, u_softness);
  fragColor = emit(mix(s.rgb, vec3(luma(s.rgb)), u_amount * (1.0 - w)), s.a);
}
`,dt=`${p}
uniform float u_fromR;
uniform float u_fromG;
uniform float u_fromB;
uniform float u_dR;
uniform float u_dG;
uniform float u_dB;
uniform float u_tolerance;
uniform float u_softness;
void main() {
  vec4 s = texture(u_input, vUv);
  float w = matchW(distPct(s.rgb, vec3(u_fromR, u_fromG, u_fromB)), u_tolerance, u_softness);
  fragColor = emit(s.rgb + vec3(u_dR, u_dG, u_dB) * w, s.a);
}
`,vt=`${p}
uniform float u_threshold;
void main() {
  vec4 s = texture(u_input, vUv);
  vec3 m = vec3(greaterThan(s.rgb, vec3(u_threshold)));
  fragColor = emit(mix(s.rgb, 1.0 - s.rgb, m), s.a);
}
`,gt=`${p}
uniform float u_inBlack;
uniform float u_inWhite;
uniform float u_invGamma;
uniform float u_outBlack;
uniform float u_outWhite;
void main() {
  vec4 s = texture(u_input, vUv);
  vec3 v = clamp((s.rgb * 255.0 - u_inBlack) / max(u_inWhite - u_inBlack, 1.0), 0.0, 1.0);
  v = pow(v, vec3(u_invGamma));
  fragColor = emit((u_outBlack + (u_outWhite - u_outBlack) * v) / 255.0, s.a);
}
`,xt=`${p}
uniform float u_mono;
uniform float u_rr;
uniform float u_rg;
uniform float u_rb;
uniform float u_gr;
uniform float u_gg;
uniform float u_gb;
uniform float u_br;
uniform float u_bg;
uniform float u_bb;
void main() {
  vec4 s = texture(u_input, vUv);
  vec3 o = clamp(vec3(
    dot(vec3(u_rr, u_rg, u_rb), s.rgb),
    dot(vec3(u_gr, u_gg, u_gb), s.rgb),
    dot(vec3(u_br, u_bg, u_bb), s.rgb)), 0.0, 1.0);
  if (u_mono > 0.5) o = vec3(luma(o));
  fragColor = emit(o, s.a);
}
`,bt=`${p}
uniform float u_blackR;
uniform float u_blackG;
uniform float u_blackB;
uniform float u_whiteR;
uniform float u_whiteG;
uniform float u_whiteB;
uniform float u_amount;
void main() {
  vec4 s = texture(u_input, vUv);
  vec3 mapped = mix(vec3(u_blackR, u_blackG, u_blackB), vec3(u_whiteR, u_whiteG, u_whiteB), luma(s.rgb));
  fragColor = emit(mix(s.rgb, mapped, u_amount), s.a);
}
`,yt=`${p}
uniform float u_e;
uniform float u_radiusPct;
uniform float u_cx;
uniform float u_cy;
void main() {
  vec2 p = pxPos();
  vec2 c = vec2(u_cx, u_cy) * (u_resolution - 1.0);
  float R = u_radiusPct * min(u_resolution.x, u_resolution.y) * 0.5;
  vec2 d = p - c;
  float r = length(d);
  vec2 q = p;
  if (r < R && r > 0.0) q = c + d * (R * pow(r / R, u_e) / r);
  vec4 s = fetchCont(q);
  fragColor = emit(s.rgb, s.a);
}
`,Ct=`${p}
uniform float u_angle;
uniform float u_radiusPct;
uniform float u_cx;
uniform float u_cy;
void main() {
  vec2 p = pxPos();
  vec2 c = vec2(u_cx, u_cy) * (u_resolution - 1.0);
  float R = u_radiusPct * min(u_resolution.x, u_resolution.y) * 0.5;
  vec2 d = p - c;
  float r = length(d);
  vec2 q = p;
  if (r < R) {
    float t = 1.0 - r / R;
    float th = u_angle * t * t;
    float cs = cos(th);
    float sn = sin(th);
    q = c + vec2(d.x * cs + d.y * sn, -d.x * sn + d.y * cs);
  }
  vec4 s = fetchCont(q);
  fragColor = emit(s.rgb, s.a);
}
`,Rt=`${p}
uniform float u_dx;
uniform float u_dy;
uniform float u_amp;
uniform float u_k;
uniform float u_phase;
void main() {
  vec2 p = pxPos();
  float disp = u_amp * sin(dot(p, vec2(u_dx, u_dy)) * u_k + u_phase);
  vec4 s = fetchCont(p + vec2(-u_dy, u_dx) * disp);
  fragColor = emit(s.rgb, s.a);
}
`,Et=`${p}
uniform float u_amount;
uniform float u_size;
uniform float u_octaves;
uniform float u_evo;
uniform float u_seed;
float vnoise(vec2 q, int seed, int salt) {
  vec2 i = floor(q);
  vec2 f = q - i;
  vec2 u = f * f * (3.0 - 2.0 * f);
  int xi = int(i.x);
  int yi = int(i.y);
  float a = hashU(seed + xi, yi, salt);
  float b = hashU(seed + xi + 1, yi, salt);
  float c = hashU(seed + xi, yi + 1, salt);
  float d = hashU(seed + xi + 1, yi + 1, salt);
  return a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y;
}
float fbm(vec2 q, int seed, int salt, int oct) {
  float sum = 0.0;
  float norm = 0.0;
  float amp = 0.5;
  float freq = 1.0;
  for (int o = 0; o < 4; o++) {
    if (o >= oct) break;
    sum += amp * vnoise(q * freq, seed, salt + o * 2);
    norm += amp;
    amp *= 0.5;
    freq *= 2.0;
  }
  return sum / norm;
}
void main() {
  vec2 p = pxPos();
  vec2 g = p / u_size + u_evo;
  int seed = int(u_seed);
  int oct = int(u_octaves);
  vec2 q = p + vec2(fbm(g, seed, 0, oct) - 0.5, fbm(g, seed, 1000, oct) - 0.5) * 2.0 * u_amount;
  vec4 s = fetchCont(q);
  fragColor = emit(s.rgb, s.a);
}
`,Tt=`${p}
uniform float u_sxPct;
uniform float u_syPct;
uniform float u_mode;
void main() {
  vec2 p = pxPos();
  vec2 q = p - floor(vec2(u_sxPct, u_syPct) * u_resolution + 0.5);
  if (u_mode < 0.5) {
    q = mod(q, u_resolution);
  } else if (u_mode > 1.5) {
    if (q.x < 0.0 || q.x >= u_resolution.x || q.y < 0.0 || q.y >= u_resolution.y) {
      fragColor = vec4(0.0);
      return;
    }
  }
  vec4 s = fetchPx(q);
  fragColor = emit(s.rgb, s.a);
}
`,Pt=`${p}
uniform float u_valid;
uniform float u_h0;
uniform float u_h1;
uniform float u_h2;
uniform float u_h3;
uniform float u_h4;
uniform float u_h5;
uniform float u_h6;
uniform float u_h7;
uniform float u_h8;
void main() {
  vec2 X = (pxPos() + 0.5) / u_resolution;
  float w = u_h6 * X.x + u_h7 * X.y + u_h8;
  if (u_valid < 0.5 || abs(w) <= 1e-9) { fragColor = vec4(0.0); return; }
  float u = (u_h0 * X.x + u_h1 * X.y + u_h2) / w;
  float v = (u_h3 * X.x + u_h4 * X.y + u_h5) / w;
  if (u < 0.0 || u > 1.0 || v < 0.0 || v > 1.0) { fragColor = vec4(0.0); return; }
  vec4 s = fetchCont(vec2(u, v) * u_resolution - 0.5);
  fragColor = emit(s.rgb, s.a);
}
`,At=`${p}
uniform float u_toPolar;
uniform float u_amount;
void main() {
  vec2 p = pxPos();
  vec2 c = (u_resolution - 1.0) * 0.5;
  float rmax = max(1e-6, length(c));
  vec2 m;
  if (u_toPolar > 0.5) {
    vec2 d = p - c;
    float ang = (d.x == 0.0 && d.y == 0.0) ? 0.0 : atan(d.y, d.x);
    m = vec2((ang / 6.283185307179586 + 0.5) * (u_resolution.x - 1.0), length(d) / rmax * (u_resolution.y - 1.0));
  } else {
    float th = (p.x / max(1.0, u_resolution.x - 1.0) - 0.5) * 6.283185307179586;
    float rho = p.y / max(1.0, u_resolution.y - 1.0) * rmax;
    m = c + rho * vec2(cos(th), sin(th));
  }
  vec4 s = fetchCont(mix(p, m, u_amount));
  fragColor = emit(s.rgb, s.a);
}
`,St=`${p}
uniform float u_count;
void main() {
  vec2 p = pxPos();
  vec4 s = fetchPx(mod(p * u_count, u_resolution));
  fragColor = emit(s.rgb, s.a);
}
`,wt=`${p}
uniform float u_dx;
uniform float u_dy;
uniform float u_k;
void main() {
  vec2 p = pxPos();
  vec2 d = vec2(u_dx, u_dy);
  vec4 s = fetchPx(p);
  vec3 a = fetchPx(floor(p + d + 0.5)).rgb;
  vec3 b = fetchPx(floor(p - d + 0.5)).rgb;
  fragColor = emit(s.rgb + (a - b) * u_k, s.a);
}
`,Mt=`${p}
uniform float u_amt;
uniform float u_size;
uniform float u_mono;
uniform float u_frame;
uniform float u_seed;
void main() {
  vec2 p = pxPos();
  int sz = int(u_size);
  int bx = int(p.x) / sz;
  int by = int(p.y) / sz;
  int seed = int(u_seed);
  int frame = int(u_frame);
  vec4 s = fetchPx(p);
  vec3 nz = vec3(0.0);
  for (int ch = 0; ch < 3; ch++) {
    int salt = u_mono > 0.5 ? 0 : ch * 7919;
    nz[ch] = (hashU(seed + salt + bx, frame, by) * 2.0 - 1.0) * u_amt;
  }
  fragColor = emit(s.rgb + nz, s.a);
}
`,kt=`${p}
uniform float u_thickness;
uniform float u_dx;
uniform float u_dy;
uniform float u_intensity;
float alphaAt(vec2 q) {
  if (q.x < 0.0 || q.x >= u_resolution.x || q.y < 0.0 || q.y >= u_resolution.y) return 0.0;
  return fetchPx(q).a;
}
void main() {
  vec2 p = pxPos();
  vec2 d = vec2(u_dx, u_dy);
  float g = 0.0;
  for (int k = 1; k <= 4; k++) {
    float off = u_thickness * float(k) / 4.0;
    g += alphaAt(floor(p - d * off + 0.5)) - alphaAt(floor(p + d * off + 0.5));
  }
  vec4 s = fetchPx(p);
  g = g / 4.0 * s.a;
  vec3 target = g > 0.0 ? 1.0 - s.rgb : s.rgb;
  fragColor = emit(s.rgb + g * u_intensity * target, s.a);
}
`,Ut=`${p}
uniform float u_c1R;
uniform float u_c1G;
uniform float u_c1B;
uniform float u_c2R;
uniform float u_c2G;
uniform float u_c2B;
uniform float u_c3R;
uniform float u_c3G;
uniform float u_c3B;
uniform float u_c4R;
uniform float u_c4G;
uniform float u_c4B;
uniform float u_opacity;
uniform float u_blend;
void main() {
  vec2 p = pxPos();
  vec2 uv = (p + 0.5) / u_resolution;
  vec3 top = mix(vec3(u_c1R, u_c1G, u_c1B), vec3(u_c2R, u_c2G, u_c2B), uv.x);
  vec3 bot = mix(vec3(u_c3R, u_c3G, u_c3B), vec3(u_c4R, u_c4G, u_c4B), uv.x);
  vec3 g = mix(top, bot, uv.y);
  vec4 s = fetchPx(p);
  vec3 mixed = g;
  if (u_blend > 2.5) mixed = min(s.rgb + g, 1.0);
  else if (u_blend > 1.5) mixed = 1.0 - (1.0 - s.rgb) * (1.0 - g);
  else if (u_blend > 0.5) mixed = s.rgb * g;
  fragColor = emit(mix(s.rgb, mixed, u_opacity), s.a);
}
`,Gt=`${p}
uniform float u_cx;
uniform float u_cy;
uniform float u_light;
uniform float u_sizePct;
vec3 ghost(vec2 p, vec2 f, vec2 a, float t, float r, float i, vec3 c, float s) {
  float gd = length(p - (f + a * t));
  float rr = r * s;
  return i * exp(-(gd / rr) * (gd / rr)) * c;
}
void main() {
  vec2 p = pxPos();
  float s = u_sizePct * 0.06 * min(u_resolution.x, u_resolution.y);
  vec2 f = vec2(u_cx, u_cy) * u_resolution;
  float d = length(p - f);
  float core = exp(-(d / s) * (d / s));
  float halo = 0.35 * exp(-(d / (4.0 * s)) * (d / (4.0 * s)));
  float rg = (d - 5.0 * s) / (0.6 * s);
  float ring = 0.25 * exp(-rg * rg);
  vec3 col = core * vec3(1.0, 0.93, 0.8) + halo * vec3(1.0, 0.75, 0.45) + ring * vec3(0.6, 0.8, 1.0);
  vec2 a = u_resolution * 0.5 - f;
  col += ghost(p, f, a, 0.55, 0.9, 0.3, vec3(0.4, 1.0, 0.6), s);
  col += ghost(p, f, a, 1.0, 0.5, 0.22, vec3(1.0, 0.6, 0.5), s);
  col += ghost(p, f, a, 1.45, 1.3, 0.16, vec3(0.5, 0.6, 1.0), s);
  vec4 src = fetchPx(p);
  fragColor = emit(src.rgb + col * u_light, src.a);
}
`,Lt=`${p}
uniform float u_flashR;
uniform float u_flashG;
uniform float u_flashB;
uniform float u_opacity;
uniform float u_on;
uniform float u_add;
void main() {
  vec4 s = texture(u_input, vUv);
  vec3 rgb = s.rgb;
  if (u_on > 0.5) {
    vec3 col = vec3(u_flashR, u_flashG, u_flashB);
    rgb = u_add > 0.5 ? s.rgb + col * u_opacity : mix(s.rgb, col, u_opacity);
  }
  fragColor = emit(rgb, s.a);
}
`,Bt=`${p}
uniform float u_size;
uniform float u_border;
uniform float u_lineR;
uniform float u_lineG;
uniform float u_lineB;
uniform float u_opacity;
void main() {
  vec2 p = pxPos();
  vec4 s = fetchPx(p);
  vec3 rgb = s.rgb;
  if (mod(p.x, u_size) < u_border || mod(p.y, u_size) < u_border) {
    rgb = mix(s.rgb, vec3(u_lineR, u_lineG, u_lineB), u_opacity);
  }
  fragColor = emit(rgb, s.a);
}
`,Ft={"camera-blur":ft,"channel-blur":lt,"tilt-shift":ct,"luma-key":mt,"color-key":ht,"ultra-key":ut,"alpha-adjust":_t,"leave-color":pt,"change-to-color":dt,solarize:vt,levels:gt,"channel-mixer":xt,"tint-map":bt,spherize:yt,twirl:Ct,ripple:Rt,"turbulent-displace":Et,offset:Tt,"corner-pin":Pt,"polar-coordinates":At,replicate:St,"color-emboss":wt,noise:Mt,"bevel-alpha":kt,"four-color-gradient":Ut,"lens-flare":Gt,"strobe-light":Lt,grid:Bt},It=()=>Array.from({length:9},(h,t)=>`h${t}`),Ot=(...h)=>h,Dt={"camera-blur":["radius","count"],"channel-blur":["red","green","blue","alpha"],"tilt-shift":["blur","count","nx","ny","shiftPct","bandPct","fadePct"],"luma-key":["dark","threshold","softness"],"color-key":["keyR","keyG","keyB","tolerance","softness","invert"],"ultra-key":X,"alpha-adjust":["opacity","ignore","invert","matte"],"leave-color":["keyR","keyG","keyB","amount","tolerance","softness"],"change-to-color":["fromR","fromG","fromB","dR","dG","dB","tolerance","softness"],solarize:["threshold"],levels:["inBlack","inWhite","invGamma","outBlack","outWhite"],"channel-mixer":["mono","rr","rg","rb","gr","gg","gb","br","bg","bb"],"tint-map":["blackR","blackG","blackB","whiteR","whiteG","whiteB","amount"],spherize:["e","radiusPct","cx","cy"],twirl:["angle","radiusPct","cx","cy"],ripple:["dx","dy","amp","k","phase"],"turbulent-displace":["amount","size","octaves","evo","seed"],offset:["sxPct","syPct","mode"],"corner-pin":["valid",...It()],"polar-coordinates":["toPolar","amount"],replicate:["count"],"color-emboss":["dx","dy","k"],noise:["amt","size","mono","frame","seed"],"bevel-alpha":["thickness","dx","dy","intensity"],"four-color-gradient":[...Ot("c1R","c1G","c1B","c2R","c2G","c2B","c3R","c3G","c3B","c4R","c4G","c4B"),"opacity","blend"],"lens-flare":["cx","cy","light","sizePct"],"strobe-light":["flashR","flashG","flashB","opacity","on","add"],grid:["size","border","lineR","lineG","lineB","opacity"]},Nt=`${v}
uniform float u_lift;
uniform float u_sharpen;
uniform float u_vibrance;
uniform float u_shR;
uniform float u_shG;
uniform float u_shB;
uniform float u_hiR;
uniform float u_hiG;
uniform float u_hiB;
uniform float u_pivot;
float sstep(float e0, float e1, float x) {
  float t = clamp((x - e0) / (e1 - e0), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}
float hueDeg(vec3 c) {
  float mx = max(c.r, max(c.g, c.b));
  float mn = min(c.r, min(c.g, c.b));
  float d = mx - mn;
  if (d <= 0.0) return 0.0;
  float h;
  if (mx == c.r) {
    h = (c.g - c.b) / d;
    if (h < 0.0) h += 6.0;
  } else if (mx == c.g) h = (c.b - c.r) / d + 2.0;
  else h = (c.r - c.g) / d + 4.0;
  return h * 60.0;
}
float skinWeight(float h) {
  float dh = abs(mod(mod(h - 25.0 + 180.0, 360.0) + 360.0, 360.0) - 180.0);
  return 1.0 - sstep(20.0, 50.0, dh);
}
void main() {
  vec2 p = pxPos();
  vec4 s = fetchPx(p);
  vec3 c = s.rgb;
  if (u_sharpen > 0.0) {
    float blur = 0.0;
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        float w = (i == 0 ? 2.0 : 1.0) * (j == 0 ? 2.0 : 1.0);
        blur += luma(fetchPx(p + vec2(float(i), float(j))).rgb) * w;
      }
    }
    blur /= 16.0;
    c = clamp(c + u_sharpen * (luma(c) - blur), 0.0, 1.0);
  }
  if (u_lift > 0.0) c = u_lift + c * (1.0 - u_lift);
  if (u_vibrance != 0.0) {
    float mx = max(c.r, max(c.g, c.b));
    float mn = min(c.r, min(c.g, c.b));
    float sat = mx > 0.0 ? (mx - mn) / mx : 0.0;
    float protect = 1.0 - 0.8 * skinWeight(hueDeg(c));
    float k = 1.0 + (u_vibrance > 0.0 ? u_vibrance * (1.0 - sat) : u_vibrance * sat) * protect;
    float y = luma(c);
    c = y + (c - y) * k;
  }
  vec3 sh = vec3(u_shR, u_shG, u_shB);
  vec3 hi = vec3(u_hiR, u_hiG, u_hiB);
  if (sh != vec3(0.0) || hi != vec3(0.0)) {
    float y = clamp(luma(c), 0.0, 1.0);
    float ws = 1.0 - sstep(0.0, u_pivot, y);
    float wh = sstep(u_pivot, 1.0, y);
    c += sh * ws + hi * wh;
  }
  fragColor = emit(c, s.a);
}
`,zt=`${v}
uniform float u_k1;
uniform float u_k2;
uniform float u_p1;
uniform float u_p2;
uniform float u_invScale;
uniform float u_redScale;
uniform float u_blueScale;
uniform float u_vig;
void main() {
  vec2 hf = u_resolution * 0.5;
  float norm = length(u_resolution) * 0.5;
  vec2 q = ((pxPos() + 0.5 - hf) / norm) * u_invScale;
  float r2 = dot(q, q);
  float radial = 1.0 + u_k1 * r2 + u_k2 * r2 * r2;
  vec2 d = vec2(
    q.x * radial + 2.0 * u_p1 * q.x * q.y + u_p2 * (r2 + 2.0 * q.x * q.x),
    q.y * radial + u_p1 * (r2 + 2.0 * q.y * q.y) + 2.0 * u_p2 * q.x * q.y
  );
  vec4 g = fetchCont(hf + d * norm - 0.5);
  float rr = fetchCont(hf + d * (norm * u_redScale) - 0.5).r;
  float bb = fetchCont(hf + d * (norm * u_blueScale) - 0.5).b;
  float gain = 1.0 + u_vig * dot(d, d);
  fragColor = emit(vec3(rr, g.g, bb) * gain, g.a);
}
`,qt={"lumetri-creative":Nt,"lens-correction":zt},$t={"lumetri-creative":["lift","sharpen","vibrance","shR","shG","shB","hiR","hiG","hiB","pivot"],"lens-correction":["k1","k2","p1","p2","invScale","redScale","blueScale","vig"]},Wt=`${v}
uniform float u_amount;
uniform float u_step;
uniform float u_sky;
float sstep(float e0, float e1, float x) {
  float t = clamp((x - e0) / (e1 - e0), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}
void main() {
  vec2 p = pxPos();
  vec4 s = fetchPx(p);
  if (u_amount == 0.0) { fragColor = emit(s.rgb, s.a); return; }
  // Atmospheric light: colour of the sample of an 8x8 grid with the brightest darkest channel.
  float best = -1.0;
  vec3 light = vec3(1.0);
  for (int j = 0; j < 8; j++) {
    for (int i = 0; i < 8; i++) {
      vec2 q = min(floor((vec2(float(i), float(j)) + 0.5) / 8.0 * u_resolution), u_resolution - 1.0);
      vec3 c = fetchPx(q).rgb;
      float m = min(c.r, min(c.g, c.b));
      if (m > best) { best = m; light = c; }
    }
  }
  light = max(light, vec3(0.55));
  if (u_amount < 0.0) {
    float h = -u_amount * 0.6;
    fragColor = emit(s.rgb * (1.0 - h) + light * h, s.a);
    return;
  }
  float omega = 0.95 * u_amount;
  float mn = 1.0;
  float sum = 0.0;
  for (int j = -2; j <= 2; j++) {
    for (int i = -2; i <= 2; i++) {
      vec2 off = floor(vec2(float(i), float(j)) * u_step + 0.5);
      vec3 c = fetchPx(p + off).rgb / light;
      float v = min(c.r, min(c.g, c.b));
      mn = min(mn, v);
      sum += v;
    }
  }
  float d = clamp(mn + (sum / 25.0 - mn) * 0.35, 0.0, 1.0);
  float t = max(1.0 - omega * d, 0.25);
  t = t + (1.0 - t) * (u_sky * sstep(0.8, 0.98, d));
  fragColor = emit((s.rgb - light) / t + light, s.a);
}
`,jt=`${v}
uniform float u_gr;
uniform float u_gg;
uniform float u_gb;
void main() {
  vec4 c = texture(u_input, vUv);
  fragColor = emit(c.rgb * vec3(u_gr, u_gg, u_gb), c.a);
}
`,Xt=`${v}
uniform float u_thr;
uniform float u_radius;
uniform float u_iters;
uniform float u_amp;
float hashU(int a, int b, int c) {
  uint h = uint(a) * 374761393u + uint(b) * 668265263u;
  h += uint(c) * 2147483647u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  h ^= (h >> 16u);
  return float(h) / 4294967296.0;
}
void main() {
  vec2 p = pxPos();
  vec4 s = fetchPx(p);
  vec3 c = s.rgb;
  int px = int(p.x);
  int py = int(p.y);
  if (u_thr > 0.0) {
    for (int it = 1; it <= 4; it++) {
      if (float(it) > u_iters) break;
      float theta = hashU(px, py, 2 * it) * 6.283185307179586;
      float rho = max(1.0, u_radius * (float(it) / u_iters) * (0.5 + 0.5 * hashU(px, py, 2 * it + 1)));
      vec2 d = vec2(cos(theta), sin(theta)) * rho;
      vec2 e = vec2(-d.y, d.x);
      vec3 t0 = fetchPx(floor(p + d + 0.5)).rgb;
      vec3 t1 = fetchPx(floor(p - d + 0.5)).rgb;
      vec3 t2 = fetchPx(floor(p + e + 0.5)).rgb;
      vec3 t3 = fetchPx(floor(p - e + 0.5)).rgb;
      vec3 m = max(max(abs(t0 - c), abs(t1 - c)), max(abs(t2 - c), abs(t3 - c)));
      if (max(m.r, max(m.g, m.b)) < u_thr) c = (t0 + t1 + t2 + t3) * 0.25;
    }
  }
  if (u_amp > 0.0) c += (hashU(px, py, 977) * 2.0 - 1.0) * u_amp;
  fragColor = emit(c, s.a);
}
`,Ht={dehaze:Wt,deflicker:jt,deband:Xt},Kt={dehaze:["amount","step","sky"],deflicker:["gr","gg","gb"],deband:["thr","radius","iters","amp"]},Vt=`${v}
uniform float u_size;
void main() {
  vec2 p = pxPos();
  float blk = max(floor(u_size), 1.0);
  vec2 origin = floor(p / blk) * blk;
  vec2 ext = min(vec2(blk), u_resolution - origin);
  vec2 taps = min(vec2(8.0), ext);
  vec4 sum = vec4(0.0);
  for (int j = 0; j < 8; j++) {
    if (float(j) >= taps.y) break;
    for (int i = 0; i < 8; i++) {
      if (float(i) >= taps.x) break;
      vec2 q = origin + floor((vec2(float(i), float(j)) + 0.5) * ext / taps);
      sum += fetchPx(q);
    }
  }
  vec4 avg = sum / (taps.x * taps.y);
  fragColor = emit(avg.rgb, avg.a);
}
`,Yt=`${v}
uniform float u_steps;
void main() {
  vec4 c = texture(u_input, vUv);
  fragColor = emit(floor(c.rgb * u_steps + 0.5) / u_steps, c.a);
}
`,Zt=`${v}
uniform float u_horizontal;
uniform float u_vertical;
uniform float u_center;
void main() {
  vec2 p = pxPos();
  vec2 c = floor(u_resolution * u_center + 0.5);
  if (u_horizontal > 0.5 && p.x >= c.x) p.x = clamp(2.0 * c.x - 1.0 - p.x, 0.0, u_resolution.x - 1.0);
  if (u_vertical > 0.5 && p.y >= c.y) p.y = clamp(2.0 * c.y - 1.0 - p.y, 0.0, u_resolution.y - 1.0);
  vec4 s = fetchPx(p);
  fragColor = emit(s.rgb, s.a);
}
`,Qt=`${v}
uniform float u_k;
uniform float u_s;
void main() {
  vec2 p = pxPos();
  vec2 c = (u_resolution - 1.0) * 0.5;
  vec2 h = max(c, vec2(1.0));
  vec2 uv = ((p - c) / h) * u_s;
  uv *= 1.0 + u_k * dot(uv, uv);
  vec4 s = fetchCont(uv * h + c);
  fragColor = emit(s.rgb, s.a);
}
`,Jt=`${v}
uniform float u_dx;
uniform float u_dy;
uniform float u_half;
uniform float u_samples;
void main() {
  vec2 p = pxPos();
  vec4 sum = vec4(0.0);
  int count = int(u_samples);
  for (int i = 0; i < 64; i++) {
    if (i >= count) break;
    float t = (float(i) / (u_samples - 1.0) - 0.5) * 2.0 * u_half;
    sum += fetchPx(floor(p + vec2(u_dx, u_dy) * t + 0.5));
  }
  vec4 avg = sum / u_samples;
  fragColor = emit(avg.rgb, avg.a);
}
`,te=`${v}
uniform float u_mix;
uniform float u_invert;
float lumAt(vec2 q) { return luma(fetchPx(q).rgb); }
void main() {
  vec2 p = pxPos();
  float tl = lumAt(p + vec2(-1.0, -1.0));
  float tc = lumAt(p + vec2(0.0, -1.0));
  float tr = lumAt(p + vec2(1.0, -1.0));
  float ml = lumAt(p + vec2(-1.0, 0.0));
  float mr = lumAt(p + vec2(1.0, 0.0));
  float bl = lumAt(p + vec2(-1.0, 1.0));
  float bc = lumAt(p + vec2(0.0, 1.0));
  float br = lumAt(p + vec2(1.0, 1.0));
  float gx = -tl - 2.0 * ml - bl + tr + 2.0 * mr + br;
  float gy = -tl - 2.0 * tc - tr + bl + 2.0 * bc + br;
  float mag = clamp(sqrt(gx * gx + gy * gy), 0.0, 1.0);
  float edge = u_invert > 0.5 ? mag : 1.0 - mag;
  vec4 s = fetchPx(p);
  fragColor = emit(mix(s.rgb, vec3(edge), u_mix), s.a);
}
`,ee=`${v}
uniform float u_mix;
uniform float u_dx;
uniform float u_dy;
uniform float u_strength;
float lumAt(vec2 q) { return luma(fetchPx(q).rgb); }
void main() {
  vec2 p = pxPos();
  vec2 d = vec2(u_dx, u_dy);
  float a = lumAt(floor(p + d + 0.5));
  float b = lumAt(floor(p - d + 0.5));
  float v = clamp(128.0 / 255.0 + (a - b) * u_strength, 0.0, 1.0);
  vec4 s = fetchPx(p);
  fragColor = emit(mix(s.rgb, vec3(v), u_mix), s.a);
}
`,oe=`${v}
uniform float u_gain;
uniform float u_offset;
uniform float u_invGamma;
vec3 toLinear(vec3 c) {
  return mix(pow((c + 0.055) / 1.055, vec3(2.4)), c / 12.92, lessThanEqual(c, vec3(0.04045)));
}
float fromLinear(float c) {
  float v = max(c, 0.0);
  return v <= 0.0031308 ? v * 12.92 : 1.055 * pow(v, 1.0 / 2.4) - 0.055;
}
float gammaOf(float v) { return v <= 0.0 ? 0.0 : pow(v, u_invGamma); }
void main() {
  vec4 s = texture(u_input, vUv);
  vec3 lin = toLinear(s.rgb) * u_gain + u_offset;
  vec3 g = vec3(gammaOf(clamp(lin.r, 0.0, 1.0)), gammaOf(clamp(lin.g, 0.0, 1.0)), gammaOf(clamp(lin.b, 0.0, 1.0)));
  fragColor = emit(vec3(fromLinear(g.r), fromLinear(g.g), fromLinear(g.b)), s.a);
}
`,re=`${v}
uniform float u_level;
uniform float u_mix;
void main() {
  vec4 s = texture(u_input, vUv);
  float v = luma(s.rgb) * 255.0 >= u_level - 0.0001 ? 1.0 : 0.0;
  fragColor = emit(mix(s.rgb, vec3(v), u_mix), s.a);
}
`,ae=`${v}
uniform float u_cell;
uniform float u_cs;
uniform float u_sn;
uniform float u_mix;
uniform float u_invert;
void main() {
  vec2 p = pxPos();
  vec2 g = vec2(p.x * u_cs + p.y * u_sn, -p.x * u_sn + p.y * u_cs);
  vec2 cc = (floor(g / u_cell) + 0.5) * u_cell;
  vec2 sp = floor(vec2(cc.x * u_cs - cc.y * u_sn, cc.x * u_sn + cc.y * u_cs) + 0.5);
  vec4 samp = fetchPx(sp);
  float l = luma(samp.rgb);
  float coverage = u_invert > 0.5 ? 1.0 - l : l;
  float radius = (u_cell * 0.5) * 1.2 * sqrt(coverage);
  float inside = clamp(radius - length(g - cc) + 0.5, 0.0, 1.0);
  float bg = u_invert > 0.5 ? 1.0 : 0.0;
  vec3 ht = vec3(bg) * (1.0 - inside) + samp.rgb * inside;
  vec4 cur = fetchPx(p);
  fragColor = emit(cur.rgb * (1.0 - u_mix) + ht * u_mix, cur.a);
}
`,ie=`${v}
uniform float u_scan;
uniform float u_split;
uniform float u_jit;
uniform float u_noise;
uniform float u_frame;
uniform float u_seed;
uniform float u_band;

float hash01(int a, int b, int c) {
  uint h = uint(a) * 374761393u + uint(b) * 668265263u;
  h += uint(c) * 2147483647u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  h ^= (h >> 16u);
  return float(h) / 4294967296.0;
}

void main() {
  vec2 p = pxPos();
  int x = int(p.x);
  int y = int(p.y);
  int seed = int(u_seed);
  int frame = int(u_frame);
  int band = y / int(u_band);
  float shift = 0.0;
  if (u_jit > 0.0) {
    float gate = hash01(seed, frame, band * 2 + 1);
    if (gate > 0.7) shift = rnd((hash01(seed, frame, band * 2) * 2.0 - 1.0) * u_jit);
  }
  float scanFactor = (u_scan > 0.0 && (y - (y / 2) * 2) == 1) ? 1.0 - u_scan * 0.6 : 1.0;
  float baseX = p.x - shift;
  float r = fetchPx(vec2(baseX + u_split, p.y)).r;
  float g = fetchPx(vec2(baseX, p.y)).g;
  float b = fetchPx(vec2(baseX - u_split, p.y)).b;
  float a = fetchPx(p).a;
  vec3 rgb = vec3(r, g, b);
  if (u_noise > 0.0) {
    float nz = (hash01(seed + x, frame, y) * 2.0 - 1.0) * u_noise * 60.0 / 255.0;
    rgb += nz;
  }
  fragColor = emit(rgb * scanFactor, a);
}
`,ne=`${v}
uniform float u_amount;
uniform float u_radius;
uniform float u_threshold;
void main() {
  vec2 p = pxPos();
  float sigma = max(0.1, u_radius / 2.0);
  float extent = ceil(u_radius);
  float stride = max(1.0, extent / 6.0);
  int n = int(ceil(extent / stride));
  vec3 acc = vec3(0.0);
  float wsum = 0.0;
  for (int j = -6; j <= 6; j++) {
    if (j < -n || j > n) continue;
    float dy = float(j) * stride;
    float wy = exp(-(dy * dy) / (2.0 * sigma * sigma));
    for (int i = -6; i <= 6; i++) {
      if (i < -n || i > n) continue;
      float dx = float(i) * stride;
      float w = wy * exp(-(dx * dx) / (2.0 * sigma * sigma));
      acc += fetchCont(p + vec2(dx, dy)).rgb * w;
      wsum += w;
    }
  }
  vec3 blurred = acc / wsum;
  vec4 s = fetchPx(p);
  vec3 diff = s.rgb - blurred;
  vec3 apply = step(vec3(u_threshold), abs(diff));
  fragColor = emit(s.rgb + diff * u_amount * apply, s.a);
}
`,se=`${v}
uniform float u_rx;
uniform float u_ry;
// Separable gaussian evaluated in one pass: a per-axis tap count of at most
// 12 each side, strided (bilinear) when the radius is larger.
void main() {
  vec2 p = pxPos();
  float sx = max(0.1, u_rx / 2.0);
  float sy = max(0.1, u_ry / 2.0);
  float ex = u_rx > 0.0 ? ceil(u_rx) : 0.0;
  float ey = u_ry > 0.0 ? ceil(u_ry) : 0.0;
  float stx = max(1.0, ex / 12.0);
  float sty = max(1.0, ey / 12.0);
  int nx = int(ceil(ex / stx));
  int ny = int(ceil(ey / sty));
  vec4 acc = vec4(0.0);
  float wsum = 0.0;
  for (int j = -12; j <= 12; j++) {
    if (j < -ny || j > ny) continue;
    float dy = float(j) * sty;
    float wy = u_ry > 0.0 ? exp(-(dy * dy) / (2.0 * sy * sy)) : 1.0;
    for (int i = -12; i <= 12; i++) {
      if (i < -nx || i > nx) continue;
      float dx = float(i) * stx;
      float w = wy * (u_rx > 0.0 ? exp(-(dx * dx) / (2.0 * sx * sx)) : 1.0);
      acc += fetchCont(p + vec2(dx, dy)) * w;
      wsum += w;
    }
  }
  vec4 avg = acc / wsum;
  fragColor = emit(avg.rgb, avg.a);
}
`,ue=`${v}
uniform float u_l;
uniform float u_t;
uniform float u_r;
uniform float u_b;
uniform float u_feather;
float edge(float d) {
  return u_feather <= 0.0 ? (d >= 0.0 ? 1.0 : 0.0) : clamp(0.5 + d / u_feather, 0.0, 1.0);
}
void main() {
  vec2 p = pxPos() + 0.5;
  vec2 lt = vec2(u_l, u_t) * u_resolution;
  vec2 rb = vec2(u_r, u_b) * u_resolution;
  float cov = 1.0;
  if (lt.x > 0.0) cov *= edge(p.x - lt.x);
  if (lt.y > 0.0) cov *= edge(p.y - lt.y);
  if (rb.x > 0.0) cov *= edge(u_resolution.x - rb.x - p.x);
  if (rb.y > 0.0) cov *= edge(u_resolution.y - rb.y - p.y);
  vec4 s = texture(u_input, vUv);
  fragColor = emit(s.rgb, rnd(s.a * 255.0 * cov) / 255.0);
}
`,fe=`${v}
uniform float u_vibrance;
uniform float u_sat;
void main() {
  vec4 s = texture(u_input, vUv);
  float mx = max(s.r, max(s.g, s.b));
  float mn = min(s.r, min(s.g, s.b));
  float sat = mx > 0.0 ? (mx - mn) / mx : 0.0;
  float factor = max(0.0, (1.0 + u_vibrance * (1.0 - sat)) * u_sat);
  float y = luma(s.rgb);
  fragColor = emit(y + (s.rgb - y) * factor, s.a);
}
`,le=`${v}
uniform float u_a;
uniform float u_b;
uniform float u_c;
uniform float u_d;
uniform float u_valid;
void main() {
  vec2 p = pxPos();
  vec2 c = (u_resolution - 1.0) * 0.5;
  vec2 d = p - c;
  vec2 src = vec2(u_a * d.x + u_b * d.y, u_c * d.x + u_d * d.y) + c;
  if (u_valid < 0.5 || src.x < -0.5 || src.x > u_resolution.x - 0.5 || src.y < -0.5 || src.y > u_resolution.y - 0.5) {
    fragColor = vec4(0.0);
    return;
  }
  vec4 s = fetchCont(src);
  fragColor = emit(s.rgb, s.a);
}
`,ce=`${v}
uniform float u_hMin;
uniform float u_hMax;
uniform float u_hSoft;
uniform float u_sMin;
uniform float u_sMax;
uniform float u_sSoft;
uniform float u_lMin;
uniform float u_lMax;
uniform float u_lSoft;
uniform float u_radius;
uniform float u_denoise;
uniform float u_invert;
uniform float u_mShape;
uniform float u_mCx;
uniform float u_mCy;
uniform float u_mHx;
uniform float u_mHy;
uniform float u_mFeather;
uniform float u_mInvert;
uniform float u_tempR;
uniform float u_tempG;
uniform float u_tempB;
uniform float u_wheelR;
uniform float u_wheelG;
uniform float u_wheelB;
uniform float u_contrast;
uniform float u_saturation;
uniform float u_sharpen;
uniform float u_view;
vec3 rgb2hsl(vec3 c) {
  float mx = max(c.r, max(c.g, c.b));
  float mn = min(c.r, min(c.g, c.b));
  float l = (mx + mn) * 0.5;
  float d = mx - mn;
  float s = 0.0;
  float h = 0.0;
  if (d > 0.0) {
    s = l > 0.5 ? d / (2.0 - mx - mn) : d / (mx + mn);
    if (mx == c.r) h = mod((c.g - c.b) / d, 6.0);
    else if (mx == c.g) h = (c.b - c.r) / d + 2.0;
    else h = (c.r - c.g) / d + 4.0;
    h *= 60.0;
  }
  return vec3(h, s, l);
}
float circDist(float a, float b) {
  float d = abs(a - b);
  return min(d, 360.0 - d);
}
float linW(float v, float lo, float hi, float soft) {
  if (v >= lo && v <= hi) return 1.0;
  if (soft <= 0.0) return 0.0;
  float d = v < lo ? lo - v : v - hi;
  return clamp(1.0 - d / soft, 0.0, 1.0);
}
float hueW(float h) {
  if (u_hMax - u_hMin >= 359.999) return 1.0;
  bool inside = u_hMin <= u_hMax ? (h >= u_hMin && h <= u_hMax) : (h >= u_hMin || h <= u_hMax);
  if (inside) return 1.0;
  if (u_hSoft <= 0.0) return 0.0;
  float d = min(circDist(h, u_hMin), circDist(h, u_hMax));
  return clamp(1.0 - d / u_hSoft, 0.0, 1.0);
}
float rawAt(vec2 p) {
  vec3 hsl = rgb2hsl(fetchPx(p).rgb);
  return hueW(hsl.x) * linW(hsl.y, u_sMin, u_sMax, u_sSoft) * linW(hsl.z, u_lMin, u_lMax, u_lSoft);
}
float latOff(float k) {
  float m = floor(abs(k) * u_radius / 2.0 + 0.5);
  return k < 0.0 ? -m : m;
}
float maskCover(vec2 p) {
  vec2 c = vec2(u_mCx, u_mCy) * u_resolution;
  vec2 h = vec2(u_mHx, u_mHy) * u_resolution;
  float cover = 0.0;
  if (h.x > 0.0 && h.y > 0.0) {
    float inside;
    if (u_mShape > 1.5) {
      inside = min(h.x - abs(p.x - c.x), h.y - abs(p.y - c.y));
    } else {
      float q = length((p - c) / h);
      inside = (1.0 - q) * min(h.x, h.y);
    }
    cover = u_mFeather <= 0.0 ? (inside >= 0.0 ? 1.0 : 0.0) : clamp(0.5 + inside / u_mFeather, 0.0, 1.0);
  }
  return u_mInvert > 0.5 ? 1.0 - cover : cover;
}
float matteAt(vec2 p) {
  float m;
  if (u_radius > 0.0) {
    float sum = 0.0;
    for (int j = -2; j <= 2; j++) {
      for (int i = -2; i <= 2; i++) {
        sum += rawAt(p + vec2(latOff(float(i)), latOff(float(j))));
      }
    }
    m = sum / 25.0;
    if (u_denoise > 0.0) {
      float lo = 0.45 * u_denoise;
      m = smoothstep(lo, 1.0 - lo, m);
    }
  } else {
    m = rawAt(p);
  }
  if (u_invert > 0.5) m = 1.0 - m;
  if (u_mShape > 0.5) m *= maskCover(p + 0.5);
  return m;
}
void main() {
  vec2 p = pxPos();
  vec4 s = fetchPx(p);
  if (u_view > 3.5) {
    fragColor = emit(s.rgb, s.a);
    return;
  }
  float m = matteAt(p);
  if (u_view > 0.5) {
    vec3 o;
    if (u_view < 1.5) o = s.rgb * 0.5 * (1.0 - m * 0.7) + vec3(1.0, 0.2, 0.4) * m * 0.7;
    else if (u_view < 2.5) o = vec3(m);
    else o = vec3(m >= 0.5 ? 1.0 : 0.0);
    fragColor = emit(o, s.a);
    return;
  }
  vec3 c = s.rgb + vec3(u_tempR + u_wheelR, u_tempG + u_wheelG, u_tempB + u_wheelB);
  c = (c - 0.5) * u_contrast + 0.5;
  float y = luma(c);
  c = y + (c - y) * u_saturation;
  if (u_sharpen > 0.0) {
    vec3 acc = vec3(0.0);
    for (int dy = -1; dy <= 1; dy++) {
      for (int dx = -1; dx <= 1; dx++) {
        acc += fetchPx(p + vec2(float(dx), float(dy))).rgb;
      }
    }
    c += u_sharpen * (s.rgb - acc / 9.0);
  }
  c = clamp(c, 0.0, 1.0);
  fragColor = emit(mix(s.rgb, c, m), s.a);
}
`,I=`${v}
void main() {
  vec4 c = texture(u_input, vUv);
  fragColor = emit(c.rgb, c.a);
}
`,O={mosaic:Vt,posterize:Yt,mirror:Zt,"lens-distortion":Qt,"directional-blur":Jt,"find-edges":te,emboss:ee,exposure:oe,threshold:re,halftone:ae,"vhs-glitch":ie,"unsharp-mask":ne,"gaussian-blur":se,crop:ue,vibrance:fe,skew:le,"hsl-secondary":ce,echo:I,"posterize-time":I,...Ft,...Ht,...qt},me={mosaic:["size"],posterize:["steps"],mirror:["horizontal","vertical","center"],"lens-distortion":["k","s"],"directional-blur":["dx","dy","half","samples"],"find-edges":["mix","invert"],emboss:["mix","dx","dy","strength"],exposure:["gain","offset","invGamma"],threshold:["level","mix"],halftone:["cell","cs","sn","mix","invert"],"vhs-glitch":["scan","split","jit","noise","frame","seed","band"],"unsharp-mask":["amount","radius","threshold"],"gaussian-blur":["rx","ry"],crop:["l","t","r","b","feather"],vibrance:["vibrance","sat"],skew:["a","b","c","d","valid"],"hsl-secondary":["hMin","hMax","hSoft","sMin","sMax","sSoft","lMin","lMax","lSoft","radius","denoise","invert","mShape","mCx","mCy","mHx","mHy","mFeather","mInvert","tempR","tempG","tempB","wheelR","wheelG","wheelB","contrast","saturation","sharpen","view"],echo:[],"posterize-time":[],...Dt,...Kt,...$t};function N(h,t,e){const r=e.map(o=>({name:o,label:o,type:"number",default:0,min:-1e6,max:1e6,step:.01}));return{id:`pro-effect-${h}`,name:h,category:"effect",glsl:t,params:r,origin:"builtin"}}const B=Object.fromEntries(Object.keys(O).map(h=>[h,N(h,O[h],me[h])])),he=B;function _e(h){for(const t of Object.keys(h.glsl))B[t]=N(t,h.glsl[t],h.uniforms[t]??[])}V(_e);function qe(h){const t=B[h];if(!t)throw D(h)&&!H()?new K(h):new Error(`No shader for pro effect "${h}"`);return t}function pe(h){const t=h.time;return typeof t=="number"&&Number.isFinite(t)?t:0}function de(h){if(typeof h=="number"&&Number.isFinite(h)||typeof h=="string")return h}function f(h,t){return typeof h=="number"&&Number.isFinite(h)?h:t}const ve=`#version 300 es
precision highp float;

in vec2 a_position;
in vec2 a_texCoord;

out vec2 v_texCoord;

void main() {
 gl_Position = vec4(a_position, 0.0, 1.0);
 v_texCoord = a_texCoord;
}
`,ge=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;

void main() {
 fragColor = texture(u_texture, v_texCoord);
}
`,xe=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform float u_brightness;

void main() {
 vec4 color = texture(u_texture, v_texCoord);
 vec3 rgb = color.rgb + u_brightness;
 fragColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`,be=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform float u_contrast;

void main() {
 vec4 color = texture(u_texture, v_texCoord);
 vec3 rgb = (color.rgb - 0.5) * u_contrast + 0.5;
 fragColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`,ye=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform float u_saturation;

void main() {
 vec4 color = texture(u_texture, v_texCoord);
 float luminance = dot(color.rgb, vec3(0.299, 0.587, 0.114));
 vec3 rgb = mix(vec3(luminance), color.rgb, u_saturation);
 fragColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`,Ce=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform float u_hueRotation;

vec3 rgb2hsv(vec3 c) {
 vec4 K = vec4(0.0, -1.0/3.0, 2.0/3.0, -1.0);
 vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
 vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
 float d = q.x - min(q.w, q.y);
 float e = 1.0e-10;
 return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
}

vec3 hsv2rgb(vec3 c) {
 vec4 K = vec4(1.0, 2.0/3.0, 1.0/3.0, 3.0);
 vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
 return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

void main() {
 vec4 color = texture(u_texture, v_texCoord);
 vec3 hsv = rgb2hsv(color.rgb);
 hsv.x = fract(hsv.x + u_hueRotation / 360.0);
 vec3 rgb = hsv2rgb(hsv);
 fragColor = vec4(rgb, color.a);
}
`,Re=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform vec2 u_resolution;
uniform float u_radius;

void main() {
 vec2 texelSize = 1.0 / u_resolution;
 vec4 color = vec4(0.0);
 float total = 0.0;
 
 int r = int(min(u_radius, 10.0));
 for (int x = -r; x <= r; x++) {
 for (int y = -r; y <= r; y++) {
 vec2 offset = vec2(float(x), float(y)) * texelSize;
 color += texture(u_texture, v_texCoord + offset);
 total += 1.0;
 }
 }
 
 fragColor = color / total;
}
`,Ee=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform vec2 u_resolution;
uniform float u_amount;

void main() {
 vec2 texelSize = 1.0 / u_resolution;
 
 vec4 center = texture(u_texture, v_texCoord);
 vec4 top = texture(u_texture, v_texCoord + vec2(0.0, -texelSize.y));
 vec4 bottom = texture(u_texture, v_texCoord + vec2(0.0, texelSize.y));
 vec4 left = texture(u_texture, v_texCoord + vec2(-texelSize.x, 0.0));
 vec4 right = texture(u_texture, v_texCoord + vec2(texelSize.x, 0.0));
 
 vec4 sharpened = center * (1.0 + 4.0 * u_amount) - (top + bottom + left + right) * u_amount;
 fragColor = vec4(clamp(sharpened.rgb, 0.0, 1.0), center.a);
}
`,Te=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform float u_amount;
uniform float u_midpoint;
uniform float u_feather;
uniform float u_roundness;
uniform float u_aspect;

void main() {
 vec4 color = texture(u_texture, v_texCoord);
 vec2 center = vec2(0.5, 0.5);
 float dist = distance(v_texCoord, center);
 // roundness 0.5 keeps the frame-following oval; 0 squares it off, 1 is a circle.
 vec2 d = (v_texCoord - center) * 2.0;
 float k = 0.70710678;
 if (u_roundness < 0.5) {
  float box = max(abs(d.x), abs(d.y)) * k;
  dist = mix(box, dist, u_roundness / 0.5);
 } else if (u_roundness > 0.5) {
  vec2 c = d * vec2(min(1.0, u_aspect), min(1.0, 1.0 / u_aspect));
  dist = mix(dist, length(c) * 0.5, (u_roundness - 0.5) / 0.5);
 }
 float vignette = smoothstep(u_midpoint - u_feather, u_midpoint + u_feather, dist);
 vec3 rgb = color.rgb * (1.0 - vignette * u_amount);
 fragColor = vec4(rgb, color.a);
}
`,Pe=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform float u_amount;
uniform float u_size;
uniform float u_time;

float random(vec2 st) {
 return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

void main() {
 vec4 color = texture(u_texture, v_texCoord);
 vec2 st = v_texCoord * u_size + u_time;
 float noise = random(st) * 2.0 - 1.0;
 vec3 rgb = color.rgb + noise * u_amount;
 fragColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`,Ae=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform vec3 u_keyColor;
uniform float u_tolerance;
uniform float u_softness;

void main() {
 vec4 color = texture(u_texture, v_texCoord);
 float diff = distance(color.rgb, u_keyColor);
 float alpha = smoothstep(u_tolerance - u_softness, u_tolerance + u_softness, diff);
 fragColor = vec4(color.rgb, color.a * alpha);
}
`,Se=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform float u_temperature; // -1 (cool/blue) to 1 (warm/orange)

void main() {
 vec4 color = texture(u_texture, v_texCoord);
 
 // Temperature adjustment using color balance

 vec3 rgb = color.rgb;
 
 if (u_temperature > 0.0) {
 rgb.r = rgb.r + u_temperature * 0.2;
 rgb.g = rgb.g + u_temperature * 0.1;
 rgb.b = rgb.b - u_temperature * 0.2;
 } else {
 rgb.r = rgb.r + u_temperature * 0.2;
 rgb.g = rgb.g + u_temperature * 0.05;
 rgb.b = rgb.b - u_temperature * 0.2;
 }
 
 fragColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`,we=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform float u_tint; // -1 (green) to 1 (magenta)

void main() {
 vec4 color = texture(u_texture, v_texCoord);
 
 // Tint adjustment

 vec3 rgb = color.rgb;
 
 rgb.r = rgb.r + u_tint * 0.1;
 rgb.g = rgb.g - u_tint * 0.2;
 rgb.b = rgb.b + u_tint * 0.1;
 
 fragColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`,Me=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform float u_shadows; // -1 to 1
uniform float u_midtones; // -1 to 1
uniform float u_highlights; // -1 to 1

void main() {
 vec4 color = texture(u_texture, v_texCoord);
 float luma = dot(color.rgb, vec3(0.299, 0.587, 0.114));
 float shadowWeight = 1.0 - smoothstep(0.0, 0.33, luma);
 float highlightWeight = smoothstep(0.66, 1.0, luma);
 float midtoneWeight = 1.0 - shadowWeight - highlightWeight;
 midtoneWeight = max(0.0, midtoneWeight);
 vec3 rgb = color.rgb;
 rgb += u_shadows * shadowWeight * 0.3;
 rgb += u_midtones * midtoneWeight * 0.3;
 rgb += u_highlights * highlightWeight * 0.3;
 
 fragColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`,ke={passthrough:ge,brightness:xe,contrast:be,saturation:ye,hue:Ce,blur:Re,sharpen:Ee,vignette:Te,grain:Pe,chromaKey:Ae,temperature:Se,tint:we,tonal:Me};class x{canvas=null;gl=null;shaders=new Map;quadBuffer=null;texCoordBuffer=null;framebuffers=[];renderTextures=[];currentRenderTarget=0;width;height;useGPU;preferWebGPU;initialized=!1;initializing=!1;initPromise=null;renderer=null;rendererFactory=null;useNewRenderer=!1;_fxCanvas=null;_fxCtx=null;_fxScratchCanvas=null;_fxScratchCtx=null;_shaderAlphaCanvas=null;_shaderAlphaCtx=null;_shaderRenderer=null;_proGpuFailed=new Set;static _proGpuSupported=null;constructor(t){this.width=t.width,this.height=t.height,this.useGPU=t.useGPU??!0,this.preferWebGPU=t.preferWebGPU??!0,this._applyEffectsWithNewRenderer,this._applyEffectsGPU}async initialize(){if(this.initialized)return!0;if(this.initializing&&this.initPromise)return this.initPromise;this.initializing=!0,this.initPromise=this.doInitialize();try{const t=await this.initPromise;return this.initialized=t,t}finally{this.initializing=!1}}async doInitialize(){if(this.useGPU){if(this.preferWebGPU&&$())try{return await this.initializeNewRenderer(),!0}catch(t){console.warn("[VideoEffectsEngine] WebGPU initialization failed, falling back to WebGL2:",t)}if(x.isWebGL2Supported())return this.initializeWebGL(),!0}return!0}async initializeNewRenderer(){try{this.rendererFactory=W.getInstance(),this.canvas=new OffscreenCanvas(this.width,this.height);const t={canvas:this.canvas,width:this.width,height:this.height,preferredRenderer:this.preferWebGPU?"webgpu":"canvas2d"};this.renderer=await this.rendererFactory.createRenderer(t),this.useNewRenderer=!0}catch(t){console.warn("[VideoEffectsEngine] Failed to initialize new renderer, falling back to WebGL2:",t),this.useNewRenderer=!1,this.initializeWebGL()}}initializeWebGL(){this.canvas=new OffscreenCanvas(this.width,this.height);const t=this.canvas.getContext("webgl2",{preserveDrawingBuffer:!0,premultipliedAlpha:!0,alpha:!0,antialias:!1});if(!t){console.warn("WebGL2 not available, falling back to CPU processing"),this.useGPU=!1;return}this.gl=z(t),this.quadBuffer=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.quadBuffer),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW),this.texCoordBuffer=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,this.texCoordBuffer),t.bufferData(t.ARRAY_BUFFER,new Float32Array([0,1,1,1,0,0,1,0]),t.STATIC_DRAW);for(let e=0;e<2;e++){const r=t.createFramebuffer(),o=this.createRenderTexture();this.framebuffers.push(r),this.renderTextures.push(o)}t.enable(t.BLEND),t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA)}createRenderTexture(){const t=this.gl,e=t.createTexture();return t.bindTexture(t.TEXTURE_2D,e),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,this.width,this.height,0,t.RGBA,t.UNSIGNED_BYTE,null),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),e}getShader(t){const e=this.shaders.get(t);if(e)return e;const r=ke[t];if(!(!r||!this.gl))return this.compileShader(t,ve,r),this.shaders.get(t)}compileShader(t,e,r){const o=this.gl,a=o.createShader(o.VERTEX_SHADER);if(o.shaderSource(a,e),o.compileShader(a),!o.getShaderParameter(a,o.COMPILE_STATUS))throw new Error(`Vertex shader error: ${o.getShaderInfoLog(a)}`);const n=o.createShader(o.FRAGMENT_SHADER);if(o.shaderSource(n,r),o.compileShader(n),!o.getShaderParameter(n,o.COMPILE_STATUS))throw new Error(`Fragment shader error: ${o.getShaderInfoLog(n)}`);const i=o.createProgram();if(o.attachShader(i,a),o.attachShader(i,n),o.linkProgram(i),!o.getProgramParameter(i,o.LINK_STATUS))throw new Error(`Program link error: ${o.getProgramInfoLog(i)}`);const s=new Map,u=o.getProgramParameter(i,o.ACTIVE_UNIFORMS);for(let l=0;l<u;l++){const m=o.getActiveUniform(i,l);if(m){const _=o.getUniformLocation(i,m.name);_&&s.set(m.name,_)}}const c=new Map,d=o.getProgramParameter(i,o.ACTIVE_ATTRIBUTES);for(let l=0;l<d;l++){const m=o.getActiveAttrib(i,l);m&&c.set(m.name,o.getAttribLocation(i,m.name))}this.shaders.set(t,{program:i,uniforms:s,attributes:c}),o.deleteShader(a),o.deleteShader(n)}async applyEffects(t,e){const r=performance.now(),o=e.filter(n=>n.enabled);return o.length===0?{image:await createImageBitmap(t),processingTime:performance.now()-r,gpuAccelerated:!1}:{image:await this.applyEffectsCPU(t,o),processingTime:performance.now()-r,gpuAccelerated:!1}}async _applyEffectsWithNewRenderer(t,e){if(!this.renderer)throw new Error("Renderer not initialized");try{const r=this.renderer.createTextureFromImage(t),o=this.renderer.applyEffects(r,e);this.renderer.beginFrame(),this.renderer.renderLayer({texture:o,transform:{position:{x:0,y:0},scale:{x:1,y:1},rotation:0,opacity:1,anchor:{x:.5,y:.5}},effects:[],opacity:1,borderRadius:0});const a=await this.renderer.endFrame();return this.renderer.releaseTexture(r),!a||a.width===0||a.height===0?(console.warn("[VideoEffectsEngine] Renderer returned invalid result, using CPU fallback"),this.applyEffectsCPU(t,e)):a}catch(r){return console.warn("[VideoEffectsEngine] applyEffectsWithNewRenderer failed:",r),this.applyEffectsCPU(t,e)}}async _applyEffectsGPU(t,e){const r=this.gl;if(r.isContextLost())return console.warn("[VideoEffectsEngine] WebGL context lost, falling back to CPU"),this.applyEffectsCPU(t,e);try{if(this.canvas.width!==t.width||this.canvas.height!==t.height){this.canvas.width=t.width,this.canvas.height=t.height,this.width=t.width,this.height=t.height;for(let i=0;i<2;i++)r.bindTexture(r.TEXTURE_2D,this.renderTextures[i]),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,this.width,this.height,0,r.RGBA,r.UNSIGNED_BYTE,null)}const o=this.uploadTexture(t);for(let i=0;i<2;i++)r.bindFramebuffer(r.FRAMEBUFFER,this.framebuffers[i]),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,this.renderTextures[i],0),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT);let a=o;this.currentRenderTarget=0;for(const i of e){const s=i.type;this.getShader(s)&&(this.renderWithShader(s,a,i.params),a=this.renderTextures[this.currentRenderTarget],this.currentRenderTarget=1-this.currentRenderTarget)}r.bindFramebuffer(r.FRAMEBUFFER,null),r.viewport(0,0,this.width,this.height),this.renderPassthrough(a),r.deleteTexture(o);const n=r.getError();return n!==r.NO_ERROR?(console.warn("[VideoEffectsEngine] WebGL error:",n),createImageBitmap(t)):createImageBitmap(this.canvas)}catch(o){return console.error("[VideoEffectsEngine] GPU processing failed:",o),this.applyEffectsCPU(t,e)}}uploadTexture(t){const e=this.gl,r=e.createTexture();return e.bindTexture(e.TEXTURE_2D,r),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),r}renderWithShader(t,e,r){const o=this.gl,a=this.getShader(t);if(!a)return;o.bindFramebuffer(o.FRAMEBUFFER,this.framebuffers[this.currentRenderTarget]),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,this.renderTextures[this.currentRenderTarget],0),o.viewport(0,0,this.width,this.height),o.useProgram(a.program),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,e);const n=a.uniforms.get("u_texture");n&&o.uniform1i(n,0),this.setFilterUniforms(t,a,r),this.setupVertexAttributes(a),o.drawArrays(o.TRIANGLE_STRIP,0,4)}renderPassthrough(t){const e=this.gl,r=this.getShader("passthrough");e.useProgram(r.program),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,t);const o=r.uniforms.get("u_texture");o&&e.uniform1i(o,0),this.setupVertexAttributes(r),e.drawArrays(e.TRIANGLE_STRIP,0,4)}setupVertexAttributes(t){const e=this.gl,r=t.attributes.get("a_position");r!==void 0&&(e.bindBuffer(e.ARRAY_BUFFER,this.quadBuffer),e.enableVertexAttribArray(r),e.vertexAttribPointer(r,2,e.FLOAT,!1,0,0));const o=t.attributes.get("a_texCoord");o!==void 0&&(e.bindBuffer(e.ARRAY_BUFFER,this.texCoordBuffer),e.enableVertexAttribArray(o),e.vertexAttribPointer(o,2,e.FLOAT,!1,0,0))}setFilterUniforms(t,e,r){const o=this.gl;switch(t){case"brightness":{const a=e.uniforms.get("u_brightness");a&&o.uniform1f(a,f(r.value,0));break}case"contrast":{const a=e.uniforms.get("u_contrast");a&&o.uniform1f(a,f(r.value,1));break}case"saturation":{const a=e.uniforms.get("u_saturation");a&&o.uniform1f(a,f(r.value,1));break}case"hue":{const a=e.uniforms.get("u_hueRotation");a&&o.uniform1f(a,f(r.rotation,0));break}case"blur":{const a=e.uniforms.get("u_radius"),n=e.uniforms.get("u_resolution");a&&o.uniform1f(a,Math.min(f(r.radius,0),10)),n&&o.uniform2f(n,this.width,this.height);break}case"sharpen":{const a=e.uniforms.get("u_amount"),n=e.uniforms.get("u_resolution");a&&o.uniform1f(a,f(r.amount,0)),n&&o.uniform2f(n,this.width,this.height);break}case"vignette":{const a=e.uniforms.get("u_amount"),n=e.uniforms.get("u_midpoint"),i=e.uniforms.get("u_feather"),s=e.uniforms.get("u_roundness"),u=e.uniforms.get("u_aspect");s&&o.uniform1f(s,Math.min(1,Math.max(0,f(r.roundness,.5)))),u&&o.uniform1f(u,this.width/Math.max(1,this.height)),a&&o.uniform1f(a,f(r.amount,0)),n&&o.uniform1f(n,f(r.midpoint,.5)),i&&o.uniform1f(i,f(r.feather,.3));break}case"grain":{const a=e.uniforms.get("u_amount"),n=e.uniforms.get("u_size"),i=e.uniforms.get("u_time");a&&o.uniform1f(a,f(r.amount,0)),n&&o.uniform1f(n,f(r.size,1)),i&&o.uniform1f(i,performance.now()/1e3);break}case"chromaKey":{const a=e.uniforms.get("u_keyColor"),n=e.uniforms.get("u_tolerance"),i=e.uniforms.get("u_softness"),s=r.keyColor;a&&o.uniform3f(a,s?.r??0,s?.g??1,s?.b??0),n&&o.uniform1f(n,f(r.tolerance,.3)),i&&o.uniform1f(i,f(r.edgeSoftness,.1));break}case"temperature":{const a=e.uniforms.get("u_temperature");a&&o.uniform1f(a,f(r.value,0));break}case"tint":{const a=e.uniforms.get("u_tint");a&&o.uniform1f(a,f(r.value,0));break}case"tonal":{const a=e.uniforms.get("u_shadows"),n=e.uniforms.get("u_midtones"),i=e.uniforms.get("u_highlights");a&&o.uniform1f(a,f(r.shadows,0)),n&&o.uniform1f(n,f(r.midtones,0)),i&&o.uniform1f(i,f(r.highlights,0));break}}}getFxContext(t,e){if(!this._fxCanvas||!this._fxCtx||x.needsResize(this._fxCanvas,t,e)){const r=this._fxCanvas??new OffscreenCanvas(t,e);r.width=t,r.height=e;const o=r.getContext("2d",{willReadFrequently:!0});if(!o)throw new Error("Failed to acquire 2D context for CPU effects");this._fxCanvas=r,this._fxCtx=o}return this._fxCtx}getFxScratchContext(t,e){if(!this._fxScratchCanvas||!this._fxScratchCtx||x.needsResize(this._fxScratchCanvas,t,e)){const r=this._fxScratchCanvas??new OffscreenCanvas(t,e);r.width=t,r.height=e;const o=r.getContext("2d",{willReadFrequently:!0});if(!o)throw new Error("Failed to acquire scratch context for ordered effects");this._fxScratchCanvas=r,this._fxScratchCtx=o}return this._fxScratchCtx}static needsResize(t,e,r){return t.width!==e||t.height!==r}categorizeEffects(t){const e=[],r=[];for(const o of t){const a=this.buildCSSFilter(o);a?e.push(a):r.push(o)}return{cssFilters:e,pixelEffects:r}}hasPixelLevelEffects(t){for(const e of t)if(!this.buildCSSFilter(e))return!0;return!1}getCssFilterString(t){const e=t.filter(a=>a.enabled),{cssFilters:r,pixelEffects:o}=this.categorizeEffects(e);return o.length>0||r.length===0?null:r.join(" ")}static isShaderEffect(t){return t.type==="shader"}resolveShaderEffect(t){if(!x.isShaderEffect(t))return null;const e=t.params,r=e.shaderId;if(typeof r!="string"||r.length===0)return null;const o=j(r);if(!o||o.category!=="effect")return null;const a={};for(const n of o.params){const i=de(e[n.name]);a[n.name]=i===void 0?n.default:i}return{def:o,params:a,time:pe(e)}}applyShaderEffect(t,e,r,o,a){if(!G.isSupported())return;if(this._shaderRenderer||(this._shaderRenderer=new G),!this._shaderAlphaCanvas||!this._shaderAlphaCtx||x.needsResize(this._shaderAlphaCanvas,o,a)){const s=this._shaderAlphaCanvas??new OffscreenCanvas(o,a);s.width=o,s.height=a;const u=s.getContext("2d");if(!u)return;this._shaderAlphaCanvas=s,this._shaderAlphaCtx=u}const n=this._shaderAlphaCtx;n.save(),n.setTransform(1,0,0,1,0,0),n.globalCompositeOperation="copy",n.filter="none",n.drawImage(e,0,0,o,a),n.restore();const i=this._shaderRenderer.render(r.def,{width:o,height:a,time:r.time,params:r.params,inputCanvas:e});i&&(t.save(),t.filter="none",t.setTransform(1,0,0,1,0,0),t.clearRect(0,0,o,a),t.drawImage(i,0,0,o,a),t.globalCompositeOperation="destination-in",t.drawImage(this._shaderAlphaCanvas,0,0,o,a),t.restore())}async renderEffectsOntoFxCanvas(t,e){const r=t.width,o=t.height,a=this.getFxContext(r,o);a.filter="none",a.clearRect(0,0,r,o),a.drawImage(t,0,0);let n=[];const i=()=>{n.length!==0&&(this.applyCssFilterBatch(a,n,r,o),n=[])};for(const s of e){if(s.type==="chromaKey"&&s.params.output==="source")continue;if(at(s.type)){i(),await st().applyToContext(a,s,r,o);continue}const u=this.buildCSSFilter(s);if(u){n.push(u);continue}if(i(),x.isShaderEffect(s)){const c=this.resolveShaderEffect(s);c&&this.applyShaderEffect(a,a.canvas,c,r,o)}else await this.applyEffectPixelLevel(a,s,r,o)}return i(),a.canvas}applyCssFilterBatch(t,e,r,o){const a=this.getFxScratchContext(r,o);a.save(),a.setTransform(1,0,0,1,0,0),a.globalCompositeOperation="copy",a.filter=e.join(" "),a.drawImage(t.canvas,0,0,r,o),a.restore(),t.save(),t.setTransform(1,0,0,1,0,0),t.globalCompositeOperation="copy",t.filter="none",t.drawImage(a.canvas,0,0,r,o),t.restore()}async applyEffectsCPU(t,e){const r=await this.renderEffectsOntoFxCanvas(t,e);return createImageBitmap(r)}async applyEffectsToCanvas(t,e){const r=e.filter(o=>o.enabled);return r.length===0?null:this.renderEffectsOntoFxCanvas(t,r)}async applyEffectPixelLevel(t,e,r,o){const a=e.params;if(e.type==="mask"&&q(t,a,r,o))return;if(it(e.type)){t.save(),t.setTransform(1,0,0,1,0,0),nt(t,e.type,a,r,o),t.restore();return}if(Y(e.type)){!rt()&&D(e.type)&&await Z(),this.applyProEffectToContext(t,e.type,a,r,o);return}if(e.type==="glow"){this.applyGlowToContext(t,a,r,o);return}if(e.type==="shadow"){this.applyShadowToContext(t,a,r,o);return}if((e.type==="grain"||e.type==="vignette"||e.type==="sharpen")&&f(a.amount,0)===0)return;const n=t.getImageData(0,0,r,o),i=n.data;switch(e.type){case"sharpen":{const s=f(a.amount,0);this.applySharpenKernel(i,r,o,s);break}case"vignette":{const s=f(a.amount,0),u=f(a.midpoint,.5),c=f(a.feather,.3),d=f(a.roundness,.5);this.applyVignette(i,r,o,s,u,c,d);break}case"grain":{const s=f(a.amount,0);this.applyGrain(i,s);break}case"chromaKey":{const s=a.keyColor,u=f(a.tolerance,.3),c=f(a.edgeSoftness,.1);this.applyChromaKey(i,s||{r:0,g:1,b:0},u,c,f(a.spillSuppression,0));break}case"temperature":{const s=f(a.value,0);this.applyTemperature(i,s);break}case"tint":{const s=f(a.value,0);this.applyTint(i,s);break}case"tonal":{const s=f(a.shadows,0),u=f(a.midtones,0),c=f(a.highlights,0);this.applyTonal(i,s,u,c);break}case"motion-blur":{const s=f(a.distance,0),u=f(a.angle,0);this.applyMotionBlur(i,r,o,s,u);break}case"radial-blur":{const s=f(a.amount,0),u=f(a.centerX,50),c=f(a.centerY,50);this.applyRadialBlur(i,r,o,s,u,c);break}case"chromatic-aberration":{const s=f(a.amount,0);this.applyChromaticAberration(i,r,o,s);break}}t.putImageData(n,0,0)}applyShadowToContext(t,e,r,o){const a=f(e.offsetX,0),n=f(e.offsetY,0),i=Math.max(0,f(e.blur,0)),s=typeof e.opacity=="number"?e.opacity:.8;if(s<=0||a===0&&n===0&&i===0)return;const u=this.toFilterColor(typeof e.color=="string"?e.color:void 0,s),d=[[0,0],[r-1,0],[0,o-1],[r-1,o-1],[Math.floor(r/2),0],[Math.floor(r/2),o-1],[0,Math.floor(o/2)],[r-1,Math.floor(o/2)]].every(([_,y])=>t.getImageData(_,y,1,1).data[3]===255),l=this.getFxScratchContext(r,o);l.save(),l.setTransform(1,0,0,1,0,0),l.filter="none",l.globalCompositeOperation="copy",l.drawImage(t.canvas,0,0,r,o),l.restore();let m=0;if(d){const _=Math.floor(Math.min(r,o)*.15);m=Math.max(4,Math.min(_,Math.ceil(i+Math.max(Math.abs(a),Math.abs(n)))+2))}t.save(),t.setTransform(1,0,0,1,0,0),t.filter="none",t.globalCompositeOperation="source-over",t.globalAlpha=1,t.clearRect(0,0,r,o),t.shadowColor=u,t.shadowOffsetX=a,t.shadowOffsetY=n,t.shadowBlur=i,t.drawImage(l.canvas,m,m,r-m*2,o-m*2),t.restore()}applyGlowToContext(t,e,r,o){const a=Math.max(0,Math.min(100,f(e.radius,0))),n=Math.max(0,Math.min(3,f(e.intensity,1)));if(a<=0||n<=0)return;const i=typeof e.color=="string"?e.color:"#ffffff",s=!/^#?f{3}(f{3})?$/i.test(i.trim()),u=this.getFxScratchContext(r,o);u.save(),u.setTransform(1,0,0,1,0,0),u.globalCompositeOperation="copy",u.filter=`blur(${a}px) brightness(1.25) contrast(1.5)`,u.drawImage(t.canvas,0,0,r,o),u.filter="none",s&&(u.globalCompositeOperation="multiply",u.fillStyle=i,u.fillRect(0,0,r,o),u.globalCompositeOperation="destination-in",u.filter=`blur(${a}px)`,u.drawImage(t.canvas,0,0,r,o)),u.restore(),t.save(),t.setTransform(1,0,0,1,0,0),t.filter="none",t.globalCompositeOperation="screen",t.globalAlpha=Math.min(1,.6*n),t.drawImage(u.canvas,0,0,r,o),t.restore()}applyProEffectToContext(t,e,r,o,a){if(Q(e)||J(e,r)||this.applyProEffectGpu(t,e,r,o,a))return;const n=t.getImageData(0,0,o,a);tt(e,r,n.data,o,a),t.putImageData(n,0,0)}applyProEffectGpu(t,e,r,o,a){if(!this.useGPU||this._proGpuFailed.has(e)||(x._proGpuSupported===null&&(x._proGpuSupported=G.isSupported()),!x._proGpuSupported))return!1;this._shaderRenderer||(this._shaderRenderer=new G);const n=this._shaderRenderer.render(he[e],{width:o,height:a,time:0,params:et(e,r,a),inputCanvas:t.canvas,strict:!0});return n?(t.save(),t.setTransform(1,0,0,1,0,0),t.globalCompositeOperation="copy",t.filter="none",t.drawImage(n,0,0,o,a),t.restore(),!0):(this._proGpuFailed.add(e),!1)}applySharpenKernel(t,e,r,o){const a=o/100,n=new Uint8ClampedArray(t),i=[0,-a,0,-a,1+4*a,-a,0,-a,0];for(let s=1;s<r-1;s++)for(let u=1;u<e-1;u++)for(let c=0;c<3;c++){let d=0;for(let l=-1;l<=1;l++)for(let m=-1;m<=1;m++){const _=((s+l)*e+(u+m))*4+c;d+=n[_]*i[(l+1)*3+(m+1)]}t[(s*e+u)*4+c]=Math.max(0,Math.min(255,d))}}applyVignette(t,e,r,o,a,n,i=.5){const s=o/100,u=e/2,c=r/2,d=Math.max(u,c),l=Math.min(1,Math.max(0,i));for(let m=0;m<r;m++)for(let _=0;_<e;_++){const y=(_-u)/u,R=(m-c)/c,b=Math.sqrt(y*y+R*R)/Math.SQRT2;let E=b;if(l<.5){const P=Math.max(Math.abs(y),Math.abs(R));E=P+(b-P)*(l/.5)}else if(l>.5){const P=(_-u)/d,A=(m-c)/d,M=Math.sqrt(P*P+A*A)/Math.SQRT2;E=b+(M-b)*((l-.5)/.5)}const T=1-this.smoothstep(a-n,a+n,E)*s,g=(m*e+_)*4;t[g]=Math.round(t[g]*T),t[g+1]=Math.round(t[g+1]*T),t[g+2]=Math.round(t[g+2]*T)}}smoothstep(t,e,r){const o=Math.max(0,Math.min(1,(r-t)/(e-t)));return o*o*(3-2*o)}applyGrain(t,e){const o=e/100*50;for(let a=0;a<t.length;a+=4){const n=(Math.random()-.5)*o;t[a]=Math.max(0,Math.min(255,t[a]+n)),t[a+1]=Math.max(0,Math.min(255,t[a+1]+n)),t[a+2]=Math.max(0,Math.min(255,t[a+2]+n))}}applyChromaKey(t,e,r,o,a){const n=e.r*255,i=e.g*255,s=e.b*255,u=i>=n&&i>=s?1:s>=n?2:0,c=r*441.67,d=o*441.67;for(let l=0;l<t.length;l+=4){const m=t[l]-n,_=t[l+1]-i,y=t[l+2]-s,R=Math.sqrt(m*m+_*_+y*y),b=d>0?this.smoothstep(c-d,c+d,R):+(R>c);if(a>0&&b>0&&b<1){const E=(t[l+(u+1)%3]+t[l+(u+2)%3])/2,C=Math.max(0,t[l+u]-E);t[l+u]-=C*a*(1-b)}t[l+3]=Math.round(t[l+3]*b)}}applyTemperature(t,e){const r=e/100,o=new Uint8Array(256),a=new Uint8Array(256),n=new Uint8Array(256);for(let i=0;i<256;i++){let s=i,u=i,c=i;r>0?(s=Math.min(255,s+r*51),u=Math.min(255,u+r*25.5),c=Math.max(0,c-r*51)):(s=Math.max(0,s+r*51),u=Math.max(0,u+r*12.75),c=Math.min(255,c-r*51)),o[i]=Math.round(s),a[i]=Math.round(u),n[i]=Math.round(c)}for(let i=0;i<t.length;i+=4)t[i]=o[t[i]],t[i+1]=a[t[i+1]],t[i+2]=n[t[i+2]]}applyTint(t,e){const r=e/100,o=new Uint8Array(256),a=new Uint8Array(256),n=new Uint8Array(256);for(let i=0;i<256;i++)o[i]=Math.round(Math.max(0,Math.min(255,i+r*25.5))),a[i]=Math.round(Math.max(0,Math.min(255,i-r*51))),n[i]=Math.round(Math.max(0,Math.min(255,i+r*25.5)));for(let i=0;i<t.length;i+=4)t[i]=o[t[i]],t[i+1]=a[t[i+1]],t[i+2]=n[t[i+2]]}applyTonal(t,e,r,o){for(let a=0;a<t.length;a+=4){const n=t[a]/255,i=t[a+1]/255,s=t[a+2]/255,u=.299*n+.587*i+.114*s,c=1-this.smoothstep(0,.33,u),d=this.smoothstep(.66,1,u),l=Math.max(0,1-c-d),m=e*c*.3+r*l*.3+o*d*.3;t[a]=Math.round(Math.max(0,Math.min(255,(n+m)*255))),t[a+1]=Math.round(Math.max(0,Math.min(255,(i+m)*255))),t[a+2]=Math.round(Math.max(0,Math.min(255,(s+m)*255)))}}applyMotionBlur(t,e,r,o,a){const n=Math.max(0,o);if(n<=0)return;const i=new Uint8ClampedArray(t),s=Math.max(2,Math.min(16,Math.ceil(n/4)+1)),u=a*Math.PI/180,c=Math.cos(u),d=Math.sin(u),l=n/2;for(let m=0;m<r;m++)for(let _=0;_<e;_++){let y=0,R=0,b=0,E=0,C=0;for(let g=0;g<s;g++){const A=((s===1?0:g/(s-1))-.5)*2*l,M=Math.round(_+c*A),k=Math.round(m+d*A);if(M<0||M>=e||k<0||k>=r)continue;const S=(k*e+M)*4;y+=i[S],R+=i[S+1],b+=i[S+2],E+=i[S+3],C+=1}if(C===0)continue;const T=(m*e+_)*4;t[T]=Math.round(y/C),t[T+1]=Math.round(R/C),t[T+2]=Math.round(b/C),t[T+3]=Math.round(E/C)}}applyRadialBlur(t,e,r,o,a,n){const i=Math.max(0,o);if(i<=0)return;const s=new Uint8ClampedArray(t),u=Math.max(2,Math.min(12,Math.ceil(i/8)+2)),c=Math.max(0,Math.min(1,i/100)),d=a/100*Math.max(0,e-1),l=n/100*Math.max(0,r-1);for(let m=0;m<r;m++)for(let _=0;_<e;_++){const y=_-d,R=m-l;let b=0,E=0,C=0,T=0,g=0;for(let A=0;A<u;A++){const k=1+((u===1?0:A/(u-1))-.5)*c*1.5,S=Math.round(d+y*k),L=Math.round(l+R*k);if(S<0||S>=e||L<0||L>=r)continue;const U=(L*e+S)*4;b+=s[U],E+=s[U+1],C+=s[U+2],T+=s[U+3],g+=1}if(g===0)continue;const P=(m*e+_)*4;t[P]=Math.round(b/g),t[P+1]=Math.round(E/g),t[P+2]=Math.round(C/g),t[P+3]=Math.round(T/g)}}applyChromaticAberration(t,e,r,o){const a=Math.max(0,Math.round(o/2));if(a<=0)return;const n=new Uint8ClampedArray(t);for(let i=0;i<r;i++)for(let s=0;s<e;s++){const u=(i*e+s)*4,c=Math.min(e-1,s+a),d=Math.max(0,s-a),l=(i*e+c)*4,m=(i*e+d)*4;t[u]=n[l],t[u+1]=n[u+1],t[u+2]=n[m+2],t[u+3]=n[u+3]}}toFilterColor(t,e){const r=Math.max(0,Math.min(1,e));if(!t)return`rgba(0, 0, 0, ${r})`;if(t.startsWith("rgb(")||t.startsWith("rgba("))return t;const o=t.replace(/^#/,""),a=o.length===3?o.split("").map(u=>`${u}${u}`).join(""):o;if(a.length!==6)return`rgba(0, 0, 0, ${r})`;const n=Number.parseInt(a.slice(0,2),16),i=Number.parseInt(a.slice(2,4),16),s=Number.parseInt(a.slice(4,6),16);return Number.isNaN(n)||Number.isNaN(i)||Number.isNaN(s)?`rgba(0, 0, 0, ${r})`:`rgba(${n}, ${i}, ${s}, ${r})`}buildCSSFilter(t){const e=t.params,r=typeof e.value=="number"?e.value:0;switch(t.type){case"brightness":return`brightness(${1+r/100})`;case"contrast":return`contrast(${f(e.value,1)})`;case"saturation":return`saturate(${f(e.value,1)})`;case"grayscale":return`grayscale(${f(e.amount,1)})`;case"sepia":return`sepia(${f(e.amount,1)})`;case"invert":return`invert(${f(e.amount,1)})`;case"hue":return`hue-rotate(${f(e.rotation,0)}deg)`;case"blur":return`blur(${f(e.radius,0)}px)`;default:return""}}async applyEffect(t,e){return this.applyEffects(t,[e])}removeEffect(t,e){return t.filter(r=>r.id!==e)}reorderEffects(t,e,r){const o=[...t],[a]=o.splice(e,1);return o.splice(r,0,a),o}getEffectOrder(t){return t.filter(e=>e.enabled).map(e=>e.id)}static webgl2Supported=null;static isWebGL2Supported(){if(x.webgl2Supported!==null)return x.webgl2Supported;try{const e=new OffscreenCanvas(1,1).getContext("webgl2");F(e),x.webgl2Supported=e!==null}catch{x.webgl2Supported=!1}return x.webgl2Supported}resize(t,e){if(this.width=t,this.height=e,this.canvas&&(this.canvas.width=t,this.canvas.height=e),this.renderer&&this.renderer.resize(t,e),this.gl){for(const r of this.renderTextures)this.gl.deleteTexture(r);this.renderTextures=[];for(let r=0;r<2;r++)this.renderTextures.push(this.createRenderTexture())}}getAvailableFilters(){return["brightness","contrast","saturation","hue","blur","sharpen","vignette","grain","chromaKey","temperature","tint","tonal","shadow","glow","motion-blur","radial-blur","chromatic-aberration",...ot]}isFilterSupported(t){return this.getAvailableFilters().includes(t)}dispose(){if(this.renderer&&(this.renderer.destroy(),this.renderer=null),this.rendererFactory=null,this.useNewRenderer=!1,this.gl){for(const t of this.shaders.values())this.gl.deleteProgram(t.program);this.shaders.clear(),this.quadBuffer&&this.gl.deleteBuffer(this.quadBuffer),this.texCoordBuffer&&this.gl.deleteBuffer(this.texCoordBuffer);for(const t of this.framebuffers)this.gl.deleteFramebuffer(t);for(const t of this.renderTextures)this.gl.deleteTexture(t);this.framebuffers=[],this.renderTextures=[],F(this.gl)}this._shaderRenderer&&(this._shaderRenderer.dispose(),this._shaderRenderer=null),this.canvas=null,this.gl=null,this._fxCanvas=null,this._fxCtx=null,this._fxScratchCanvas=null,this._fxScratchCtx=null,this._shaderAlphaCanvas=null,this._shaderAlphaCtx=null,this.initialized=!1}getRendererType(){return this.useNewRenderer&&this.renderer?this.renderer.type:this.gl?"legacy-webgl2":"cpu"}isUsingWebGPU(){return this.useNewRenderer&&this.renderer?.type==="webgpu"}getRenderer(){return this.renderer}}let w=null;function $e(h=1920,t=1080){return w?(w.width!==h||w.height!==t)&&w.resize(h,t):(w=new x({width:h,height:t}),w.initialize().catch(e=>{console.error("[VideoEffectsEngine] Background initialization failed:",e)})),w}export{he as P,x as V,qe as a,$e as g};
