import{P as gt}from"./pro-effect-prelude-D3K9Tyw0.js";import{n as ct,s as st,t as Et,v as Pt,x as At,y as It,z as lt,A as it,B as ut,C as kt,D as Ct,E as St,F as Tt}from"./pro-effects-BvHwRSha.js";import"./split-edit-DV71hooZ.js";const I=`${gt}
const float PI = 3.141592653589793;
const float DEG = 0.017453292519943295;

// Pixel rectangle (x, y, w, h) of an eye; layout 0 mono, 1 over/under, 2 side by side.
vec4 eyeRect(float lay, float eye) {
  vec2 R = u_resolution;
  if (lay < 0.5) return vec4(0.0, 0.0, R.x, R.y);
  if (lay < 1.5) {
    float h = floor(R.y * 0.5);
    return eye < 0.5 ? vec4(0.0, 0.0, R.x, h) : vec4(0.0, h, R.x, R.y - h);
  }
  float w = floor(R.x * 0.5);
  return eye < 0.5 ? vec4(0.0, 0.0, w, R.y) : vec4(w, 0.0, R.x - w, R.y);
}
float eyeOf(float lay, vec2 p) {
  vec2 R = u_resolution;
  if (lay < 0.5) return 0.0;
  if (lay < 1.5) return p.y >= floor(R.y * 0.5) ? 1.0 : 0.0;
  return p.x >= floor(R.x * 0.5) ? 1.0 : 0.0;
}
vec4 texelAt(vec2 ip) { return texture(u_input, toUv(ip)); }

// Bilinear sample of an eye image at normalised (u, v): wrap in x, clamp in y.
vec4 sampleEq(vec4 r, vec2 uv) {
  float sx = uv.x * r.z - 0.5;
  float sy = uv.y * r.w - 0.5;
  float x0 = floor(sx);
  float y0 = floor(sy);
  float tx = sx - x0;
  float ty = sy - y0;
  float xa = mod(x0, r.z) + r.x;
  float xb = mod(x0 + 1.0, r.z) + r.x;
  float ya = clamp(y0, 0.0, r.w - 1.0) + r.y;
  float yb = clamp(y0 + 1.0, 0.0, r.w - 1.0) + r.y;
  vec4 a = texelAt(vec2(xa, ya));
  vec4 b = texelAt(vec2(xb, ya));
  vec4 c = texelAt(vec2(xa, yb));
  vec4 d = texelAt(vec2(xb, yb));
  return mix(mix(a, b, tx), mix(c, d, tx), ty);
}
// Same with colour weighted by alpha.
vec4 sampleEqP(vec4 r, vec2 uv) {
  float sx = uv.x * r.z - 0.5;
  float sy = uv.y * r.w - 0.5;
  float x0 = floor(sx);
  float y0 = floor(sy);
  float tx = sx - x0;
  float ty = sy - y0;
  float xa = mod(x0, r.z) + r.x;
  float xb = mod(x0 + 1.0, r.z) + r.x;
  float ya = clamp(y0, 0.0, r.w - 1.0) + r.y;
  float yb = clamp(y0 + 1.0, 0.0, r.w - 1.0) + r.y;
  vec4 t0 = texelAt(vec2(xa, ya));
  vec4 t1 = texelAt(vec2(xb, ya));
  vec4 t2 = texelAt(vec2(xa, yb));
  vec4 t3 = texelAt(vec2(xb, yb));
  float w0 = (1.0 - tx) * (1.0 - ty) * t0.a;
  float w1 = tx * (1.0 - ty) * t1.a;
  float w2 = (1.0 - tx) * ty * t2.a;
  float w3 = tx * ty * t3.a;
  float a = w0 + w1 + w2 + w3;
  vec3 rgb = (t0.rgb * w0 + t1.rgb * w1 + t2.rgb * w2 + t3.rgb * w3);
  return vec4(a > 0.0 ? rgb / a : vec3(0.0), a);
}
// Pixel-unit sample with seam wrap and reflection over the poles.
vec4 sampleSphere(vec4 r, vec2 pix) {
  float x = pix.x;
  float period = r.w * 2.0;
  float y = mod(pix.y + 0.5, period);
  if (y >= r.w) {
    y = period - y;
    x += r.z * 0.5;
  }
  y -= 0.5;
  return sampleEq(r, vec2((x + 0.5) / r.z, (y + 0.5) / r.w));
}
vec3 dirFromUv(vec2 uv) {
  float lon = (uv.x - 0.5) * 2.0 * PI;
  float lat = (0.5 - uv.y) * PI;
  float cl = cos(lat);
  return vec3(cl * sin(lon), sin(lat), cl * cos(lon));
}
vec2 uvFromDir(vec3 d) {
  float lon = (abs(d.x) + abs(d.z) < 1e-9) ? 0.0 : atan(d.x, d.z);
  return vec2(0.5 + lon / (2.0 * PI), 0.5 - asin(clamp(d.y, -1.0, 1.0)) / PI);
}
`,X=`
uniform float u_m0; uniform float u_m1; uniform float u_m2;
uniform float u_m3; uniform float u_m4; uniform float u_m5;
uniform float u_m6; uniform float u_m7; uniform float u_m8;
// Row-major uniforms into a column-major mat3.
mat3 vrMatrix() { return mat3(u_m0, u_m3, u_m6, u_m1, u_m4, u_m7, u_m2, u_m5, u_m8); }
`,Ut=`${I}${X}
uniform float u_layout;
void main() {
  vec2 p = pxPos();
  float eye = eyeOf(u_layout, p);
  vec4 r = eyeRect(u_layout, eye);
  vec2 uv = (p - r.xy + 0.5) / r.zw;
  vec3 s = vrMatrix() * dirFromUv(uv);
  vec4 c = sampleEq(r, uvFromDir(s));
  fragColor = emit(c.rgb, c.a);
}
`,zt=`${I}${X}
uniform float u_layout;
uniform float u_projection;
uniform float u_fov;
uniform float u_aspect;
void main() {
  vec2 p = pxPos();
  vec2 R = u_resolution;
  vec4 rect;
  if (R.x / R.y >= u_aspect) {
    float w = R.y * u_aspect;
    rect = vec4((R.x - w) * 0.5, 0.0, w, R.y);
  } else {
    float h = R.x / u_aspect;
    rect = vec4(0.0, (R.y - h) * 0.5, R.x, h);
  }
  float s = (p.x + 0.5 - rect.x) / rect.z;
  float t = (p.y + 0.5 - rect.y) / rect.w;
  if (s < 0.0 || s > 1.0 || t < 0.0 || t > 1.0) { fragColor = vec4(0.0); return; }
  float asp = rect.z / rect.w;
  vec3 vd;
  if (u_projection < 0.5) {
    float k = tan(u_fov * DEG * 0.5);
    vd = normalize(vec3((s * 2.0 - 1.0) * k, (1.0 - t * 2.0) * (k / asp), 1.0));
  } else if (u_projection < 1.5) {
    float k = 2.0 * tan(u_fov * DEG * 0.25);
    float x = (s * 2.0 - 1.0) * k;
    float y = (1.0 - t * 2.0) * (k / asp);
    float r2 = x * x + y * y;
    float d = 4.0 + r2;
    vd = vec3(4.0 * x / d, 4.0 * y / d, (4.0 - r2) / d);
  } else {
    float x = s * 2.0 - 1.0;
    float y = (1.0 - t * 2.0) / asp;
    float rr = length(vec2(x, y));
    if (rr > 1.0) { fragColor = vec4(0.0); return; }
    float theta = rr * (u_fov * DEG * 0.5);
    float inv = rr > 1e-9 ? sin(theta) / rr : 0.0;
    vd = vec3(x * inv, y * inv, cos(theta));
  }
  vec4 src = eyeRect(u_layout, 0.0);
  vec4 c = sampleEq(src, uvFromDir(vrMatrix() * vd));
  fragColor = emit(c.rgb, c.a);
}
`,Dt=`${I}
uniform float u_layout;
uniform float u_degrees;
void main() {
  vec2 p = pxPos();
  float eye = eyeOf(u_layout, p);
  vec4 r = eyeRect(u_layout, eye);
  vec2 lp = p - r.xy;
  float radius = u_degrees / 360.0 * r.z;
  float count = min(64.0, max(16.0, ceil(radius * 2.0) + 8.0));
  float lat = (0.5 - (lp.y + 0.5) / r.w) * PI;
  float hs = 1.0 / max(cos(lat), 0.05);
  vec4 acc = vec4(0.0);
  for (int i = 0; i < 64; i++) {
    if (float(i) >= count) break;
    float rho = radius * sqrt((float(i) + 0.5) / count);
    float th = float(i) * 2.399963229728653;
    acc += sampleSphere(r, lp + vec2(rho * cos(th) * hs, rho * sin(th)));
  }
  vec4 c = acc / count;
  fragColor = emit(c.rgb, c.a);
}
`,Ot=`${I}${X}
uniform float u_kTan;
void main() {
  vec2 p = pxPos();
  vec2 R = u_resolution;
  vec3 d = vrMatrix() * dirFromUv((p + 0.5) / R);
  if (d.z <= 1e-6) { fragColor = vec4(0.0); return; }
  float asp = R.x / R.y;
  float s = 0.5 + d.x / d.z / (2.0 * u_kTan);
  float t = 0.5 - (d.y / d.z) / (2.0 * (u_kTan / asp));
  if (s < 0.0 || s > 1.0 || t < 0.0 || t > 1.0) { fragColor = vec4(0.0); return; }
  float edge = 0.5 / R.x;
  s = clamp(s, edge, 1.0 - edge);
  vec4 c = sampleEqP(vec4(0.0, 0.0, R.x, R.y), vec2(s, t));
  fragColor = emit(c.rgb, c.a);
}
`,Gt={"vr-rotate-sphere":Ut,"vr-projection":zt,"vr-blur":Dt,"vr-plane-to-sphere":Ot},K=`
  vec2 p = pxPos();
  float eye = eyeOf(u_layout, p);
  vec4 r = eyeRect(u_layout, eye);
  vec2 lp = p - r.xy;
  float radius = u_degrees / 360.0 * r.z;
  float count = min(64.0, max(16.0, ceil(radius * 2.0) + 8.0));
  float lat = (0.5 - (lp.y + 0.5) / r.w) * PI;
  float hs = 1.0 / max(cos(lat), 0.05);
`,Ft=`${I}
uniform float u_layout;
uniform float u_degrees;
uniform float u_k;
void main() {${K}
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 64; i++) {
    if (float(i) >= count) break;
    float rho = radius * sqrt((float(i) + 0.5) / count);
    float th = float(i) * 2.399963229728653;
    acc += sampleSphere(r, lp + vec2(rho * cos(th) * hs, rho * sin(th))).rgb;
  }
  vec4 c = texelAt(p);
  fragColor = emit(c.rgb + u_k * (c.rgb - acc / count), c.a);
}
`,Vt=`${I}
uniform float u_layout;
uniform float u_degrees;
uniform float u_thr;
uniform float u_boost;
uniform float u_tintR;
uniform float u_tintG;
uniform float u_tintB;
void main() {${K}
  float range = max(1.0 - u_thr, 0.001);
  vec3 acc = vec3(0.0);
  float ws = 0.0;
  for (int i = 0; i < 64; i++) {
    if (float(i) >= count) break;
    float rho = radius * sqrt((float(i) + 0.5) / count);
    float th = float(i) * 2.399963229728653;
    vec4 s = sampleSphere(r, lp + vec2(rho * cos(th) * hs, rho * sin(th)));
    float l = luma(s.rgb);
    float ex = l > u_thr ? (l - u_thr) / range : 0.0;
    float w = exp(-2.0 * (float(i) + 0.5) / count);
    acc += w * ex * s.a * s.rgb;
    ws += w;
  }
  vec4 c = texelAt(p);
  fragColor = emit(c.rgb + u_boost * vec3(u_tintR, u_tintG, u_tintB) * (acc / ws), c.a);
}
`,Lt=`${I}${X}
uniform float u_layout;
uniform float u_scale;
// Direction whose angle from the view axis (matrix: view -> world) is scaled by 1 + k w (w fades behind the axis).
vec3 aberrate(vec3 d, float k) {
  mat3 R = vrMatrix();
  vec3 v = transpose(R) * d;
  float sinT = length(v.xy);
  float theta = atan(sinT, v.z);
  float f = 1.0 + (v.z < 0.0 ? k * sinT * sinT : k);
  float t2 = theta * f;
  float ratio = sinT > 1e-9 ? sin(t2) / sinT : f;
  return R * vec3(v.xy * ratio, cos(t2));
}
void main() {
  vec2 p = pxPos();
  float eye = eyeOf(u_layout, p);
  vec4 r = eyeRect(u_layout, eye);
  vec2 uv = (p - r.xy + 0.5) / r.zw;
  vec3 d = dirFromUv(uv);
  vec4 a = sampleEq(r, uvFromDir(aberrate(d, u_scale)));
  vec4 b = sampleEq(r, uvFromDir(d));
  vec4 c = sampleEq(r, uvFromDir(aberrate(d, -u_scale)));
  fragColor = emit(vec3(a.r, b.g, c.b), (a.a + b.a + c.a) / 3.0);
}
`,$t=`${I}
uniform float u_layout;
uniform float u_k;
uniform float u_seed;
uniform float u_frame;
float hashU(int a, int b, int c) {
  uint h = uint(a) * 374761393u + uint(b) * 668265263u;
  h += uint(c) * 2147483647u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  h ^= (h >> 16u);
  return float(h) / 4294967296.0;
}
void main() {
  vec2 p = pxPos();
  float eye = eyeOf(u_layout, p);
  vec4 r = eyeRect(u_layout, eye);
  vec2 lp = p - r.xy;
  int seed = int(u_seed);
  int frame = int(u_frame);
  int y = int(lp.y);
  // 16 bands of latitude over the eye height (rounded half up like Math.round).
  float rows = max(1.0, floor(r.w / 16.0 + 0.5));
  int band = int(floor(lp.y / rows));
  float k = u_k;
  float shift = 0.0;
  if (hashU(seed, frame, band * 4 + 1) < 0.1 + 0.5 * k) {
    shift = rnd((hashU(seed, frame, band * 4) * 2.0 - 1.0) * k * 0.2 * r.z);
  }
  if (hashU(seed + 10007, frame, y * 4 + 2) < 0.3 * k) {
    shift += rnd((hashU(seed + 10007, frame, y * 4 + 3) * 2.0 - 1.0) * k * 0.02 * r.z);
  }
  float split = shift != 0.0 ? rnd(k * 0.01 * r.z * (0.5 + hashU(seed, frame, band * 4 + 2))) : 0.0;
  if (shift == 0.0 && split == 0.0) {
    vec4 c0 = texelAt(p);
    fragColor = emit(c0.rgb, c0.a);
    return;
  }
  float x = lp.x;
  vec4 cr = texelAt(vec2(r.x + mod(x - shift - split, r.z), p.y));
  vec4 cg = texelAt(vec2(r.x + mod(x - shift, r.z), p.y));
  vec4 cb = texelAt(vec2(r.x + mod(x - shift + split, r.z), p.y));
  fragColor = emit(vec3(cr.r, cg.g, cb.b), cg.a);
}
`,qt=`${I}
uniform float u_layout;
uniform float u_degrees;
uniform float u_sigma;
void main() {${K}
  vec4 c = texelAt(p);
  float inv = 1.0 / (2.0 * u_sigma * u_sigma);
  vec3 acc = c.rgb;
  float ws = 1.0;
  for (int i = 0; i < 64; i++) {
    if (float(i) >= count) break;
    float rho = radius * sqrt((float(i) + 0.5) / count);
    float th = float(i) * 2.399963229728653;
    vec3 s = sampleSphere(r, lp + vec2(rho * cos(th) * hs, rho * sin(th))).rgb;
    vec3 dd = s - c.rgb;
    float w = exp(-2.0 * (float(i) + 0.5) / count) * exp(-(dot(dd, dd) / 3.0) * inv);
    acc += w * s;
    ws += w;
  }
  fragColor = emit(acc / ws, c.a);
}
`,Nt={"vr-sharpen":Ft,"vr-glow":Vt,"vr-chromatic-aberrations":Lt,"vr-digital-glitch":$t,"vr-de-noise":qt},A=Math.PI/180,ft=Math.PI*2,jt=[1,0,0,0,1,0,0,0,1];function j(t,o){const r=[];for(let e=0;e<3;e++)for(let n=0;n<3;n++)r.push(t[e*3]*o[n]+t[e*3+1]*o[3+n]+t[e*3+2]*o[6+n]);return r}function Z(t){return[t[0],t[3],t[6],t[1],t[4],t[7],t[2],t[5],t[8]]}function B(t,o){return[t[0]*o[0]+t[1]*o[1]+t[2]*o[2],t[3]*o[0]+t[4]*o[1]+t[5]*o[2],t[6]*o[0]+t[7]*o[1]+t[8]*o[2]]}function vt(t){const o=Math.cos(t),r=Math.sin(t);return[o,0,r,0,1,0,-r,0,o]}function mt(t){const o=Math.cos(t),r=Math.sin(t);return[1,0,0,0,o,-r,0,r,o]}function ht(t){const o=Math.cos(t),r=Math.sin(t);return[o,-r,0,r,o,0,0,0,1]}function Bt(t,o,r){return j(ht(-r*A),j(mt(-o*A),vt(t*A)))}function H(t,o,r){return j(vt(t*A),j(mt(-o*A),ht(r*A)))}function yt(t,o){const r=(t-.5)*ft,e=(.5-o)*Math.PI,n=Math.cos(e);return[n*Math.sin(r),Math.sin(e),n*Math.cos(r)]}function V(t){const o=t[1]>1?1:t[1]<-1?-1:t[1];return{u:.5+Math.atan2(t[0],t[2])/ft,v:.5-Math.asin(o)/Math.PI}}function S(t,o,r,e){if(t==="over-under"){const n=Math.floor(e/2);return o===0?{x:0,y:0,w:r,h:n}:{x:0,y:n,w:r,h:e-n}}if(t==="side-by-side"){const n=Math.floor(r/2);return o===0?{x:0,y:0,w:n,h:e}:{x:n,y:0,w:r-n,h:e}}return{x:0,y:0,w:r,h:e}}function z(t,o,r,e,n,a){const s=e*r.w-.5,c=n*r.h-.5,l=Math.floor(s),i=Math.floor(c),f=s-l,u=c-i,v=(l%r.w+r.w)%r.w+r.x,m=((l+1)%r.w+r.w)%r.w+r.x,y=Math.min(r.h-1,Math.max(0,i))+r.y,h=Math.min(r.h-1,Math.max(0,i+1))+r.y,_=(y*o+v)*4,w=(y*o+m)*4,x=(h*o+v)*4,d=(h*o+m)*4;for(let M=0;M<4;M++){const b=t[_+M]*(1-f)+t[w+M]*f,g=t[x+M]*(1-f)+t[d+M]*f;a[M]=b*(1-u)+g*u}}function Ht(t,o,r,e,n,a){const s=e*r.w-.5,c=n*r.h-.5,l=Math.floor(s),i=Math.floor(c),f=s-l,u=c-i,v=[(l%r.w+r.w)%r.w+r.x,((l+1)%r.w+r.w)%r.w+r.x],m=[Math.min(r.h-1,Math.max(0,i))+r.y,Math.min(r.h-1,Math.max(0,i+1))+r.y],y=[(1-f)*(1-u),f*(1-u),(1-f)*u,f*u];let h=0,_=0,w=0,x=0;for(let d=0;d<4;d++){const M=(m[d>>1]*o+v[d&1])*4,b=t[M+3]*y[d];h+=t[M]*b,_+=t[M+1]*b,w+=t[M+2]*b,x+=b}a[0]=x>0?h/x:0,a[1]=x>0?_/x:0,a[2]=x>0?w/x:0,a[3]=x}function J(t,o,r,e,n,a){let s=e,c=n;const l=r.h*2;c=((c+.5)%l+l)%l;let i=!1;c>=r.h?(c=l-c,i=!0):c<0&&(c=-c,i=!0),c-=.5,i&&(s+=r.w/2);const f=(s+.5)/r.w,u=(c+.5)/r.h;z(t,o,r,f,u,a)}function Xt(t,o,r,e){const n=Math.tan(r*A/2),a=(t*2-1)*n,s=(1-o*2)*(n/e),c=Math.hypot(a,s,1);return[a/c,s/c,1/c]}function Jt(t,o,r,e){const n=2*Math.tan(r*A/4),a=(t*2-1)*n,s=(1-o*2)*(n/e),c=a*a+s*s,l=4+c;return[4*a/l,4*s/l,(4-c)/l]}function Yt(t,o,r,e){const n=t*2-1,a=(1-o*2)/e,s=Math.hypot(n,a);if(s>1)return null;const c=s*(r*A/2),l=Math.sin(c),i=s>1e-9?l/s:0;return[n*i,a*i,Math.cos(c)]}function Wt(t,o,r,e,n){return t==="stereographic"?Jt(o,r,e,n):t==="fisheye"?Yt(o,r,e,n):Xt(o,r,e,n)}const Zt=.05,R=(t,o)=>t[o],Kt=(t,o,r)=>t<o?o:t>r?r:t,xt=t=>{const o=t.layout;return o==="over-under"||o==="side-by-side"?o:"mono"};function Qt(t){return Math.min(It,Math.max(16,Math.ceil(t*2)+8))}const to=2.399963229728653;function oo(t,o){return t/360*o}const ro={rectilinear:"rectilinear",stereographic:"stereographic",fisheye:"fisheye"};function pt(t,o){return t==="rectilinear"?Math.min(o,170):o}function D(t,o){switch(t){case"vr-rotate-sphere":return Z(Bt(R(o,"pan"),R(o,"tilt"),R(o,"roll")));case"vr-projection":return H(R(o,"pan"),R(o,"tilt"),R(o,"roll"));case"vr-plane-to-sphere":return Z(H(R(o,"pan"),R(o,"tilt"),R(o,"roll")));case"vr-blur":return jt}}function Y(t,o,r){t[o]=Math.round(r[0]),t[o+1]=Math.round(r[1]),t[o+2]=Math.round(r[2]),t[o+3]=Math.round(r[3])}function Mt(t){return t==="mono"?1:2}function eo(t,o,r,e,n){const a=new Uint8ClampedArray(t),s=[0,0,0,0];for(let c=0;c<Mt(e);c++){const l=S(e,c,o,r),i=new Float64Array(l.w),f=new Float64Array(l.w);for(let u=0;u<l.w;u++){const v=((u+.5)/l.w-.5)*2*Math.PI;i[u]=Math.sin(v),f[u]=Math.cos(v)}for(let u=0;u<l.h;u++){const v=(.5-(u+.5)/l.h)*Math.PI,m=Math.cos(v),y=Math.sin(v);for(let h=0;h<l.w;h++){const _=m*i[h],w=m*f[h],x=n[0]*_+n[1]*y+n[2]*w,d=n[3]*_+n[4]*y+n[5]*w,M=n[6]*_+n[7]*y+n[8]*w,{u:b,v:g}=V([x,d,M]);z(a,o,l,b,g,s),Y(t,((l.y+u)*o+l.x+h)*4,s)}}}}function no(t,o,r,e,n,a,s,c){const l=new Uint8ClampedArray(t),i=S(e,0,o,r),f=At(o,r,s),u=f.w/f.h,v=[0,0,0,0];for(let m=0;m<r;m++)for(let y=0;y<o;y++){const h=(m*o+y)*4,_=(y+.5-f.x)/f.w,w=(m+.5-f.y)/f.h,x=_<0||_>1||w<0||w>1?null:Wt(n,_,w,a,u);if(!x){t[h]=t[h+1]=t[h+2]=t[h+3]=0;continue}const d=B(c,x),{u:M,v:b}=V(d);z(l,o,i,M,b,v),Y(t,h,v)}}function ao(t,o,r,e,n){const a=new Uint8ClampedArray(t),s=[0,0,0,0],c=[0,0,0,0];for(let l=0;l<Mt(e);l++){const i=S(e,l,o,r),f=oo(n,i.w),u=Qt(f);for(let v=0;v<i.h;v++){const m=(.5-(v+.5)/i.h)*Math.PI,y=1/Math.max(Math.cos(m),Zt);for(let h=0;h<i.w;h++){c[0]=c[1]=c[2]=c[3]=0;for(let _=0;_<u;_++){const w=f*Math.sqrt((_+.5)/u),x=_*to;J(a,o,i,h+w*Math.cos(x)*y,v+w*Math.sin(x),s),c[0]+=s[0],c[1]+=s[1],c[2]+=s[2],c[3]+=s[3]}Y(t,((i.y+v)*o+i.x+h)*4,[c[0]/u,c[1]/u,c[2]/u,c[3]/u])}}}}function co(t,o,r){if(t[2]<=1e-6)return null;const e=Math.tan(o*Math.PI/360),n=.5+t[0]/t[2]/(2*e),a=.5-t[1]/t[2]/(2*(e/r));return n<0||n>1||a<0||a>1?null:{s:n,t:a}}function so(t,o,r,e,n){const a=new Uint8ClampedArray(t),s={x:0,y:0,w:o,h:r},c=o/r,l=[0,0,0,0];for(let i=0;i<r;i++)for(let f=0;f<o;f++){const u=(i*o+f)*4,v=B(n,yt((f+.5)/o,(i+.5)/r)),m=co(v,e,c);if(!m){t[u]=t[u+1]=t[u+2]=t[u+3]=0;continue}lo(a,o,s,m.s,m.t,l),Y(t,u,l)}}function lo(t,o,r,e,n,a){const s=.5/r.w;Ht(t,o,r,Kt(e,s,1-s),n,a)}function io(t,o,r,e,n){if(!Et(t))return!1;if(Pt(t,o))return!0;const a=ct(t,o),s=xt(a);switch(t){case"vr-rotate-sphere":eo(r,e,n,s,D(t,a));break;case"vr-projection":{const c=a.mode,l=ro[c];l&&no(r,e,n,s,l,pt(c,R(a,"fov")),R(a,"aspect"),D(t,a));break}case"vr-blur":ao(r,e,n,s,R(a,"radius"));break;case"vr-plane-to-sphere":so(r,e,n,R(a,"width"),D(t,a));break}return!0}const N=["m0","m1","m2","m3","m4","m5","m6","m7","m8"],uo={"vr-rotate-sphere":["layout",...N],"vr-projection":["layout","projection","fov","aspect",...N],"vr-blur":["layout","degrees"],"vr-plane-to-sphere":["kTan",...N]},W=t=>Object.fromEntries(N.map((o,r)=>[o,t[r]]));function fo(t,o){const r=ct(t,o),e=st[xt(r)];switch(t){case"vr-rotate-sphere":return{layout:e,...W(D(t,r))};case"vr-projection":{const n=r.mode;return{layout:e,projection:n==="stereographic"?1:n==="fisheye"?2:0,fov:pt(n,R(r,"fov")),aspect:R(r,"aspect"),...W(D(t,r))}}case"vr-blur":return{layout:e,degrees:R(r,"radius")};case"vr-plane-to-sphere":return{kTan:Math.tan(R(r,"width")*Math.PI/360),...W(D(t,r))}}}const Q=2.399963229728653,tt=.05,p=(t,o)=>t[o],_t=t=>{const o=t.layout;return o==="over-under"||o==="side-by-side"?o:"mono"};function ot(t){return Math.min(St,Math.max(16,Math.ceil(t*2)+8))}function rt(t,o){return t/360*o}function wt(t,o){return Math.exp(-2*(t+.5)/o)}function dt(t){return(3+t*.6)/255}function bt(t,o){return Math.floor(Math.max(0,Number.isFinite(t)?t:0)*Math.max(1,o)+1e-6)}function F(t,o,r){let e=Math.imul(t|0,374761393)+Math.imul(o|0,668265263)|0;return e=e+Math.imul(r|0,2147483647)|0,e=Math.imul(e^e>>>13,1274126177),e=e^e>>>16,Math.fround(e>>>0)/4294967296}function vo(t){return Math.max(1,Math.round(t/16))}const nt=10007;function mo(t,o,r,e,n,a){const s=vo(r),c=Math.floor(t/s);let l=0;F(n,a,c*4+1)<.1+.5*e&&(l=Math.round((F(n,a,c*4)*2-1)*e*.2*o)),F(n+nt,a,t*4+2)<.3*e&&(l+=Math.round((F(n+nt,a,t*4+3)*2-1)*e*.02*o));const i=l!==0?Math.round(e*.01*o*(.5+F(n,a,c*4+2))):0;return{shift:l,split:i}}function at(t,o,r,e){const n=B(r,t),a=Math.hypot(n[0],n[1]),s=Math.atan2(a,n[2]),c=1+(n[2]<0?e*a*a:e),l=s*c,i=a>1e-9?Math.sin(l)/a:c,f=B(o,[n[0]*i,n[1]*i,Math.cos(l)]);return[f[0],f[1],f[2]]}const L=t=>t==="mono"?1:2,ho=(t,o,r)=>.299*t+.587*o+.114*r,E=t=>Math.round(t<0?0:t>255?255:t);function yo(t,o,r,e,n,a){const s=new Uint8ClampedArray(t),c=[0,0,0,0],l=n/100*ut;for(let i=0;i<L(e);i++){const f=S(e,i,o,r),u=rt(a,f.w),v=ot(u);for(let m=0;m<f.h;m++){const y=(.5-(m+.5)/f.h)*Math.PI,h=1/Math.max(Math.cos(y),tt);for(let _=0;_<f.w;_++){let w=0,x=0,d=0;for(let b=0;b<v;b++){const g=u*Math.sqrt((b+.5)/v),P=b*Q;J(s,o,f,_+g*Math.cos(P)*h,m+g*Math.sin(P),c),w+=c[0],x+=c[1],d+=c[2]}const M=((f.y+m)*o+f.x+_)*4;t[M]=E(s[M]+l*(s[M]-w/v)),t[M+1]=E(s[M+1]+l*(s[M+1]-x/v)),t[M+2]=E(s[M+2]+l*(s[M+2]-d/v))}}}}function xo(t,o,r,e,n,a,s,c){const l=new Uint8ClampedArray(t),i=[0,0,0,0],f=Math.max(1-n,.001);for(let u=0;u<L(e);u++){const v=S(e,u,o,r),m=rt(a,v.w),y=ot(m);for(let h=0;h<v.h;h++){const _=(.5-(h+.5)/v.h)*Math.PI,w=1/Math.max(Math.cos(_),tt);for(let x=0;x<v.w;x++){let d=0,M=0,b=0,g=0;for(let k=0;k<y;k++){const T=m*Math.sqrt((k+.5)/y),C=k*Q;J(l,o,v,x+T*Math.cos(C)*w,h+T*Math.sin(C),i);const O=ho(i[0],i[1],i[2])/255,$=O>n?(O-n)/f:0,G=wt(k,y),U=G*$*(i[3]/255);d+=U*i[0],M+=U*i[1],b+=U*i[2],g+=G}const P=((v.y+h)*o+v.x+x)*4;t[P]=E(l[P]+s*c[0]*(d/g)),t[P+1]=E(l[P+1]+s*c[1]*(M/g)),t[P+2]=E(l[P+2]+s*c[2]*(b/g))}}}}function po(t,o,r,e,n,a){const s=new Uint8ClampedArray(t),c=Z(a),l=[0,0,0,0],i=[0,0,0,0],f=[0,0,0,0];for(let u=0;u<L(e);u++){const v=S(e,u,o,r);for(let m=0;m<v.h;m++)for(let y=0;y<v.w;y++){const h=yt((y+.5)/v.w,(m+.5)/v.h),_=V(at(h,a,c,n)),w=V(h),x=V(at(h,a,c,-n));z(s,o,v,_.u,_.v,l),z(s,o,v,w.u,w.v,i),z(s,o,v,x.u,x.v,f);const d=((v.y+m)*o+v.x+y)*4;t[d]=E(l[0]),t[d+1]=E(i[1]),t[d+2]=E(f[2]),t[d+3]=E((l[3]+i[3]+f[3])/3)}}}function Mo(t,o,r,e,n,a,s){const c=new Uint8ClampedArray(t);for(let l=0;l<L(e);l++){const i=S(e,l,o,r);for(let f=0;f<i.h;f++){const u=mo(f,i.w,i.h,n,a,s);if(u.shift===0&&u.split===0)continue;const v=(i.y+f)*o+i.x;for(let m=0;m<i.w;m++){const y=_=>(v+((m-u.shift+_)%i.w+i.w)%i.w)*4,h=(v+m)*4;t[h]=c[y(-u.split)],t[h+1]=c[y(0)+1],t[h+2]=c[y(u.split)+2],t[h+3]=c[y(0)+3]}}}}function _o(t,o,r,e,n,a){const s=new Uint8ClampedArray(t),c=[0,0,0,0],l=dt(n)*255,i=1/(2*l*l);for(let f=0;f<L(e);f++){const u=S(e,f,o,r),v=rt(a,u.w),m=ot(v);for(let y=0;y<u.h;y++){const h=(.5-(y+.5)/u.h)*Math.PI,_=1/Math.max(Math.cos(h),tt);for(let w=0;w<u.w;w++){const x=((u.y+y)*o+u.x+w)*4,d=s[x],M=s[x+1],b=s[x+2];let g=d,P=M,k=b,T=1;for(let C=0;C<m;C++){const O=v*Math.sqrt((C+.5)/m),$=C*Q;J(s,o,u,w+O*Math.cos($)*_,y+O*Math.sin($),c);const G=c[0]-d,U=c[1]-M,et=c[2]-b,q=wt(C,m)*Math.exp(-((G*G+U*U+et*et)/3)*i);g+=q*c[0],P+=q*c[1],k+=q*c[2],T+=q}t[x]=E(g/T),t[x+1]=E(P/T),t[x+2]=E(k/T)}}}}function wo(t,o,r,e,n){if(!kt(t))return!1;if(Ct(t,o))return!0;const a=lt(t,o),s=_t(a);switch(t){case"vr-sharpen":yo(r,e,n,s,p(a,"amount"),p(a,"radius"));break;case"vr-glow":xo(r,e,n,s,p(a,"threshold")/100,p(a,"radius"),p(a,"brightness")/100,[p(a,"tintR")/255,p(a,"tintG")/255,p(a,"tintB")/255]);break;case"vr-chromatic-aberrations":po(r,e,n,s,p(a,"amount")/100*it,H(p(a,"pan"),p(a,"tilt"),0));break;case"vr-digital-glitch":Mo(r,e,n,s,p(a,"intensity")/100,Math.round(p(a,"seed")),bt(p(a,"time"),p(a,"rate")));break;case"vr-de-noise":_o(r,e,n,s,p(a,"amount"),p(a,"radius"));break}return!0}const Rt=["m0","m1","m2","m3","m4","m5","m6","m7","m8"],bo={"vr-sharpen":["layout","degrees","k"],"vr-glow":["layout","degrees","thr","boost","tintR","tintG","tintB"],"vr-chromatic-aberrations":["layout","scale",...Rt],"vr-digital-glitch":["layout","k","seed","frame"],"vr-de-noise":["layout","degrees","sigma"]};function Ro(t,o){const r=lt(t,o),e=st[_t(r)];switch(t){case"vr-sharpen":return{layout:e,degrees:p(r,"radius"),k:p(r,"amount")/100*ut};case"vr-glow":return{layout:e,degrees:p(r,"radius"),thr:p(r,"threshold")/100,boost:p(r,"brightness")/100,tintR:p(r,"tintR")/255,tintG:p(r,"tintG")/255,tintB:p(r,"tintB")/255};case"vr-chromatic-aberrations":{const n=H(p(r,"pan"),p(r,"tilt"),0);return{layout:e,scale:p(r,"amount")/100*it,...Object.fromEntries(Rt.map((a,s)=>[a,n[s]]))}}case"vr-digital-glitch":return{layout:e,k:p(r,"intensity")/100,seed:Math.round(p(r,"seed")),frame:bt(p(r,"time"),p(r,"rate"))};case"vr-de-noise":return{layout:e,degrees:p(r,"radius"),sigma:dt(p(r,"amount"))}}}const go={applyVrEffect:io,applyVrImageEffect:wo,vrEffectGpuUniforms:fo,vrImageEffectGpuUniforms:Ro,glsl:{...Gt,...Nt},uniforms:{...uo,...bo}};Tt(go);export{go as vrRuntime};
