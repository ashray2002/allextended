import{r as O,b as _}from"./gpu-grade-chain-Y8cT3vIO.js";import{U as A}from"./export-engine-CX_kBdlv.js";import"./split-edit-MLq-GV5p.js";import"./index-BCZ6pvQ3.js";import"./react-Cu4EqNcC.js";import"./radix-BA2g08mc.js";import"./zustand-DTDpv2so.js";import"./gl-context-BUfdurFg.js";import"./pro-effects-WOAbCOZL.js";import"./caption-export-CpR2MJCq.js";import"./caption-formats-EoMurczD.js";import"./smart-render-DWoEshhb.js";import"./types-DsWCiQnG.js";import"./sequence-par-BZkbhw3m.js";import"./memory-governor-WbaTuu2Z.js";import"./settings-Dr9N2zSk.js";import"./title-engine-CCqcEBfL.js";import"./motion-shader-renderer-VxjJpabc.js";import"./index-BzYm6Qkv.js";import"./graphics-engine-pqm_j-tJ.js";import"./video-effects-engine-BjYFaPt6.js";import"./clip-iris-DCfeUVVi.js";import"./pro-effect-prelude-D3K9Tyw0.js";import"./registry-DOinZVsg.js";import"./burn-in-D7V784_v.js";import"./plugin-host-Brw8pvpB.js";import"./transition-luma-limits-Cc7hpHJe.js";import"./effect-instance-keyframes-cHP4fkoe.js";import"./native-plugin-rack-CJB7bBDg.js";import"./types-CtpsgUpY.js";import"./transition-default-params-BBDYX8vm.js";import"./registry-CPBP4rbV.js";import"./mediabunny-engine-DyTS3poe.js";import"./vr-properties-6N6wXngE.js";import"./device-capabilities-DnSzmLqO.js";import"./motion-lights-zRpTBqYM.js";import"./motion-track-mattes-Beqx6Zeg.js";import"./types-CJGqX2mZ.js";import"./blend-reference-C1INOIqa.js";import"./motion-paint-style-DbYDa8yQ.js";import"./motion-gpu-blend-P-JX5Pvg.js";import"./proxy-workflow-BXooXGKe.js";const U=28,z=4096,R=`
struct U {
  size: vec2f,
  p: f32,
  flag: f32,
  fitA: vec4f,
  fitB: vec4f,
  a: vec4f,
  b: vec4f,
  c: vec4f,
  d: vec4f,
};
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var smp: sampler;
@group(0) @binding(2) var texA: texture_2d<f32>;
@group(0) @binding(3) var texB: texture_2d<f32>;
@group(0) @binding(4) var<storage, read> aux: array<f32>;
@group(0) @binding(5) var texM: texture_2d<f32>;

const TAU: f32 = 6.283185307179586;

fn tap(t: texture_2d<f32>, fit: vec4f, pos: vec2f) -> vec4f {
  let q = (pos / u.size - fit.xy) / fit.zw;
  if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) { return vec4f(0.0); }
  return textureSampleLevel(t, smp, q, 0.0);
}
fn sa(pos: vec2f) -> vec4f { return tap(texA, u.fitA, pos); }
fn sb(pos: vec2f) -> vec4f { return tap(texB, u.fitB, pos); }

// Source-over of premultiplied colours.
fn over(s: vec4f, d: vec4f) -> vec4f { return s + d * (1.0 - s.a); }

fn unpremul(c: vec4f) -> vec3f { return select(vec3f(0.0), c.rgb / c.a, c.a > 0.0); }

// Canvas "screen" blend of a straight colour at coverage sa over a premultiplied destination.
fn screenOver(cs: vec3f, sa_: f32, d: vec4f) -> vec4f {
  let cb = unpremul(d);
  let blended = cb + cs - cb * cs;
  let ao = sa_ + d.a * (1.0 - sa_);
  let rgb = cs * sa_ * (1.0 - d.a) + d.rgb * (1.0 - sa_) + sa_ * d.a * blended;
  return vec4f(rgb, ao);
}

fn crossfadeAt(pos: vec2f) -> vec4f {
  return over(sb(pos) * u.p, sa(pos) * (1.0 - u.p));
}

// A gaussian blur of sigma pixels (a CSS blur(): sigma is the standard deviation), 64 taps on a golden-angle spiral
// whose radii follow the gaussian's own distribution, so the taps are equally weighted.
fn blurTap(t: texture_2d<f32>, fit: vec4f, pos: vec2f, sigma: f32) -> vec4f {
  if (sigma < 0.35) { return tap(t, fit, pos); }
  var acc = vec4f(0.0);
  for (var i = 0; i < 64; i = i + 1) {
    let f = (f32(i) + 0.5) / 64.0;
    let r = sigma * sqrt(-2.0 * log(1.0 - f));
    let th = f32(i) * 2.399963229728653;
    acc = acc + tap(t, fit, pos + r * vec2f(cos(th), sin(th)));
  }
  return acc / 64.0;
}

fn linearOf(c: vec3f) -> vec3f {
  let lo = c / 12.92;
  let hi = pow((c + vec3f(0.055)) / 1.055, vec3f(2.4));
  return select(hi, lo, c <= vec3f(0.04045));
}
fn srgbOf(l: vec3f) -> vec3f {
  let lo = l * 12.92;
  let hi = 1.055 * pow(l, vec3f(1.0 / 2.4)) - vec3f(0.055);
  return select(hi, lo, l <= vec3f(0.0031308));
}

@vertex
fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  var p = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  return vec4f(p[i], 0.0, 1.0);
}

@fragment
fn fs(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  return shade(fc.xy);
}
`,q={crossfade:`
fn shade(pos: vec2f) -> vec4f { return crossfadeAt(pos); }`,dip:`
fn shade(pos: vec2f) -> vec4f {
  let p = u.p;
  let col = vec4f(vec3f(u.a.y), 1.0);
  let phases = 2.0 + u.a.x;
  let fadeOutEnd = 1.0 / phases;
  let holdEnd = (1.0 + u.a.x) / phases;
  if (p < fadeOutEnd) { return over(col * (p / fadeOutEnd), sa(pos)); }
  if (p < holdEnd) { return col; }
  return over(sb(pos) * ((p - holdEnd) / (1.0 - holdEnd)), col);
}`,wipe:`
fn shade(pos: vec2f) -> vec4f {
  let p = u.p;
  let W = u.size.x;
  let H = u.size.y;
  let code = u.a.x;
  let feather = u.a.y;
  let base = sa(pos);
  if (p >= 1.0) { return over(sb(pos), base); }
  if (p <= 0.0) { return base; }
  var cover = 0.0;
  if (feather > 0.0 && code < 3.5) {
    let horizontal = code < 1.5;
    let c = select(pos.y, pos.x, horizontal);
    let len = select(H, W, horizontal);
    let rev = code == 1.0 || code == 3.0;
    let edge = select(len * p, len * (1.0 - p), rev);
    let fsz = max(1.0, len * feather * 0.25);
    if (!rev) {
      let fs0 = max(0.0, edge - fsz);
      if (c < fs0) { cover = 1.0; }
      else if (c < edge) {
        let i = min(floor((c - fs0) / (edge - fs0) * 20.0), 19.0);
        cover = 1.0 - (i + 0.5) / 20.0;
      }
    } else {
      let fe = min(len, edge + fsz);
      if (c >= fe) { cover = 1.0; }
      else if (c >= edge) {
        let i = min(floor((c - edge) / (fe - edge) * 20.0), 19.0);
        cover = (i + 0.5) / 20.0;
      }
    }
  } else if (code < 0.5) {
    cover = clamp(W * p - (pos.x - 0.5), 0.0, 1.0);
  } else if (code < 1.5) {
    cover = clamp((pos.x + 0.5) - W * (1.0 - p), 0.0, 1.0);
  } else if (code < 2.5) {
    cover = clamp(H * p - (pos.y - 0.5), 0.0, 1.0);
  } else if (code < 3.5) {
    cover = clamp((pos.y + 0.5) - H * (1.0 - p), 0.0, 1.0);
  } else {
    cover = clamp(((W + H) * p - (pos.x + pos.y)) * 0.70710678 + 0.5, 0.0, 1.0);
  }
  return over(sb(pos) * cover, base);
}`,slide:`
fn shade(pos: vec2f) -> vec4f {
  var col = vec4f(0.0);
  if (u.flag > 0.5) { col = sa(pos - u.a.xy); }
  return over(sb(pos - u.a.zw), col);
}`,zoom:`
// Canvas2D scales a letterboxed intermediate. Interpolate with its transparent
// padding across the last half texel on either side of the fitted picture.
fn zoomTap(t: texture_2d<f32>, fit: vec4f, pos: vec2f) -> vec4f {
  if (any(pos < vec2f(0.0)) || any(pos >= u.size)) { return vec4f(0.0); }
  let start = fit.xy * u.size;
  let extent = fit.zw * u.size;
  let end = start + extent;
  let edge = min(pos - start, end - pos) + 0.5;
  let coverage = select(vec2f(1.0), clamp(edge, vec2f(0.0), vec2f(1.0)), fit.zw < vec2f(1.0));
  return textureSampleLevel(t, smp, (pos - start) / extent, 0.0) * coverage.x * coverage.y;
}
fn shade(pos: vec2f) -> vec4f {
  let c = u.a.zw;
  let pa = c + (pos - c) / u.a.x;
  let pb = c + (pos - c) / u.a.y;
  return over(zoomTap(texB, u.fitB, pb) * u.p, zoomTap(texA, u.fitA, pa) * (1.0 - u.p));
}`,circleReveal:`
fn shade(pos: vec2f) -> vec4f {
  let d = length(pos - u.a.xy);
  let cover = clamp(u.a.z * u.p - d + 0.5, 0.0, 1.0);
  return over(sb(pos) * cover, sa(pos));
}`,blur:`
fn shade(pos: vec2f) -> vec4f {
  let p = u.p;
  return over(blurTap(texB, u.fitB, pos, u.a.x) * p, blurTap(texA, u.fitA, pos, u.a.x) * (1.0 - p));
}`,whipPan:`
fn shade(pos: vec2f) -> vec4f {
  let ca = blurTap(texA, u.fitA, pos - u.a.xy, u.b.x);
  let cb = blurTap(texB, u.fitB, pos - u.a.zw, u.b.x);
  return over(cb, ca);
}`,radialWipe:`
fn shade(pos: vec2f) -> vec4f {
  let base = sa(pos);
  if (u.p >= 1.0) { return over(sb(pos), base); }
  if (u.p <= 0.0) { return base; }
  let d = pos - u.a.zw;
  let ang = atan2(d.y, d.x);
  var rel = select(u.a.x - ang, ang - u.a.x, u.a.y > 0.0);
  rel = rel - TAU * floor(rel / TAU);
  let sweep = u.p * TAU;
  let dist = max(length(d), 1.0);
  let cover = clamp(min(rel, sweep - rel) * dist + 0.5, 0.0, 1.0);
  return over(sb(pos) * cover, base);
}`,pixelate:`
fn shade(pos: vec2f) -> vec4f {
  if (all(u.a.xy == vec2f(1.0))) {
    return over(sb(pos) * u.p, sa(pos) * (1.0 - u.p));
  }
  let dims = vec2i(textureDimensions(texA));
  let cell = clamp(vec2i(floor(pos / u.a.xy)), vec2i(0), dims - vec2i(1));
  return over(textureLoad(texB, cell, 0) * u.p, textureLoad(texA, cell, 0) * (1.0 - u.p));
}`,glitch:`
fn shade(pos: vec2f) -> vec4f {
  var col = crossfadeAt(pos);
  let n = i32(u.a.x);
  let k = floor(pos.y);
  for (var i = 0; i < n; i = i + 1) {
    let top = aux[i * 4];
    let bottom = aux[i * 4 + 1];
    if (k >= top && k < bottom) {
      let off = aux[i * 4 + 2];
      let q = vec2f(pos.x - off, pos.y);
      let src = select(sa(q), sb(q), aux[i * 4 + 3] > 0.5);
      col = over(src * u.a.y, col);
    }
  }
  return col;
}`,blinds:`
fn shade(pos: vec2f) -> vec4f {
  let coord = select(pos.x, pos.y, u.a.x > 0.5);
  let strip = select(u.size.x, u.size.y, u.a.x > 0.5) / u.a.y;
  // At an exact half-pixel boundary the rounded strip starts on the next pixel.
  let index = max(0.0, ceil(coord / strip) - 1.0);
  let end = floor((index + u.p) * strip + 0.5);
  return select(sa(pos), over(sb(pos), sa(pos)), coord < end);
}`,diamondReveal:`
fn shade(pos: vec2f) -> vec4f {
  let d = abs(pos - u.a.xy);
  let cover = clamp((u.a.z * u.p - (d.x + d.y)) * 0.70710678 + 0.5, 0.0, 1.0);
  return over(sb(pos) * cover, sa(pos));
}`,spin:`
fn invRot(pos: vec2f, c: vec2f, s: f32, r: f32) -> vec2f {
  let d = pos - c;
  let cs = cos(r);
  let sn = sin(r);
  return c + vec2f(cs * d.x + sn * d.y, -sn * d.x + cs * d.y) / s;
}
fn shade(pos: vec2f) -> vec4f {
  let c = u.a.xy;
  return over(sb(invRot(pos, c, u.b.x, u.b.y)) * u.p, sa(invRot(pos, c, u.a.z, u.a.w)) * (1.0 - u.p));
}`,flip:`
fn shade(pos: vec2f) -> vec4f {
  let c = u.size * 0.5;
  var q = pos;
  if (u.a.x > 0.5) { q.x = c.x + (pos.x - c.x) / u.a.y; } else { q.y = c.y + (pos.y - c.y) / u.a.y; }
  return select(sa(q), sb(q), u.a.z > 0.5);
}`,splitReveal:`
fn shade(pos: vec2f) -> vec4f {
  let half_ = u.size * 0.5;
  var cover = 0.0;
  if (u.a.x > 0.5) {
    cover = clamp(u.size.y * u.p * 0.5 - abs(pos.y - half_.y) + 0.5, 0.0, 1.0);
  } else {
    cover = clamp(u.size.x * u.p * 0.5 - abs(pos.x - half_.x) + 0.5, 0.0, 1.0);
  }
  return over(sb(pos) * cover, sa(pos));
}`,flash:`
fn shade(pos: vec2f) -> vec4f {
  return over(vec4f(u.a.x), crossfadeAt(pos));
}`,filmBurn:`
fn shade(pos: vec2f) -> vec4f {
  var col = crossfadeAt(pos);
  col = screenOver(u.a.xyz, u.a.w, col);
  return screenOver(vec3f(1.0), u.b.x, col);
}`,mosaic:`
fn shade(pos: vec2f) -> vec4f {
  let base = sa(pos);
  if (u.p <= 0.0) { return base; }
  if (u.p >= 1.0) { return over(sb(pos), base); }
  let cols = i32(u.a.x);
  let rows = i32(u.a.y);
  let c0 = i32(floor(pos.x / u.a.z));
  let r0 = i32(floor(pos.y / u.a.w));
  var show = 0.0;
  for (var dr = 0; dr < 2; dr = dr + 1) {
    for (var dc = 0; dc < 2; dc = dc + 1) {
      let c = c0 - dc;
      let r = r0 - dr;
      if (c < 0 || r < 0 || c >= cols || r >= rows) { continue; }
      if (pos.x < f32(c) * u.a.z + ceil(u.a.z) + 1.0 && pos.y < f32(r) * u.a.w + ceil(u.a.w) + 1.0 && u.p >= aux[r * cols + c]) {
        show = 1.0;
      }
    }
  }
  return over(sb(pos) * show, base);
}`,ripple:`
fn rippleSlice(i: i32, pos: vec2f, dst: vec4f) -> vec4f {
  let off = aux[i];
  var col = over(sa(pos - vec2f(off, 0.0)) * (1.0 - u.p), dst);
  col = over(sb(pos + vec2f(off, 0.0)) * u.p, col);
  return col;
}
fn shade(pos: vec2f) -> vec4f {
  if (u.p <= 0.0) { return sa(pos); }
  if (u.p >= 1.0) { return sb(pos); }
  let n = i32(u.a.x);
  let i0 = i32(floor(pos.y / u.a.y));
  var col = vec4f(0.0);
  if (i0 >= 1 && i0 - 1 < n && pos.y < f32(i0) * u.a.y + 1.0) { col = rippleSlice(i0 - 1, pos, col); }
  if (i0 < n) { col = rippleSlice(i0, pos, col); }
  return col;
}`,pageTurn:`
fn shade(pos: vec2f) -> vec4f {
  if (u.p <= 0.0) { return sa(pos); }
  if (u.p >= 1.0) { return sb(pos); }
  let W = u.size.x;
  let rem = u.a.y;
  var sx = pos.x / rem;
  if (u.a.x < 0.5) { sx = W + (pos.x - W) / rem; }
  var col = over(sa(vec2f(sx, pos.y)), sb(pos));
  let inShadow = clamp(min(pos.x + 0.5 - u.b.x, u.b.x + u.a.w - (pos.x - 0.5)), 0.0, 1.0);
  col = over(vec4f(0.0, 0.0, 0.0, u.a.z * inShadow), col);
  return col;
}`,colorSplit:`
fn shade(pos: vec2f) -> vec4f {
  var col = crossfadeAt(pos);
  let ca = sa(pos + u.a.xy);
  col = screenOver(unpremul(ca), ca.a * u.a.z, col);
  let cb = sb(pos - u.a.xy);
  col = screenOver(unpremul(cb), cb.a * u.a.z, col);
  return col;
}`,filmDissolve:`
fn shade(pos: vec2f) -> vec4f {
  if (u.p <= 0.0) { return sa(pos); }
  if (u.p >= 1.0) { return sb(pos); }
  let ca = sa(pos);
  let cb = sb(pos);
  let mixed = (1.0 - u.p) * linearOf(unpremul(ca)) + u.p * linearOf(unpremul(cb));
  let alpha = (1.0 - u.p) * ca.a + u.p * cb.a;
  let rgb = srgbOf(min(mixed, vec3f(1.0)));
  return vec4f(rgb * alpha, alpha);
}`,additiveDissolve:`
fn shade(pos: vec2f) -> vec4f {
  var col = min(vec4f(0.0, 0.0, 0.0, 1.0) + sa(pos) * u.a.x, vec4f(1.0));
  col = min(col + sb(pos) * u.a.y, vec4f(1.0));
  return col;
}`,mask:`
fn shade(pos: vec2f) -> vec4f {
  var col = sa(pos);
  if (u.p <= 0.0) { return col; }
  if (u.p >= 1.0) { return over(sb(pos), col); }
  let m = textureSampleLevel(texM, smp, pos / u.size, 0.0);
  if (u.a.w > 0.5) { col = over(vec4f(u.a.xyz, 1.0) * m.g, col); }
  return over(sb(pos) * m.r, col);
}`};function C(n){return`${R}
${q[n]}`}const M=`
struct U {
  size: vec2f,
  p: f32,
  flag: f32,
  fitA: vec4f,
  fitB: vec4f,
  a: vec4f,
  b: vec4f,
  c: vec4f,
  d: vec4f,
};
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var smp: sampler;
@group(0) @binding(2) var texA: texture_2d<f32>;
@group(0) @binding(3) var texB: texture_2d<f32>;

struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) src: vec2f,
  @location(1) @interpolate(flat) mode: f32,
  @location(2) @interpolate(flat) alpha: f32,
  @location(3) @interpolate(flat) color: vec3f,
};

@vertex
fn vs(@location(0) pos: vec2f, @location(1) src: vec2f, @location(2) info: vec2f, @location(3) color: vec3f) -> VOut {
  var o: VOut;
  o.pos = vec4f(pos.x / u.size.x * 2.0 - 1.0, 1.0 - pos.y / u.size.y * 2.0, 0.0, 1.0);
  o.src = src;
  o.mode = info.x;
  o.alpha = info.y;
  o.color = color;
  return o;
}

fn tap(t: texture_2d<f32>, fit: vec4f, pos: vec2f) -> vec4f {
  let q = (pos / u.size - fit.xy) / fit.zw;
  if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) { return vec4f(0.0); }
  return textureSampleLevel(t, smp, q, 0.0);
}

@fragment
fn fs(i: VOut) -> @location(0) vec4f {
  if (i.mode < 0.5) { return tap(texA, u.fitA, i.src) * i.alpha; }
  if (i.mode < 1.5) { return tap(texB, u.fitB, i.src) * i.alpha; }
  if (i.mode < 2.5) { return vec4f(i.color * i.alpha, i.alpha); }
  // gradient: src.x is the unclamped t along the gradient, colour.xy the alphas at its two ends
  let a = mix(i.color.x, i.color.y, clamp(i.src.x, 0.0, 1.0));
  return vec4f(0.0, 0.0, 0.0, a);
}
`,w="rgba8unorm",E=4,y=9;let T=null;function k(){return typeof navigator<"u"&&typeof navigator.gpu<"u"&&navigator.gpu!==null&&typeof OffscreenCanvas<"u"}async function L(){if(!k())return null;try{const n=await O();if(!n)return null;const e=await n.requestDevice(),r=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"read-only-storage"}},{binding:5,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}}]}),t={software:_(n),device:e,bindLayout:r,pipelineLayout:e.createPipelineLayout({bindGroupLayouts:[r]}),sampler:e.createSampler({magFilter:"linear",minFilter:"linear",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),pipelines:new Map,pending:new Map,usable:!0},i=o=>{t.usable&&console.warn(`[TransitionGpu] disabled, transitions fall back to Canvas2D: ${o}`),t.usable=!1};return e.lost.then(o=>{i(`device lost (${o.reason}) ${o.message}`),T=null}),e.addEventListener("uncapturederror",o=>{i(String(o.error?.message??"uncaptured error"))}),t}catch{return null}}function D(){return T??=L().then(n=>(n||(T=null),n)),T}const N=n=>n;async function V(n,e){const r=N(e),t=n.pipelines.get(r);if(t)return t;const i=n.pending.get(r);if(i)return i;const o=(async()=>{try{const{device:s}=n;if(e==="plan"){const f=s.createShaderModule({code:M}),u=await s.createRenderPipelineAsync({layout:n.pipelineLayout,vertex:{module:f,entryPoint:"vs",buffers:[{arrayStride:y*4,attributes:[{shaderLocation:0,offset:0,format:"float32x2"},{shaderLocation:1,offset:8,format:"float32x2"},{shaderLocation:2,offset:16,format:"float32x2"},{shaderLocation:3,offset:24,format:"float32x3"}]}]},fragment:{module:f,entryPoint:"fs",targets:[{format:w,blend:{color:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}}}]},primitive:{topology:"triangle-list"},multisample:{count:E}});return n.pipelines.set(r,u),u}const a=s.createShaderModule({code:C(e)}),c=await s.createRenderPipelineAsync({layout:n.pipelineLayout,vertex:{module:a,entryPoint:"vs"},fragment:{module:a,entryPoint:"fs",targets:[{format:w}]},primitive:{topology:"triangle-list"}});return n.pipelines.set(r,c),c}catch(s){return console.warn(`[TransitionGpu] pipeline ${e} failed to compile:`,s),null}finally{n.pending.delete(r)}})();return n.pending.set(r,o),o}function F(n){const e=n,r=e.displayWidth??e.videoWidth??(typeof e.width=="number"?e.width:0),t=e.displayHeight??e.videoHeight??(typeof e.height=="number"?e.height:0);return{width:r,height:t}}function S(n){return n===null||typeof n!="object"?!1:typeof ImageBitmap<"u"&&n instanceof ImageBitmap||typeof OffscreenCanvas<"u"&&n instanceof OffscreenCanvas||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof HTMLVideoElement<"u"&&n instanceof HTMLVideoElement||typeof VideoFrame<"u"&&n instanceof VideoFrame}function P(n,e,r,t){if(n===r&&e===t||n<=0||e<=0)return[0,0,1,1];const i=n/e,o=r/t,s=i>o?r:t*i,a=i>o?r/i:t;return[(r-s)/2/r,(t-a)/2/t,s/r,a/t]}class I{data=new Float32Array(y*4096);count=0;ensure(e){const r=(this.count+e)*y;if(r<=this.data.length)return;const t=new Float32Array(Math.max(r,this.data.length*2));t.set(this.data.subarray(0,this.count*y)),this.data=t}vertex(e,r,t,i,o,s,a=0,c=0,f=0){this.ensure(1);const u=this.count*y,l=this.data;l[u]=e,l[u+1]=r,l[u+2]=t,l[u+3]=i,l[u+4]=o,l[u+5]=s,l[u+6]=a,l[u+7]=c,l[u+8]=f,this.count+=1}reset(){this.count=0}}function H(n){const[e,r,t,i,o,s]=n,a=e*i-r*t;if(Math.abs(a)<1e-12)return[1,0,0,1,0,0];const c=i/a,f=-r/a,u=-t/a,l=e/a;return[c,f,u,l,-(c*o+u*s),-(f*o+l*s)]}function W(n,e){e.reset();const r=(t,i)=>{for(let o=1;o+1<t.length;o+=1)for(const s of[0,o,o+1])i(t[s][0],t[s][1])};for(const t of n)switch(t.kind){case"rect":{const i=t.src==="A"?0:1,o=t.alpha??1,[s,a,c,f]=t.s,[u,l,d,x]=t.d,m=[[u,l,s,a],[u+d,l,s+c,a],[u+d,l+x,s+c,a+f],[u,l+x,s,a+f]];for(const h of[0,1,2,0,2,3]){const v=m[h];e.vertex(v[0],v[1],v[2],v[3],i,o)}break}case"poly":{const i=t.src==="A"?0:1,o=t.alpha??1,s=t.matrix?H(t.matrix):null;if(r(t.poly,(a,c)=>{const f=s?s[0]*a+s[2]*c+s[4]:a,u=s?s[1]*a+s[3]*c+s[5]:c;e.vertex(a,c,f,u,i,o)}),t.tint){const[a,c,f]=A(t.tint.color);r(t.poly,(u,l)=>e.vertex(u,l,0,0,2,t.tint.alpha,a/255,c/255,f/255))}break}case"fill":{const[i,o,s]=A(t.color);r(t.poly,(a,c)=>e.vertex(a,c,0,0,2,t.alpha??1,i/255,o/255,s/255));break}case"stroke":{const[i,o,s]=A(t.color),a=t.width/2,c=t.poly.length;for(let f=0;f<c;f+=1){const u=t.poly[f],l=t.poly[(f+1)%c],d=l[0]-u[0],x=l[1]-u[1],m=Math.hypot(d,x);if(m===0)continue;const h=d/m*a,v=x/m*a,p=-v,g=h,b=[[u[0]-h+p,u[1]-v+g],[l[0]+h+p,l[1]+v+g],[l[0]+h-p,l[1]+v-g],[u[0]-h-p,u[1]-v-g]];for(const B of[0,1,2,0,2,3])e.vertex(b[B][0],b[B][1],0,0,2,1,i/255,o/255,s/255)}break}case"gradient":{const i=t.to[0]-t.from[0],o=t.to[1]-t.from[1],s=i*i+o*o||1;r(t.poly,(a,c)=>{const f=((a-t.from[0])*i+(c-t.from[1])*o)/s;e.vertex(a,c,f,0,3,1,t.alpha0,t.alpha1,0)});break}}return e.count}class G{constructor(e,r){this.width=e,this.height=r,this.canvas=new OffscreenCanvas(e,r)}canvas;context=null;uniforms=new Float32Array(U);uniformBuffer=null;auxBuffer=null;vertexBuffer=null;vertexCapacity=0;vertices=new I;shotA=null;shotB=null;maskTexture=null;dummyTexture=null;msaa=null;gpu=null;disposed=!1;framesDrawn=0;static async create(e,r,t=!1){const i=await D();if(!i?.usable||i.software&&!t)return null;const o=new G(e,r);return o.gpu=i,o.configure()?o:null}get usable(){return!this.disposed&&this.gpu!==null&&this.gpu.usable&&this.context!==null}configure(){const e=this.gpu;if(!e)return!1;try{const r=this.canvas.getContext("webgpu");if(!r)return!1;r.configure({device:e.device,format:w,alphaMode:"premultiplied",usage:GPUTextureUsage.RENDER_ATTACHMENT}),this.context=r;const{device:t}=e;return this.uniformBuffer=t.createBuffer({size:U*4,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.auxBuffer=t.createBuffer({size:z*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.dummyTexture=t.createTexture({size:[1,1],format:w,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),!0}catch{return!1}}resize(e,r){if(e===this.width&&r===this.height)return;this.width=e,this.height=r,this.canvas=new OffscreenCanvas(e,r),this.context=null,this.msaa?.texture.destroy(),this.msaa=null;const t=[this.uniformBuffer,this.auxBuffer];this.uniformBuffer=null,this.auxBuffer=null,this.dummyTexture?.destroy();for(const i of t)i?.destroy();this.configure()}async prepare(e){return!this.usable||!this.gpu?!1:await V(this.gpu,e.kind==="plan"?"plan":e.shader)!==null}async warm(e){if(!await this.prepare(e)||!this.gpu)return!1;const{device:r}=this.gpu,t=a=>{const c=new OffscreenCanvas(2,2),f=c.getContext("2d");return f&&(f.fillStyle=a?"#fff":"#000",f.fillRect(0,0,2,2)),c},i=t(0),o=t(1),s=[this.shotA,this.shotB];this.shotA=null,this.shotB=null;try{const a=this.draw(e,i,o);return await r.queue.onSubmittedWorkDone?.(),a}finally{const a=[this.shotA,this.shotB];for(const c of a)c?.texture.destroy();[this.shotA,this.shotB]=s}}upload(e,r){const t=this.gpu;if(!t)return null;const{width:i,height:o}=F(r);if(i<=0||o<=0)return null;let s=e==="A"?this.shotA:this.shotB;return(!s||s.width!==i||s.height!==o)&&(s?.texture.destroy(),s={texture:t.device.createTexture({size:[i,o],format:w,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT}),width:i,height:o},e==="A"?this.shotA=s:this.shotB=s),t.device.queue.copyExternalImageToTexture({source:r},{texture:s.texture,premultipliedAlpha:!0},[i,o]),s}uploadMask(e){const r=this.gpu;return r?((!this.maskTexture||this.maskTexture.width!==e.width||this.maskTexture.height!==e.height)&&(this.maskTexture?.texture.destroy(),this.maskTexture={texture:r.device.createTexture({size:[e.width,e.height],format:"rg8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),width:e.width,height:e.height}),r.device.queue.writeTexture({texture:this.maskTexture.texture},e.rg,{bytesPerRow:e.width*2,rowsPerImage:e.height},[e.width,e.height]),this.maskTexture.texture):null}draw(e,r,t,i=0){const o=this.gpu;if(!this.usable||!o||!this.context||!this.uniformBuffer||!this.auxBuffer||!this.dummyTexture||!S(r)||!S(t))return!1;const s=o.pipelines.get(e.kind==="plan"?"plan":e.shader);if(!s)return!1;const a=this.upload("A",r),c=this.upload("B",t);if(!a||!c)return!1;const{device:f}=o,u=P(a.width,a.height,this.width,this.height),l=P(c.width,c.height,this.width,this.height),d=this.uniforms;d.fill(0),d[0]=this.width,d[1]=this.height,d[2]=i,d[3]=e.kind==="pixel"?e.flag:0,d.set(u,4),d.set(l,8);let x=null;if(e.kind==="pixel"){if(d.set(e.v,12),e.aux){if(e.aux.length>z)return!1;f.queue.writeBuffer(this.auxBuffer,0,e.aux)}if(e.mask){const p=this.uploadMask(e.mask);x=p?p.createView():null}}f.queue.writeBuffer(this.uniformBuffer,0,d);const m=f.createBindGroup({layout:o.bindLayout,entries:[{binding:0,resource:{buffer:this.uniformBuffer}},{binding:1,resource:o.sampler},{binding:2,resource:a.texture.createView()},{binding:3,resource:c.texture.createView()},{binding:4,resource:{buffer:this.auxBuffer}},{binding:5,resource:x??this.dummyTexture.createView()}]}),h=f.createCommandEncoder(),v=this.context.getCurrentTexture().createView();if(e.kind==="plan"){const p=W(e.plan,this.vertices);if(p===0)return!1;const g=p*y*4;(!this.vertexBuffer||this.vertexCapacity<g)&&(this.vertexBuffer?.destroy(),this.vertexCapacity=Math.max(g,this.vertexCapacity*2,65536),this.vertexBuffer=f.createBuffer({size:this.vertexCapacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})),f.queue.writeBuffer(this.vertexBuffer,0,this.vertices.data,0,p*y),(!this.msaa||this.msaa.width!==this.width||this.msaa.height!==this.height)&&(this.msaa?.texture.destroy(),this.msaa={texture:f.createTexture({size:[this.width,this.height],format:w,sampleCount:E,usage:GPUTextureUsage.RENDER_ATTACHMENT}),width:this.width,height:this.height});const b=h.beginRenderPass({colorAttachments:[{view:this.msaa.texture.createView(),resolveTarget:v,clearValue:{r:0,g:0,b:0,a:0},loadOp:"clear",storeOp:"discard"}]});b.setPipeline(s),b.setBindGroup(0,m),b.setVertexBuffer(0,this.vertexBuffer,0,g),b.draw(p),b.end()}else{const p=h.beginRenderPass({colorAttachments:[{view:v,clearValue:{r:0,g:0,b:0,a:0},loadOp:"clear",storeOp:"store"}]});p.setPipeline(s),p.setBindGroup(0,m),p.draw(3),p.end()}return f.queue.submit([h.finish()]),this.framesDrawn+=1,!0}dispose(){this.disposed=!0;for(const e of[this.shotA,this.shotB,this.maskTexture,this.msaa])e?.texture.destroy();this.dummyTexture?.destroy(),this.uniformBuffer?.destroy(),this.auxBuffer?.destroy(),this.vertexBuffer?.destroy(),this.shotA=this.shotB=this.maskTexture=this.msaa=null,this.dummyTexture=this.uniformBuffer=this.auxBuffer=this.vertexBuffer=null,this.context=null}}export{G as GpuTransitionRenderer,P as fitRect,S as isGpuUploadable,k as isWebGpuTransitionSupported,F as shotDimensions,W as writePlanVertices};
