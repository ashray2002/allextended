const h={normal:0,multiply:1,screen:2,overlay:3,darken:4,lighten:5,"color-dodge":6,"color-burn":7,"hard-light":8,"soft-light":9,difference:10,exclusion:11,hue:12,saturation:13,color:14,luminosity:15,add:16,"linear-dodge":16,"linear-burn":17,"darker-color":18,"lighter-color":19,"linear-light":20,"vivid-light":21,"pin-light":22,"hard-mix":23,subtract:24,divide:25,dissolve:26},S=18,C=19,y=26,p=12,g=16;function A(t){return t===void 0?0:h[t]??0}function f(t){return t<0?0:t>1?1:t}function d(t,e,n){switch(t){case 1:return e*n;case 2:return e+n-e*n;case 3:return e<=.5?2*e*n:1-2*(1-e)*(1-n);case 4:return Math.min(e,n);case 5:return Math.max(e,n);case 6:return e<=0?0:n>=1?1:Math.min(1,e/(1-n));case 7:return e>=1?1:n<=0?0:1-Math.min(1,(1-e)/n);case 8:return n<=.5?2*e*n:1-2*(1-e)*(1-n);case 9:{if(n<=.5)return e-(1-2*n)*e*(1-e);const r=e<=.25?((16*e-12)*e+4)*e:Math.sqrt(e);return e+(2*n-1)*(r-e)}case 10:return Math.abs(e-n);case 11:return e+n-2*e*n;case g:return Math.min(1,e+n);case 17:return Math.max(0,e+n-1);case 20:return f(e+2*n-1);case 21:{if(n<=.5){const u=2*n;return e>=1?1:u<=0?0:1-Math.min(1,(1-e)/u)}const r=2*n-1;return e<=0?0:r>=1?1:Math.min(1,e/(1-r))}case 22:return n<.5?Math.min(e,2*n):Math.max(e,2*n-1);case 23:return e+n>=1?1:0;case 24:return Math.max(0,e-n);case 25:return n<=0?1:Math.min(1,e/n);default:return n}}function c(t){return .3*t.r+.59*t.g+.11*t.b}function B(t){const e=c(t),n=Math.min(t.r,t.g,t.b),r=Math.max(t.r,t.g,t.b);let{r:u,g:i,b:m}=t;if(n<0){const a=e/(e-n);u=e+(u-e)*a,i=e+(i-e)*a,m=e+(m-e)*a}if(r>1){const a=(1-e)/(r-e);u=e+(u-e)*a,i=e+(i-e)*a,m=e+(m-e)*a}return{r:u,g:i,b:m}}function s(t,e){const n=e-c(t);return B({r:t.r+n,g:t.g+n,b:t.b+n})}function b(t){return Math.max(t.r,t.g,t.b)-Math.min(t.r,t.g,t.b)}function v(t,e){const n=[{key:"r",value:t.r},{key:"g",value:t.g},{key:"b",value:t.b}];n.sort((a,l)=>a.value-l.value);const[r,u,i]=n,m={r:0,g:0,b:0};return i.value>r.value?(m[u.key]=(u.value-r.value)*e/(i.value-r.value),m[i.key]=e):(m[u.key]=0,m[i.key]=0),m[r.key]=0,m}function R(t,e,n){switch(t){case 12:return s(v(n,b(e)),c(e));case 13:return s(v(e,b(n)),c(e));case 14:return s(n,c(e));case 15:return s(e,c(n));default:return n}}function E(t,e,n){const r=h[t]??0;return r===S?c(n)<c(e)?n:e:r===C?c(n)>c(e)?n:e:r>=p&&r<g?R(r,e,n):{r:d(r,e.r,n.r),g:d(r,e.g,n.g),b:d(r,e.b,n.b)}}function O(t,e){let n=Math.imul(t>>>0,374761393)+Math.imul(e>>>0,668265263)>>>0;return n=Math.imul(n^n>>>13,1274126177)>>>0,n=(n^n>>>16)>>>0,(n&65535)/65536}function D(t,e,n,r=0,u=0){h[n]===y&&(e={...e,a:O(r,u)<e.a?1:0});const i=E(n,t,e),m=(1-t.a)*e.r+t.a*i.r,a=(1-t.a)*e.g+t.a*i.g,l=(1-t.a)*e.b+t.a*i.b,o=e.a+t.a*(1-e.a);if(o<=0)return{r:0,g:0,b:0,a:0};const x=e.a*m+(1-e.a)*t.a*t.r,M=e.a*a+(1-e.a)*t.a*t.g,L=e.a*l+(1-e.a)*t.a*t.b;return{r:f(x/o),g:f(M/o),b:f(L/o),a:f(o)}}function N(){return`fn motionLuminance(c: vec3<f32>) -> f32 {
  return 0.3 * c.r + 0.59 * c.g + 0.11 * c.b;
}

fn motionClipColor(c: vec3<f32>) -> vec3<f32> {
  let lum = motionLuminance(c);
  let mn = min(c.r, min(c.g, c.b));
  let mx = max(c.r, max(c.g, c.b));
  var result = c;
  if (mn < 0.0) {
    result = vec3<f32>(lum) + (result - vec3<f32>(lum)) * (lum / (lum - mn));
  }
  if (mx > 1.0) {
    result = vec3<f32>(lum) + (result - vec3<f32>(lum)) * ((1.0 - lum) / (mx - lum));
  }
  return result;
}

fn motionSetLum(c: vec3<f32>, l: f32) -> vec3<f32> {
  let d = l - motionLuminance(c);
  return motionClipColor(c + vec3<f32>(d));
}

fn motionSat(c: vec3<f32>) -> f32 {
  return max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
}

fn motionSetSat(c: vec3<f32>, s: f32) -> vec3<f32> {
  let mn = min(c.r, min(c.g, c.b));
  let mx = max(c.r, max(c.g, c.b));
  if (mx <= mn) {
    return vec3<f32>(0.0);
  }
  return (c - vec3<f32>(mn)) * (s / (mx - mn));
}

fn motionBlendChannel(mode: u32, cb: f32, cs: f32) -> f32 {
  if (mode == 1u) { return cb * cs; }
  if (mode == 2u) { return cb + cs - cb * cs; }
  if (mode == 3u) {
    if (cb <= 0.5) { return 2.0 * cb * cs; }
    return 1.0 - 2.0 * (1.0 - cb) * (1.0 - cs);
  }
  if (mode == 4u) { return min(cb, cs); }
  if (mode == 5u) { return max(cb, cs); }
  if (mode == 6u) {
    if (cb <= 0.0) { return 0.0; }
    if (cs >= 1.0) { return 1.0; }
    return min(1.0, cb / (1.0 - cs));
  }
  if (mode == 7u) {
    if (cb >= 1.0) { return 1.0; }
    if (cs <= 0.0) { return 0.0; }
    return 1.0 - min(1.0, (1.0 - cb) / cs);
  }
  if (mode == 8u) {
    if (cs <= 0.5) { return 2.0 * cb * cs; }
    return 1.0 - 2.0 * (1.0 - cb) * (1.0 - cs);
  }
  if (mode == 9u) {
    if (cs <= 0.5) {
      return cb - (1.0 - 2.0 * cs) * cb * (1.0 - cb);
    }
    var d = sqrt(cb);
    if (cb <= 0.25) {
      d = ((16.0 * cb - 12.0) * cb + 4.0) * cb;
    }
    return cb + (2.0 * cs - 1.0) * (d - cb);
  }
  if (mode == 10u) { return abs(cb - cs); }
  if (mode == 11u) { return cb + cs - 2.0 * cb * cs; }
  if (mode == 16u) { return min(1.0, cb + cs); }
  if (mode == 17u) { return max(0.0, cb + cs - 1.0); }
  if (mode == 20u) { return clamp(cb + 2.0 * cs - 1.0, 0.0, 1.0); }
  if (mode == 21u) {
    if (cs <= 0.5) {
      let s2 = 2.0 * cs;
      if (cb >= 1.0) { return 1.0; }
      if (s2 <= 0.0) { return 0.0; }
      return 1.0 - min(1.0, (1.0 - cb) / s2);
    }
    let s3 = 2.0 * cs - 1.0;
    if (cb <= 0.0) { return 0.0; }
    if (s3 >= 1.0) { return 1.0; }
    return min(1.0, cb / (1.0 - s3));
  }
  if (mode == 22u) {
    if (cs < 0.5) { return min(cb, 2.0 * cs); }
    return max(cb, 2.0 * cs - 1.0);
  }
  if (mode == 23u) {
    if (cb + cs >= 1.0) { return 1.0; }
    return 0.0;
  }
  if (mode == 24u) { return max(0.0, cb - cs); }
  if (mode == 25u) {
    if (cs <= 0.0) { return 1.0; }
    return min(1.0, cb / cs);
  }
  return cs;
}

fn dissolveNoise(x: u32, y: u32) -> f32 {
  var h = x * 374761393u + y * 668265263u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  h = h ^ (h >> 16u);
  return f32(h & 65535u) / 65536.0;
}

fn motionBlend(mode: u32, cb: vec3<f32>, cs: vec3<f32>) -> vec3<f32> {
  if (mode == 12u) { return motionSetLum(motionSetSat(cs, motionSat(cb)), motionLuminance(cb)); }
  if (mode == 13u) { return motionSetLum(motionSetSat(cb, motionSat(cs)), motionLuminance(cb)); }
  if (mode == 14u) { return motionSetLum(cs, motionLuminance(cb)); }
  if (mode == 15u) { return motionSetLum(cb, motionLuminance(cs)); }
  if (mode == 18u) {
    if (motionLuminance(cs) < motionLuminance(cb)) { return cs; }
    return cb;
  }
  if (mode == 19u) {
    if (motionLuminance(cs) > motionLuminance(cb)) { return cs; }
    return cb;
  }
  if (mode == 16u) {
    return vec3<f32>(
      min(1.0, cb.r + cs.r),
      min(1.0, cb.g + cs.g),
      min(1.0, cb.b + cs.b),
    );
  }
  return vec3<f32>(
    motionBlendChannel(mode, cb.r, cs.r),
    motionBlendChannel(mode, cb.g, cs.g),
    motionBlendChannel(mode, cb.b, cs.b),
  );
}

fn motionComposite(backdrop: vec4<f32>, source0: vec4<f32>, mode: u32, px: vec2<u32>) -> vec4<f32> {
  var source = source0;
  if (mode == 26u) {
    if (dissolveNoise(px.x, px.y) < source.a) { source.a = 1.0; } else { source.a = 0.0; }
  }
  let blended = motionBlend(mode, backdrop.rgb, source.rgb);
  let srcRgb = mix(source.rgb, blended, backdrop.a);
  let outAlpha = source.a + backdrop.a * (1.0 - source.a);
  if (outAlpha <= 0.0) {
    return vec4<f32>(0.0);
  }
  let premult = source.a * srcRgb + (1.0 - source.a) * backdrop.a * backdrop.rgb;
  return vec4<f32>(clamp(premult / outAlpha, vec3<f32>(0.0), vec3<f32>(1.0)), clamp(outAlpha, 0.0, 1.0));
}
`}export{h as M,E as a,N as b,O as c,D as d,A as m};
