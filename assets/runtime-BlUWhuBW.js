import{f as it,p as ct,l as V,a as at,s as ft}from"./optical-flow-cpu-Be2V7y84.js";import{r as ut}from"./gpu-grade-chain-D6PNqzLr.js";import{F as y,d as X,f as N}from"./types-DsWCiQnG.js";const b=a=>Number.isInteger(a)?`${a}.0`:String(a),S=`
fn clf(v: f32, lo: f32, hi: f32) -> f32 { return min(max(v, lo), hi); }
fn cli(v: i32, lo: i32, hi: i32) -> i32 { return min(max(v, lo), hi); }
`,D=(a,t)=>`
fn ${t}at(w: i32, h: i32, x: i32, y: i32) -> f32 { return ${a}[u32(cli(y, 0, h - 1) * w + cli(x, 0, w - 1))]; }
fn ${t}bil(w: i32, h: i32, x: f32, y: f32) -> f32 {
  let xc = clf(x, 0.0, f32(w - 1));
  let yc = clf(y, 0.0, f32(h - 1));
  let x0 = i32(floor(xc));
  let y0 = i32(floor(yc));
  let x1 = min(w - 1, x0 + 1);
  let y1 = min(h - 1, y0 + 1);
  let fx = xc - f32(x0);
  let fy = yc - f32(y0);
  let top = ${a}[u32(y0 * w + x0)] * (1.0 - fx) + ${a}[u32(y0 * w + x1)] * fx;
  let bot = ${a}[u32(y1 * w + x0)] * (1.0 - fx) + ${a}[u32(y1 * w + x1)] * fx;
  return top * (1.0 - fy) + bot * fy;
}
`,I=(a,t)=>`
fn ${t}field(w: i32, h: i32, u: f32, v: f32) -> vec2<f32> {
  let uc = clf(u, 0.0, f32(w - 1));
  let vc = clf(v, 0.0, f32(h - 1));
  let x0 = i32(floor(uc));
  let y0 = i32(floor(vc));
  let x1 = min(w - 1, x0 + 1);
  let y1 = min(h - 1, y0 + 1);
  let fx = uc - f32(x0);
  let fy = vc - f32(y0);
  let a = vec2<f32>(${a}[u32((y0 * w + x0) * 2)], ${a}[u32((y0 * w + x0) * 2 + 1)]);
  let b = vec2<f32>(${a}[u32((y0 * w + x1) * 2)], ${a}[u32((y0 * w + x1) * 2 + 1)]);
  let c = vec2<f32>(${a}[u32((y1 * w + x0) * 2)], ${a}[u32((y1 * w + x0) * 2 + 1)]);
  let d = vec2<f32>(${a}[u32((y1 * w + x1) * 2)], ${a}[u32((y1 * w + x1) * 2 + 1)]);
  return (a * (1.0 - fx) + b * fx) * (1.0 - fy) + (c * (1.0 - fx) + d * fx) * fy;
}
`,lt=`
struct P { w: u32, h: u32, factor: u32, srcW: u32, srcH: u32, pad0: u32, pad1: u32, pad2: u32 }
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var src: texture_2d<f32>;
@group(0) @binding(2) var<storage, read_write> dst: array<f32>;
@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) g: vec3<u32>) {
  if (g.x >= p.w || g.y >= p.h) { return; }
  var sum = 0.0;
  var count = 0.0;
  let y1 = min(p.srcH, (g.y + 1u) * p.factor);
  let x1 = min(p.srcW, (g.x + 1u) * p.factor);
  for (var yy = g.y * p.factor; yy < y1; yy++) {
    for (var xx = g.x * p.factor; xx < x1; xx++) {
      let c = textureLoad(src, vec2<i32>(i32(xx), i32(yy)), 0) * 255.0;
      sum += 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
      count += 1.0;
    }
  }
  dst[g.y * p.w + g.x] = sum / (count * 255.0);
}
`,pt=`
struct P { sw: u32, sh: u32, w: u32, h: u32 }
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var<storage, read> src: array<f32>;
@group(0) @binding(2) var<storage, read_write> dst: array<f32>;
@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) g: vec3<u32>) {
  if (g.x >= p.w || g.y >= p.h) { return; }
  let x0 = min(p.sw - 1u, g.x * 2u);
  let x1 = min(p.sw - 1u, g.x * 2u + 1u);
  let y0 = min(p.sh - 1u, g.y * 2u);
  let y1 = min(p.sh - 1u, g.y * 2u + 1u);
  dst[g.y * p.w + g.x] = (src[y0 * p.sw + x0] + src[y0 * p.sw + x1] + src[y1 * p.sw + x0] + src[y1 * p.sw + x1]) * 0.25;
}
`,dt=`
${S}
struct P { w: i32, h: i32, r: i32, pad: i32 }
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var<storage, read> src: array<f32>;
@group(0) @binding(2) var<storage, read_write> dst: array<f32>;
@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) g: vec3<u32>) {
  let x = i32(g.x);
  let y = i32(g.y);
  if (x >= p.w || y >= p.h) { return; }
  var s = 0.0;
  var q = 0.0;
  for (var dy = -p.r; dy <= p.r; dy++) {
    for (var dx = -p.r; dx <= p.r; dx++) {
      let v = src[u32(cli(y + dy, 0, p.h - 1) * p.w + cli(x + dx, 0, p.w - 1))];
      s += v;
      q += v * v;
    }
  }
  let taps = f32((2 * p.r + 1) * (2 * p.r + 1));
  let mean = s / taps;
  let variance = max(0.0, q / taps - mean * mean);
  dst[u32(y * p.w + x)] = (src[u32(y * p.w + x)] - mean) / sqrt(variance + ${b(y.normEps*y.normEps)});
}
`,ht=`
${S}
struct P { cw: i32, ch: i32, w: i32, h: i32 }
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var<storage, read> coarse: array<f32>;
@group(0) @binding(2) var<storage, read_write> dst: array<f32>;
${I("coarse","c_")}
@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) g: vec3<u32>) {
  let x = i32(g.x);
  let y = i32(g.y);
  if (x >= p.w || y >= p.h) { return; }
  let v = c_field(p.cw, p.ch, (f32(x) + 0.5) / 2.0 - 0.5, (f32(y) + 0.5) / 2.0 - 0.5) * 2.0;
  dst[u32((y * p.w + x) * 2)] = v.x;
  dst[u32((y * p.w + x) * 2 + 1)] = v.y;
}
`,gt=`
${S}
struct P { w: i32, h: i32, pad0: i32, pad1: i32 }
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var<storage, read> planeA: array<f32>;
@group(0) @binding(2) var<storage, read> planeB: array<f32>;
@group(0) @binding(3) var<storage, read> flow: array<f32>;
@group(0) @binding(4) var<storage, read_write> prod: array<f32>;
${D("planeA","a_")}
${D("planeB","b_")}
@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) g: vec3<u32>) {
  let x = i32(g.x);
  let y = i32(g.y);
  if (x >= p.w || y >= p.h) { return; }
  let i = y * p.w + x;
  let bx = f32(x) + flow[u32(i * 2)];
  let by = f32(y) + flow[u32(i * 2 + 1)];
  let gAx = (a_at(p.w, p.h, x + 1, y) - a_at(p.w, p.h, x - 1, y)) * 0.5;
  let gAy = (a_at(p.w, p.h, x, y + 1) - a_at(p.w, p.h, x, y - 1)) * 0.5;
  let gBx = (b_bil(p.w, p.h, bx + 1.0, by) - b_bil(p.w, p.h, bx - 1.0, by)) * 0.5;
  let gBy = (b_bil(p.w, p.h, bx, by + 1.0) - b_bil(p.w, p.h, bx, by - 1.0)) * 0.5;
  let ix = 0.5 * (gAx + gBx);
  let iy = 0.5 * (gAy + gBy);
  let it = b_bil(p.w, p.h, bx, by) - planeA[u32(i)];
  let o = u32(i * 5);
  prod[o] = ix * ix;
  prod[o + 1u] = ix * iy;
  prod[o + 2u] = iy * iy;
  prod[o + 3u] = ix * it;
  prod[o + 4u] = iy * it;
}
`,yt=`
${S}
struct P { w: i32, h: i32, r: i32, pad: i32 }
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var<storage, read> prod: array<f32>;
@group(0) @binding(2) var<storage, read_write> flow: array<f32>;
@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) g: vec3<u32>) {
  let x = i32(g.x);
  let y = i32(g.y);
  if (x >= p.w || y >= p.h) { return; }
  var s0 = 0.0; var s1 = 0.0; var s2 = 0.0; var s3 = 0.0; var s4 = 0.0;
  for (var dy = -p.r; dy <= p.r; dy++) {
    for (var dx = -p.r; dx <= p.r; dx++) {
      let o = u32((cli(y + dy, 0, p.h - 1) * p.w + cli(x + dx, 0, p.w - 1)) * 5);
      s0 += prod[o]; s1 += prod[o + 1u]; s2 += prod[o + 2u]; s3 += prod[o + 3u]; s4 += prod[o + 4u];
    }
  }
  let taps = f32((2 * p.r + 1) * (2 * p.r + 1));
  let lambda = ${b(y.lambdaPerTap)} * taps;
  let sxx = s0 + lambda;
  let sxy = s1;
  let syy = s2 + lambda;
  let det = sxx * syy - sxy * sxy;
  let dxv = -(syy * s3 - sxy * s4) / det;
  let dyv = -(sxx * s4 - sxy * s3) / det;
  let i = u32((y * p.w + x) * 2);
  flow[i] = flow[i] + clf(dxv, -${b(y.maxStep)}, ${b(y.maxStep)});
  flow[i + 1u] = flow[i + 1u] + clf(dyv, -${b(y.maxStep)}, ${b(y.maxStep)});
}
`,xt=`
${S}
struct P { w: i32, h: i32, pad0: i32, pad1: i32 }
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var<storage, read> src: array<f32>;
@group(0) @binding(2) var<storage, read_write> dst: array<f32>;
@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) g: vec3<u32>) {
  let x = i32(g.x);
  let y = i32(g.y);
  if (x >= p.w || y >= p.h) { return; }
  for (var c = 0; c < 2; c++) {
    var win: array<f32, 9>;
    var k = 0;
    for (var dy = -1; dy <= 1; dy++) {
      for (var dx = -1; dx <= 1; dx++) {
        win[k] = src[u32((cli(y + dy, 0, p.h - 1) * p.w + cli(x + dx, 0, p.w - 1)) * 2 + c)];
        k++;
      }
    }
    for (var i = 1; i < 9; i++) {
      let v = win[i];
      var j = i - 1;
      loop {
        if (j < 0 || win[j] <= v) { break; }
        win[j + 1] = win[j];
        j--;
      }
      win[j + 1] = v;
    }
    dst[u32((y * p.w + x) * 2 + c)] = win[4];
  }
}
`,wt=`
${S}
struct P { w: i32, h: i32, pad0: i32, pad1: i32 }
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var<storage, read> planeA: array<f32>;
@group(0) @binding(2) var<storage, read> planeB: array<f32>;
@group(0) @binding(3) var<storage, read> flow: array<f32>;
@group(0) @binding(4) var<storage, read_write> err: array<f32>;
${D("planeB","b_")}
@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) g: vec3<u32>) {
  let x = i32(g.x);
  let y = i32(g.y);
  if (x >= p.w || y >= p.h) { return; }
  let i = u32(y * p.w + x);
  err[i] = abs(planeA[i] - b_bil(p.w, p.h, f32(x) + flow[i * 2u], f32(y) + flow[i * 2u + 1u]));
}
`,mt=`
${S}
struct P { w: i32, h: i32, r: i32, pad: i32 }
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var<storage, read> err: array<f32>;
@group(0) @binding(2) var<storage, read_write> matchOut: array<f32>;
@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) g: vec3<u32>) {
  let x = i32(g.x);
  let y = i32(g.y);
  if (x >= p.w || y >= p.h) { return; }
  var s = 0.0;
  for (var dy = -p.r; dy <= p.r; dy++) {
    for (var dx = -p.r; dx <= p.r; dx++) {
      s += err[u32(cli(y + dy, 0, p.h - 1) * p.w + cli(x + dx, 0, p.w - 1))];
    }
  }
  let taps = f32((2 * p.r + 1) * (2 * p.r + 1));
  matchOut[u32(y * p.w + x)] = clf((${b(y.matchHi)} - s / taps) / (${b(y.matchHi-y.matchLo)}), 0.0, 1.0);
}
`,vt=`
${S}
struct P { w: i32, h: i32, pad0: i32, pad1: i32 }
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var<storage, read> flowA: array<f32>;
@group(0) @binding(2) var<storage, read> flowB: array<f32>;
@group(0) @binding(3) var<storage, read> matchIn: array<f32>;
@group(0) @binding(4) var<storage, read_write> conf: array<f32>;
${I("flowB","b_")}
@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) g: vec3<u32>) {
  let x = i32(g.x);
  let y = i32(g.y);
  if (x >= p.w || y >= p.h) { return; }
  let i = u32(y * p.w + x);
  let f = vec2<f32>(flowA[i * 2u], flowA[i * 2u + 1u]);
  let gg = b_field(p.w, p.h, f32(x) + f.x, f32(y) + f.y);
  let e = f + gg;
  let e2 = dot(e, e);
  let thr = ${b(y.consistencyBase)} + ${b(y.consistencyRel)} * (dot(f, f) + dot(gg, gg));
  conf[i] = clf(2.0 - e2 / thr, 0.0, 1.0) * matchIn[i];
}
`,J=`
${S}
struct P { W: i32, H: i32, fw: i32, fh: i32, factor: f32, t: f32, pad0: f32, pad1: f32 }
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var texA: texture_2d<f32>;
@group(0) @binding(2) var texB: texture_2d<f32>;
@group(0) @binding(3) var<storage, read> flowAB: array<f32>;
@group(0) @binding(4) var<storage, read> flowBA: array<f32>;
@group(0) @binding(5) var<storage, read> confAB: array<f32>;
@group(0) @binding(6) var<storage, read> confBA: array<f32>;
@group(0) @binding(7) var<storage, read_write> outPx: array<u32>;
${I("flowAB","ab_")}
${I("flowBA","ba_")}
${D("confAB","cab_")}
${D("confBA","cba_")}

fn texAt(tex: texture_2d<f32>, x: i32, y: i32) -> vec4<f32> {
  return textureLoad(tex, vec2<i32>(cli(x, 0, p.W - 1), cli(y, 0, p.H - 1)), 0) * 255.0;
}
fn texBil(tex: texture_2d<f32>, x: f32, y: f32) -> vec4<f32> {
  let xc = clf(x, 0.0, f32(p.W - 1));
  let yc = clf(y, 0.0, f32(p.H - 1));
  let x0 = i32(floor(xc));
  let y0 = i32(floor(yc));
  let x1 = min(p.W - 1, x0 + 1);
  let y1 = min(p.H - 1, y0 + 1);
  let fx = xc - f32(x0);
  let fy = yc - f32(y0);
  let top = texAt(tex, x0, y0) * (1.0 - fx) + texAt(tex, x1, y0) * fx;
  let bot = texAt(tex, x0, y1) * (1.0 - fx) + texAt(tex, x1, y1) * fx;
  return top * (1.0 - fy) + bot * fy;
}
fn diff3(a: vec4<f32>, b: vec4<f32>) -> f32 {
  return (abs(a.x - b.x) + abs(a.y - b.y) + abs(a.z - b.z)) / (3.0 * 255.0);
}

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) g: vec3<u32>) {
  let x = i32(g.x);
  let y = i32(g.y);
  if (x >= p.W || y >= p.H) { return; }
  let t = p.t;
  let f = p.factor;
  let pos = vec2<f32>(f32(x), f32(y));
  let sigma2 = ${b(y.photometricSigma*y.photometricSigma)};

  let z0 = texBil(texA, pos.x, pos.y);
  let z1 = texBil(texB, pos.x, pos.y);
  let dZero = diff3(z0, z1);
  let colZ = z0 * (1.0 - t) + z1 * t;

  var q = pos;
  for (var it = 0; it < ${y.fixedPointIterations}; it++) {
    let v = ab_field(p.fw, p.fh, (q.x + 0.5) / f - 0.5, (q.y + 0.5) / f - 0.5);
    q = pos - t * v * f;
  }
  let uvf = (q + vec2<f32>(0.5, 0.5)) / f - vec2<f32>(0.5, 0.5);
  let fd = ab_field(p.fw, p.fh, uvf.x, uvf.y) * f;
  let cf = cab_bil(p.fw, p.fh, uvf.x, uvf.y);
  let c0 = texBil(texA, pos.x - t * fd.x, pos.y - t * fd.y);
  let c1 = texBil(texB, pos.x + (1.0 - t) * fd.x, pos.y + (1.0 - t) * fd.y);
  let df = diff3(c0, c1);
  let gf = clf((${b(y.gateRatio)} - df / (dZero + 0.02)) / ${b(y.gateSoftness)}, 0.0, 1.0);
  let wf = cf * exp(-(df * df) / sigma2) * gf;
  let colF = c0 * (1.0 - t) + c1 * t;

  q = pos;
  for (var it = 0; it < ${y.fixedPointIterations}; it++) {
    let v = ba_field(p.fw, p.fh, (q.x + 0.5) / f - 0.5, (q.y + 0.5) / f - 0.5);
    q = pos - (1.0 - t) * v * f;
  }
  let uvb = (q + vec2<f32>(0.5, 0.5)) / f - vec2<f32>(0.5, 0.5);
  let bd = ba_field(p.fw, p.fh, uvb.x, uvb.y) * f;
  let cb = cba_bil(p.fw, p.fh, uvb.x, uvb.y);
  let c2 = texBil(texB, pos.x - (1.0 - t) * bd.x, pos.y - (1.0 - t) * bd.y);
  let c3 = texBil(texA, pos.x + t * bd.x, pos.y + t * bd.y);
  let db = diff3(c3, c2);
  let gb = clf((${b(y.gateRatio)} - db / (dZero + 0.02)) / ${b(y.gateSoftness)}, 0.0, 1.0);
  let wb = cb * exp(-(db * db) / sigma2) * gb;
  let colB = c3 * (1.0 - t) + c2 * t;

  let wz = ${b(y.blendFloor)};
  let v = (wf * colF + wb * colB + wz * colZ) / (wf + wb + wz);
  let r = vec4<u32>(vec4<f32>(clamp(floor(v + vec4<f32>(0.5)), vec4<f32>(0.0), vec4<f32>(255.0))));
  outPx[u32(y * p.W + x)] = r.x | (r.y << 8u) | (r.z << 16u) | (r.w << 24u);
}
`;function bt(a){return typeof a.data>"u"}class Z{constructor(t){this.device=t,t.lost.then(()=>{this.lost=!0})}pipelines=new Map;lost=!1;static async create(){try{if(typeof navigator>"u"||!navigator.gpu)return null;const t=await ut();if(!t)return null;const r=await t.requestDevice();return new Z(r)}catch{return null}}get isLost(){return this.lost}dispose(){this.lost=!0,this.pipelines.clear(),this.device.destroy()}buffer(t){return this.device.createBuffer({size:Math.max(16,t),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST})}pipeline(t,r){let e=this.pipelines.get(t);return e||(e=this.device.createComputePipeline({layout:"auto",compute:{module:this.device.createShaderModule({code:r}),entryPoint:"main"}}),this.pipelines.set(t,e)),e}uniform(t,r,e){const i=new ArrayBuffer(Math.max(16,t.length*4)),s=new DataView(i);for(let o=0;o<t.length;o++){const n=r[o]??0;t[o]==="f"?s.setFloat32(o*4,n,!0):t[o]==="u"?s.setUint32(o*4,n>>>0,!0):s.setInt32(o*4,n,!0)}const c=this.device.createBuffer({size:i.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return this.device.queue.writeBuffer(c,0,i),e.push(c),c}dispatch(t,r,e,i,s,c,o,n,l){const f=this.pipeline(r,e),p=[{binding:0,resource:{buffer:this.uniform(i,s,l)}}];c.forEach((d,g)=>{p.push({binding:g+1,resource:"createView"in d?d.createView():{buffer:d}})});const u=this.device.createBindGroup({layout:f.getBindGroupLayout(0),entries:p}),h=t.beginComputePass();h.setPipeline(f),h.setBindGroup(0,u),h.dispatchWorkgroups(Math.ceil(o/8),Math.ceil(n/8)),h.end()}upload(t,r,e){const i=this.device.createTexture({size:{width:r,height:e},format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});if(bt(t))this.device.queue.copyExternalImageToTexture({source:t},{texture:i},{width:r,height:e});else{const s=new Uint8Array(t.data.buffer,t.data.byteOffset,t.data.byteLength);this.device.queue.writeTexture({texture:i},s,{bytesPerRow:r*4,rowsPerImage:e},{width:r,height:e})}return i}prepare(t,r,e,i,s){const c=it(e,i,s),o=Math.ceil(e/c),n=Math.ceil(i/c),l=ct(o,n,s.levels),f=this.upload(t,e,i),p=this.upload(r,e,i),u=[],h=[],d=this.device.createCommandEncoder(),g=[[o,n]];for(let x=1;x<l;x++)g.push([Math.max(1,Math.ceil(g[x-1][0]/2)),Math.max(1,Math.ceil(g[x-1][1]/2))]);const m=x=>{const w=this.buffer(g[x][0]*g[x][1]*4);return h.push(w),w},U=x=>{const w=[m(0)];this.dispatch(d,"luma",lt,"uuuuuuuu",[o,n,c,e,i],[x,w[0]],o,n,u);for(let v=1;v<l;v++)w.push(m(v)),this.dispatch(d,"halve",pt,"uuuu",[g[v-1][0],g[v-1][1],g[v][0],g[v][1]],[w[v-1],w[v]],g[v][0],g[v][1],u);return w.map((v,C)=>{const _=m(C);return this.dispatch(d,"norm",dt,"iiii",[g[C][0],g[C][1],y.normRadius],[v,_],g[C][0],g[C][1],u),_})},$=U(f),T=U(p),L=(x,w)=>{const[v,C]=g[l-1];let _=this.buffer(v*C*8);h.push(_);for(let A=l-1;A>=0;A--){const[B,M]=g[A];if(A<l-1){const G=this.buffer(B*M*8);h.push(G);const[nt,ot]=g[A+1];this.dispatch(d,"up",ht,"iiii",[nt,ot,B,M],[_,G],B,M,u),_=G}const H=this.buffer(B*M*20);h.push(H);for(let G=0;G<s.iterations;G++)this.dispatch(d,"prod",gt,"iiii",[B,M],[x[A],w[A],_,H],B,M,u),this.dispatch(d,"solve",yt,"iiii",[B,M,s.radius],[H,_],B,M,u);const W=this.buffer(B*M*8);h.push(W),this.dispatch(d,"median",xt,"iiii",[B,M],[_,W],B,M,u),_=W}return _},E=L($,T),P=L(T,$),z=(x,w,v,C)=>{const _=this.buffer(o*n*4),A=this.buffer(o*n*4);h.push(_,A),this.dispatch(d,"merr",wt,"iiii",[o,n],[x,w,v,_],o,n,u),this.dispatch(d,"mconf",mt,"iiii",[o,n,y.matchRadius],[_,A],o,n,u);const B=this.buffer(o*n*4);return this.dispatch(d,"cons",vt,"iiii",[o,n],[v,C,A,B],o,n,u),B},F=z($[0],T[0],E,P),R=z(T[0],$[0],P,E);this.device.queue.submit([d.finish()]);for(const x of[...h.filter(w=>w!==E&&w!==P),...u])x.destroy();return{width:e,height:i,fw:o,fh:n,factor:c,texA:f,texB:p,flowAB:E,flowBA:P,confAB:F,confBA:R,destroy:()=>{f.destroy(),p.destroy(),E.destroy(),P.destroy(),F.destroy(),R.destroy()}}}async readFlow(t){const r=t,e=r.fw*r.fh,i=[[r.flowAB,e*8],[r.flowBA,e*8],[r.confAB,e*4],[r.confBA,e*4]],s=i.map(([,n])=>this.device.createBuffer({size:Math.max(16,n),usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST})),c=this.device.createCommandEncoder();i.forEach(([n,l],f)=>c.copyBufferToBuffer(n,0,s[f],0,l)),this.device.queue.submit([c.finish()]);const o=[];for(let n=0;n<s.length;n++)await s[n].mapAsync(GPUMapMode.READ),o.push(new Float32Array(s[n].getMappedRange().slice(0,i[n][1]))),s[n].unmap(),s[n].destroy();return{width:r.fw,height:r.fh,ab:o[0],ba:o[1],confAB:o[2],confBA:o[3]}}uploadFields(t,r,e,i){const s=f=>{const p=this.buffer(f.byteLength);return this.device.queue.writeBuffer(p,0,f.buffer,f.byteOffset,f.byteLength),p},c=s(i.ab),o=s(i.ba),n=s(i.confAB),l=s(i.confBA);return{fw:t,fh:r,factor:e,flowAB:c,flowBA:o,confAB:n,confBA:l,destroy:()=>{c.destroy(),o.destroy(),n.destroy(),l.destroy()}}}async synthesizeWith(t,r,e,i,s,c){const o=t,n=this.upload(r,i,s),l=this.upload(e,i,s),f=i*s*4,p=this.buffer(f),u=this.device.createBuffer({size:f,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),h=[],d=this.device.createCommandEncoder();this.dispatch(d,"synth",J,"iiiiffff",[i,s,o.fw,o.fh,o.factor,c],[n,l,o.flowAB,o.flowBA,o.confAB,o.confBA,p],i,s,h),d.copyBufferToBuffer(p,0,u,0,f),this.device.queue.submit([d.finish()]),await u.mapAsync(GPUMapMode.READ);const g=new Uint8ClampedArray(f);g.set(new Uint8Array(u.getMappedRange())),u.unmap(),u.destroy(),p.destroy(),n.destroy(),l.destroy();for(const m of h)m.destroy();return g}async synthesize(t,r){const e=t,i=e.width*e.height*4,s=this.buffer(i),c=this.device.createBuffer({size:i,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),o=[],n=this.device.createCommandEncoder();this.dispatch(n,"synth",J,"iiiiffff",[e.width,e.height,e.fw,e.fh,e.factor,r],[e.texA,e.texB,e.flowAB,e.flowBA,e.confAB,e.confBA,s],e.width,e.height,o),n.copyBufferToBuffer(s,0,c,0,i),this.device.queue.submit([n.finish()]),await c.mapAsync(GPUMapMode.READ);const l=new Uint8ClampedArray(i);l.set(new Uint8Array(c.getMappedRange())),c.unmap(),c.destroy(),s.destroy();for(const f of o)f.destroy();return l}}function _t(a,t,r,e){if(a.width!==t.width||a.height!==t.height)throw new Error("Frame Blending needs frames of the same size");const i=a.width*a.height*4,s=e??new Uint8ClampedArray(i),c=Math.min(1,Math.max(0,r)),o=1-c,n=a.data,l=t.data;for(let f=0;f<i;f++)s[f]=Math.round(n[f]*o+l[f]*c);return s}class K{constructor(t,r){this.budgetBytes=t,this.onEvict=r}map=new Map;total=0;hits=0;misses=0;get size(){return this.map.size}get bytes(){return this.total}get(t){const r=this.map.get(t);if(!r){this.misses++;return}return this.hits++,this.map.delete(t),this.map.set(t,r),r.value}has(t){return this.map.has(t)}set(t,r,e){const i=this.map.get(t);for(i&&(this.total-=i.bytes,i.value!==r&&this.onEvict?.(i.value),this.map.delete(t)),this.map.set(t,{value:r,bytes:e}),this.total+=e;this.total>this.budgetBytes&&this.map.size>1;){const s=this.map.keys().next().value,c=this.map.get(s);this.map.delete(s),this.total-=c.bytes,this.onEvict?.(c.value)}}clear(){for(const t of this.map.values())this.onEvict?.(t.value);this.map.clear(),this.total=0}}const Q={maxDim:128,levels:4,iterations:3,radius:3},Bt={correlation:.6,confidence:.45,warpedError:.05,histogram:.25,strongCorrelation:.25,strongConfidence:.3,minContrast:.008},q=32,At=64,j=.375,O=1e-6;function tt(a){let t=a;for(;Math.max(t.width,t.height)>At;){const r=Math.ceil(t.width/2),e=Math.ceil(t.height/2),i=new Float32Array(r*e);for(let s=0;s<e;s++)for(let c=0;c<r;c++){const o=Math.min(t.width-1,2*c+1),n=Math.min(t.height-1,2*s+1);i[s*r+c]=(t.data[2*s*t.width+2*c]+t.data[2*s*t.width+o]+t.data[n*t.width+2*c]+t.data[n*t.width+o])/4}t={data:i,width:r,height:e}}return t}function Mt(a,t){const r=tt(a),e=tt(t),i=r.width,s=r.height,c=Math.max(1,Math.floor(i*j)),o=Math.max(1,Math.floor(s*j));let n=-1,l=!1;for(let f=-o;f<=o;f++)for(let p=-c;p<=c;p++){const u=Math.max(0,-p),h=Math.min(i,i-p),d=Math.max(0,-f),g=Math.min(s,s-f),m=(h-u)*(g-d);if(m<=0)continue;let U=0,$=0,T=0,L=0,E=0;for(let R=d;R<g;R++)for(let k=u;k<h;k++){const x=r.data[R*i+k],w=e.data[(R+f)*i+k+p];U+=x,$+=w,T+=x*x,L+=w*w,E+=x*w}const P=T/m-U/m*(U/m),z=L/m-$/m*($/m);(P>O||z>O)&&(l=!0);const F=P>O&&z>O?(E/m-U/m*($/m))/Math.sqrt(P*z):0;F>n&&(n=F)}return l?n:1}function et(a){let t=0,r=0;for(let i=0;i<a.length;i++)t+=a[i],r+=a[i]*a[i];const e=a.length||1;return Math.sqrt(Math.max(0,r/e-t/e*(t/e)))}function rt(a){const t=new Float64Array(q);for(let e=0;e<a.length;e++)t[Math.min(q-1,Math.max(0,Math.floor(a[e]*q)))]++;const r=a.length||1;for(let e=0;e<q;e++)t[e]/=r;return t}function $t(a,t,r){const e=Math.min(a.width-1,Math.max(0,t)),i=Math.min(a.height-1,Math.max(0,r)),s=Math.floor(e),c=Math.floor(i),o=Math.min(a.width-1,s+1),n=Math.min(a.height-1,c+1),l=e-s,f=i-c,p=a.data,u=a.width,h=p[c*u+s]*(1-l)+p[c*u+o]*l,d=p[n*u+s]*(1-l)+p[n*u+o]*l;return h*(1-f)+d*f}function Pt(a,t){const r=it(a.width,a.height,Q),e=V(a,r),i=V(t,r),s=rt(e.data),c=rt(i.data);let o=0;for(let u=0;u<q;u++)o+=Math.abs(s[u]-c[u]);const n=at(a,t,Q),l=n.width*n.height;let f=0,p=0;for(let u=0;u<l;u++){f+=n.confAB[u]+n.confBA[u];const h=u%n.width,d=(u-h)/n.width;p+=Math.abs(e.data[u]-$t(i,h+n.ab[u*2],d+n.ab[u*2+1]))}return{correlation:Mt(e,i),histogramDistance:o/2,meanConfidence:f/(2*l),warpedError:p/l,contrast:Math.min(et(e.data),et(i.data))}}function Ct(a){const t=Bt;if(a.contrast<t.minContrast)return!1;const r=a.correlation<=t.strongCorrelation&&a.meanConfidence<=t.strongConfidence;return a.correlation<=t.correlation&&a.meanConfidence<=t.confidence&&(a.warpedError>=t.warpedError||a.histogramDistance>=t.histogram||r)}function St(a,t){if(a.width!==t.width||a.height!==t.height)return{isCut:!0,correlation:0,histogramDistance:1,meanConfidence:0,warpedError:1,contrast:1};const r=Pt(a,t);return{...r,isCut:Ct(r)}}const Et=192*1024*1024,Ut=96*1024*1024,Tt=a=>typeof a.data<"u";function st(a){const r=new OffscreenCanvas(a.width,a.height).getContext("2d",{willReadFrequently:!0});if(!r)throw new Error("2D canvas unavailable");r.drawImage(a,0,0);const e=r.getImageData(0,0,a.width,a.height);return{width:a.width,height:a.height,data:e.data}}async function Rt(a){const t=new ImageData(new Uint8ClampedArray(a.data),a.width,a.height);return createImageBitmap(t)}class zt{frames=new K(Et);sources=new K(Ut);flows=new K(48*1024*1024,t=>{t.kind==="gpu"&&t.pair.destroy()});cuts=new Map;gpu=null;gpuProbe=null;backend="auto";stats={frameHits:0,frameMisses:0,flowHits:0,flowMisses:0,gpuFrames:0,cpuFrames:0,blendFrames:0,cutFrames:0,cutChecks:0,lastComputeMs:0};inflight=new Map;setBackend(t){t!==this.backend&&(this.backend=t,this.flows.clear(),this.frames.clear())}getBackend(){return this.backend}clear(){this.frames.clear(),this.sources.clear(),this.flows.clear(),this.cuts.clear()}isCached(t,r,e){return this.frames.has(this.frameKey(t,r,e))}frameKey(t,r,e){const i=t.mode==="opticalFlow"?X(N(t.quality)):"-",s=Math.round(t.plan.t*1e3);return`${t.sourceKey}|${t.plan.frameBefore}|${t.plan.frameAfter}|${s}|${t.mode}|${i}|${r}x${e}`}pairKey(t,r,e,i){return`${t.sourceKey}|${t.plan.frameBefore}|${t.plan.frameAfter}|${X(N(t.quality))}|${r}x${e}|${i}`}async gpuInstance(){return this.backend==="cpu"?null:(this.gpu?.isLost&&(this.gpu=null,this.gpuProbe=null,this.flows.clear()),this.gpuProbe||(this.gpuProbe=Z.create().then(t=>{this.gpu=t})),await this.gpuProbe,this.gpu)}async source(t,r,e){const i=`${t.sourceKey}|${e}`,s=this.sources.get(i);if(s)return{rgba:s,raw:s};const c=await t.loadFrame(r);if(!c)return{rgba:null,raw:null};const o=Tt(c)?c:st(c);return this.sources.set(i,o,o.data.byteLength),{rgba:o,raw:c}}async render(t){if(!t.plan.needsInterpolation)return null;const r=`${t.sourceKey}|${t.plan.frameBefore}|${t.plan.frameAfter}|${Math.round(t.plan.t*1e3)}|${t.mode}|${t.quality??"medium"}`,e=this.inflight.get(r);if(e)return e;const i=this.renderUncached(t).finally(()=>this.inflight.delete(r));return this.inflight.set(r,i),i}async renderUncached(t){const{plan:r}=t,e=await this.source(t,r.timeBefore,r.frameBefore);if(!e.rgba)return null;const i=e.rgba.width,s=e.rgba.height,c=this.frameKey(t,i,s),o=this.frames.get(c);if(o)return this.stats.frameHits++,{...o,path:t.mode==="frameBlending"?"blend":"cpu",cacheHit:!0};this.stats.frameMisses++;const n=await this.source(t,r.timeAfter,r.frameAfter);if(!n.rgba||n.rgba.width!==i||n.rgba.height!==s)return null;const l=typeof performance<"u"?performance.now():Date.now();let f;if(this.isCut(t,e.rgba,n.rgba)){const u=r.t<.5?e.rgba:n.rgba;f={data:new Uint8ClampedArray(u.data),path:"cut"},this.stats.cutFrames++}else t.mode==="frameBlending"?(f={data:_t(e.rgba,n.rgba,r.t),path:"blend"},this.stats.blendFrames++):f=await this.opticalFlow(t,e,n,i,s);this.stats.lastComputeMs=(typeof performance<"u"?performance.now():Date.now())-l;const p={width:i,height:s,data:f.data};return this.frames.set(c,p,f.data.byteLength),{...p,path:f.path,cacheHit:!1}}isCut(t,r,e){const i=`${t.sourceKey}|${t.plan.frameBefore}|${t.plan.frameAfter}|${r.width}x${r.height}`;let s=this.cuts.get(i);return s===void 0&&(s=St(r,e).isCut,this.stats.cutChecks++,this.cuts.size>=4096&&this.cuts.clear(),this.cuts.set(i,s)),s}async opticalFlow(t,r,e,i,s){const c=N(t.quality),o=r.rgba,n=e.rgba,l=await this.gpuInstance();if(l&&this.backend!=="cpu")try{const h=this.pairKey(t,i,s,"gpu");let d=this.flows.get(h);if(d?.kind!=="gpu"){this.stats.flowMisses++;const m=l.prepare(o,n,i,s,c);d={kind:"gpu",width:i,height:s,pair:m},this.flows.set(h,d,i*s*8)}else this.stats.flowHits++;const g=await l.synthesize(d.pair,t.plan.t);return this.stats.gpuFrames++,{data:g,path:"gpu"}}catch(h){if(this.backend==="gpu")throw h;this.gpu?.dispose(),this.gpu=null,this.gpuProbe=Promise.resolve(),this.flows.clear()}if(this.backend==="gpu")throw new Error("WebGPU compute is not available");const f=this.pairKey(t,i,s,"cpu");let p=this.flows.get(f);p?.kind!=="cpu"?(this.stats.flowMisses++,p={kind:"cpu",a:o,b:n,flow:at(o,n,c)},this.flows.set(f,p,p.flow.ab.byteLength*3)):this.stats.flowHits++;const u=ft(p.a,p.b,p.flow,t.plan.t);return this.stats.cpuFrames++,{data:u,path:"cpu"}}}let Y=null;function Gt(){return Y||(Y=new zt),Y}const qt=Object.freeze(Object.defineProperty({__proto__:null,bitmapToRGBA:st,getTimeInterpolator:Gt,rgbaToBitmap:Rt},Symbol.toStringTag,{value:"Module"}));export{Z as G,Gt as g,qt as r};
