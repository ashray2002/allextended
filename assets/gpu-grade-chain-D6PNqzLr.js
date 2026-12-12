const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/webgpu-renderer-impl-CX3nayT9.js","assets/sequence-par-BZkbhw3m.js","assets/motion-gpu-blend-P-JX5Pvg.js","assets/blend-reference-C1INOIqa.js","assets/types-CJGqX2mZ.js","assets/canvas2d-fallback-renderer-DGu0qxIs.js","assets/video-effects-engine-gCC-jROC.js","assets/gl-context-BUfdurFg.js","assets/clip-iris-DCfeUVVi.js","assets/motion-shader-renderer-VxjJpabc.js","assets/index-BzYm6Qkv.js","assets/pro-effects-BvHwRSha.js","assets/split-edit-DV71hooZ.js","assets/pro-effect-prelude-D3K9Tyw0.js","assets/registry-DOinZVsg.js","assets/burn-in-Dg1m3XmY.js","assets/index-D4nMMV8S.js","assets/react-Cu4EqNcC.js","assets/radix-JO5DaHQi.js","assets/zustand-DTDpv2so.js","assets/index-BnoVbPyo.css","assets/plugin-host-Brw8pvpB.js"])))=>i.map(i=>d[i]);
import{_ as le}from"./split-edit-DV71hooZ.js";import{bU as Se,bV as xe,bW as be,bX as ne,bY as De,bZ as Me,b_ as ce,b$ as Te,c0 as _e,c1 as ye,c2 as we,c3 as Ue,ao as Fe,c4 as Ie,c5 as $,c6 as ze,c7 as Be}from"./index-D4nMMV8S.js";import{t as ke,r as We}from"./gl-context-BUfdurFg.js";import{g as qe,i as Oe,h as Ne,d as Xe}from"./pro-effects-BvHwRSha.js";function He(a){return a.info?.isFallbackAdapter===!0||a.isFallbackAdapter===!0||a.info?.architecture==="swiftshader"}async function Ve(){const a=globalThis.navigator?.gpu;if(!a?.requestAdapter)return null;let r;try{return await Promise.race([a.requestAdapter({powerPreference:"high-performance"}),new Promise(e=>{r=setTimeout(()=>e(null),2e3)})])}catch{return null}finally{clearTimeout(r)}}function Re(){return typeof navigator>"u"?!1:"gpu"in navigator&&navigator.gpu!==void 0}function fe(a){return a==="canvas2d"?"canvas2d":Re()?"webgpu":"canvas2d"}class I{static instance=null;currentRenderer=null;config=null;creationRevision=0;constructor(){}static getInstance(){return I.instance||(I.instance=new I),I.instance}isWebGPUSupported(){return Re()}getRendererType(r){return fe(r)}async createRenderer(r){const e=++this.creationRevision;if(this.config=r,fe(r.preferredRenderer)==="webgpu"){let n=null;try{const{WebGPURenderer:s}=await le(async()=>{const{WebGPURenderer:l}=await import("./webgpu-renderer-impl-CX3nayT9.js").then(g=>g.w);return{WebGPURenderer:l}},__vite__mapDeps([0,1,2,3,4])),o=new s(r);if(n=o,await o.initialize())return e===this.creationRevision&&(this.currentRenderer=o),o;o.destroy(),n=null,console.warn("[RendererFactory] WebGPU init failed, using Canvas2D")}catch(s){n?.destroy(),console.warn("[RendererFactory] WebGPU error, using Canvas2D:",s)}}const{Canvas2DFallbackRenderer:i}=await le(async()=>{const{Canvas2DFallbackRenderer:n}=await import("./canvas2d-fallback-renderer-DGu0qxIs.js");return{Canvas2DFallbackRenderer:n}},__vite__mapDeps([5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,3,4])),t=new i(r);return await t.initialize(),e===this.creationRevision&&(this.currentRenderer=t),t}getCurrentRenderer(){return this.currentRenderer}destroyRenderer(){this.creationRevision++,this.currentRenderer&&(this.currentRenderer.destroy(),this.currentRenderer=null)}async recreateRenderer(){return this.config?(this.destroyRenderer(),this.createRenderer(this.config)):null}}function Tt(){return I.getInstance()}const $e=`#version 300 es
precision highp float;

in vec2 a_position;
in vec2 a_texCoord;

out vec2 v_texCoord;

void main() {
 gl_Position = vec4(a_position, 0.0, 1.0);
 v_texCoord = a_texCoord;
}
`,je=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform vec3 u_shadows;
uniform vec3 u_midtones;
uniform vec3 u_highlights;
uniform float u_shadowsLift;
uniform float u_midtonesGamma;
uniform float u_highlightsGain;

void main() {
 vec4 color = texture(u_texture, v_texCoord);
 float luma = dot(color.rgb, vec3(0.299, 0.587, 0.114));
 float shadowWeight = 1.0 - smoothstep(0.0, 0.5, luma);
 float highlightWeight = smoothstep(0.5, 1.0, luma);
 float midtoneWeight = 1.0 - shadowWeight - highlightWeight;
 vec3 rgb = color.rgb;
 rgb += u_shadows * shadowWeight;
 rgb += u_midtones * midtoneWeight;
 rgb += u_highlights * highlightWeight;
 rgb = rgb + u_shadowsLift * shadowWeight;
 rgb = pow(rgb, vec3(1.0 / u_midtonesGamma));
 rgb = rgb * (1.0 + (u_highlightsGain - 1.0) * highlightWeight);
 
 fragColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`,Ye=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform sampler2D u_curveLUT;

void main() {
 vec4 color = texture(u_texture, v_texCoord);
 float r = texture(u_curveLUT, vec2(color.r, 0.125)).r;
 float g = texture(u_curveLUT, vec2(color.g, 0.375)).r;
 float b = texture(u_curveLUT, vec2(color.b, 0.625)).r;
 float masterR = texture(u_curveLUT, vec2(r, 0.875)).r;
 float masterG = texture(u_curveLUT, vec2(g, 0.875)).r;
 float masterB = texture(u_curveLUT, vec2(b, 0.875)).r;
 
 fragColor = vec4(masterR, masterG, masterB, color.a);
}
`,Ke=`#version 300 es
precision highp float;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform float u_hue[8];
uniform float u_saturation[8];
uniform float u_luminance[8];

vec3 rgb2hsl(vec3 c) {
 float maxC = max(max(c.r, c.g), c.b);
 float minC = min(min(c.r, c.g), c.b);
 float l = (maxC + minC) / 2.0;
 
 if (maxC == minC) {
 return vec3(0.0, 0.0, l);
 }
 
 float d = maxC - minC;
 float s = l > 0.5 ? d / (2.0 - maxC - minC) : d / (maxC + minC);
 
 float h;
 if (maxC == c.r) {
 h = (c.g - c.b) / d + (c.g < c.b ? 6.0 : 0.0);
 } else if (maxC == c.g) {
 h = (c.b - c.r) / d + 2.0;
 } else {
 h = (c.r - c.g) / d + 4.0;
 }
 h /= 6.0;
 
 return vec3(h, s, l);
}

float hue2rgb(float p, float q, float t) {
 if (t < 0.0) t += 1.0;
 if (t > 1.0) t -= 1.0;
 if (t < 1.0/6.0) return p + (q - p) * 6.0 * t;
 if (t < 1.0/2.0) return q;
 if (t < 2.0/3.0) return p + (q - p) * (2.0/3.0 - t) * 6.0;
 return p;
}

vec3 hsl2rgb(vec3 hsl) {
 if (hsl.y == 0.0) {
 return vec3(hsl.z);
 }
 
 float q = hsl.z < 0.5 ? hsl.z * (1.0 + hsl.y) : hsl.z + hsl.y - hsl.z * hsl.y;
 float p = 2.0 * hsl.z - q;
 
 float r = hue2rgb(p, q, hsl.x + 1.0/3.0);
 float g = hue2rgb(p, q, hsl.x);
 float b = hue2rgb(p, q, hsl.x - 1.0/3.0);
 
 return vec3(r, g, b);
}

void main() {
 vec4 color = texture(u_texture, v_texCoord);
 vec3 hsl = rgb2hsl(color.rgb);
 
 // Determine which hue range this pixel falls into (8 ranges)
 int hueIndex = int(hsl.x * 8.0) % 8;
 hsl.x = fract(hsl.x + u_hue[hueIndex] / 360.0);
 hsl.y = clamp(hsl.y + u_saturation[hueIndex], 0.0, 1.0);
 hsl.z = clamp(hsl.z + u_luminance[hueIndex], 0.0, 1.0);
 
 vec3 rgb = hsl2rgb(hsl);
 fragColor = vec4(rgb, color.a);
}
`,Ze=`#version 300 es
precision highp float;
precision highp sampler3D;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform sampler3D u_lut;
uniform sampler2D u_lutCurve;
uniform bool u_useCurve;
uniform float u_lutSize;
uniform float u_curveSize;
uniform vec3 u_domainMin;
uniform vec3 u_domainMax;
uniform float u_intensity;

vec3 lutTexel(ivec3 p) { return texelFetch(u_lut, p, 0).rgb; }

// Trilinear lookup of the RGBA32F table, done by hand with texelFetch so no float-linear extension is needed.
vec3 sampleLut3d(vec3 c) {
  float m = u_lutSize - 1.0;
  vec3 idx = clamp(c, 0.0, 1.0) * m;
  vec3 f0 = floor(idx);
  vec3 fr = idx - f0;
  ivec3 i0 = ivec3(f0);
  ivec3 i1 = min(i0 + ivec3(1), ivec3(int(m)));
  vec3 c00 = mix(lutTexel(ivec3(i0.x, i0.y, i0.z)), lutTexel(ivec3(i1.x, i0.y, i0.z)), fr.x);
  vec3 c10 = mix(lutTexel(ivec3(i0.x, i1.y, i0.z)), lutTexel(ivec3(i1.x, i1.y, i0.z)), fr.x);
  vec3 c01 = mix(lutTexel(ivec3(i0.x, i0.y, i1.z)), lutTexel(ivec3(i1.x, i0.y, i1.z)), fr.x);
  vec3 c11 = mix(lutTexel(ivec3(i0.x, i1.y, i1.z)), lutTexel(ivec3(i1.x, i1.y, i1.z)), fr.x);
  return mix(mix(c00, c10, fr.y), mix(c01, c11, fr.y), fr.z);
}

// Exact 1D per-channel curve over the file's domain.
vec3 sampleCurve(vec3 v) {
  float m = u_curveSize - 1.0;
  vec3 t = clamp((v - u_domainMin) / (u_domainMax - u_domainMin), 0.0, 1.0) * m;
  vec3 f0 = min(floor(t), vec3(m));
  vec3 fr = t - f0;
  ivec3 i0 = ivec3(f0);
  ivec3 i1 = min(i0 + ivec3(1), ivec3(int(m)));
  return vec3(
    mix(texelFetch(u_lutCurve, ivec2(i0.x, 0), 0).r, texelFetch(u_lutCurve, ivec2(i1.x, 0), 0).r, fr.x),
    mix(texelFetch(u_lutCurve, ivec2(i0.y, 0), 0).g, texelFetch(u_lutCurve, ivec2(i1.y, 0), 0).g, fr.y),
    mix(texelFetch(u_lutCurve, ivec2(i0.z, 0), 0).b, texelFetch(u_lutCurve, ivec2(i1.z, 0), 0).b, fr.z)
  );
}

void main() {
  vec4 color = texture(u_texture, v_texCoord);
  vec3 lutColor = u_useCurve ? sampleCurve(color.rgb) : sampleLut3d(color.rgb);
  vec3 result = mix(color.rgb, lutColor, u_intensity);
  fragColor = vec4(result, color.a);
}
`,Je=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;

in vec2 v_texCoord;
out vec4 fragColor;

uniform sampler2D u_texture;
uniform sampler2D u_toneCurve;
uniform bool u_useTone;
uniform bool u_useWheels;
uniform bool u_useHue;
uniform vec3 u_shadows;
uniform vec3 u_midtones;
uniform vec3 u_highlights;
uniform float u_shadowsLift;
uniform float u_midtonesGamma;
uniform float u_highlightsGain;
${Se}

float toneSample(float x) {
 float position = clamp(x, 0.0, 1.0) * 255.0;
 float lower = floor(position);
 float fraction = position - lower;
 int i0 = int(lower);
 int i1 = min(255, i0 + 1);
 float a = texelFetch(u_toneCurve, ivec2(i0, 0), 0).r;
 float b = texelFetch(u_toneCurve, ivec2(i1, 0), 0).r;
 return a + (b - a) * fraction;
}

void main() {
 vec4 color = texture(u_texture, v_texCoord);
 vec3 rgb = color.rgb;
 if (u_useTone) {
 rgb = vec3(toneSample(rgb.r), toneSample(rgb.g), toneSample(rgb.b));
 }
 if (u_useWheels) {
 float luma = dot(rgb, vec3(0.299, 0.587, 0.114));
 float shadowWeight = 1.0 - smoothstep(0.0, 0.5, luma);
 float highlightWeight = smoothstep(0.5, 1.0, luma);
 float midtoneWeight = 1.0 - shadowWeight - highlightWeight;
 vec3 w = rgb;
 w += u_shadows * shadowWeight;
 w += u_midtones * midtoneWeight;
 w += u_highlights * highlightWeight;
 w += u_shadowsLift * shadowWeight;
 w = pow(max(w, vec3(0.0)), vec3(1.0 / u_midtonesGamma));
 w = w * (1.0 + (u_highlightsGain - 1.0) * highlightWeight);
 rgb = clamp(w, 0.0, 1.0);
 }
 if (u_useHue) {
 rgb = applyHueCurves(rgb);
 }
 fragColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`,Qe={colorWheels:je,curves:Ye,hsl:Ke,lut:Ze,fused:Je};function k(a){const r=new Uint8Array(256),e=[...a].sort((i,t)=>i.x-t.x);if((e.length===0||e[0].x>0)&&e.unshift({x:0,y:0}),e[e.length-1].x<1&&e.push({x:1,y:1}),e.length===2){for(let i=0;i<256;i++){const n=(i/255-e[0].x)/(e[1].x-e[0].x),s=e[0].y+n*(e[1].y-e[0].y);r[i]=Math.round(Math.max(0,Math.min(255,s*255)))}return r}for(let i=0;i<256;i++){const t=i/255;let n=t;for(let s=0;s<e.length-1;s++)if(t>=e[s].x&&t<=e[s+1].x){const o=s>0?e[s-1]:e[s],u=e[s],l=e[s+1],g=s+2<e.length?e[s+2]:e[s+1],c=(t-u.x)/(l.x-u.x),h=c*c,m=h*c;n=.5*(2*u.y+(-o.y+l.y)*c+(2*o.y-5*u.y+4*l.y-g.y)*h+(-o.y+3*u.y-3*l.y+g.y)*m);break}r[i]=Math.round(Math.max(0,Math.min(255,n*255)))}return r}class _t{canvas=null;gl=null;shaders=new Map;quadBuffer=null;texCoordBuffer=null;curveLUTTexture=null;width;height;initialized=!1;_cpuCanvas=null;_cpuCtx=null;constructor(r=1920,e=1080){this.width=r,this.height=e}initialize(){if(this.initialized)return;this.canvas=new OffscreenCanvas(this.width,this.height);const r=this.canvas.getContext("webgl2",{preserveDrawingBuffer:!0,premultipliedAlpha:!0,alpha:!0});if(!r)throw new Error("WebGL2 not supported");this.gl=ke(r),this.quadBuffer=r.createBuffer(),r.bindBuffer(r.ARRAY_BUFFER,this.quadBuffer),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),r.STATIC_DRAW),this.texCoordBuffer=r.createBuffer(),r.bindBuffer(r.ARRAY_BUFFER,this.texCoordBuffer),r.bufferData(r.ARRAY_BUFFER,new Float32Array([0,1,1,1,0,0,1,0]),r.STATIC_DRAW),this.initialized=!0}getShader(r){let e=this.shaders.get(r);return e||(this.compileShader(r,$e,Qe[r]),e=this.shaders.get(r)),e}compileShader(r,e,i){const t=this.gl,n=t.createShader(t.VERTEX_SHADER);if(t.shaderSource(n,e),t.compileShader(n),!t.getShaderParameter(n,t.COMPILE_STATUS))throw new Error(`Vertex shader error: ${t.getShaderInfoLog(n)}`);const s=t.createShader(t.FRAGMENT_SHADER);if(t.shaderSource(s,i),t.compileShader(s),!t.getShaderParameter(s,t.COMPILE_STATUS))throw new Error(`Fragment shader error: ${t.getShaderInfoLog(s)}`);const o=t.createProgram();if(t.attachShader(o,n),t.attachShader(o,s),t.linkProgram(o),!t.getProgramParameter(o,t.LINK_STATUS))throw new Error(`Program link error: ${t.getProgramInfoLog(o)}`);const u=new Map,l=t.getProgramParameter(o,t.ACTIVE_UNIFORMS);for(let h=0;h<l;h++){const m=t.getActiveUniform(o,h);if(m){const v=t.getUniformLocation(o,m.name);v&&u.set(m.name,v)}}const g=new Map,c=t.getProgramParameter(o,t.ACTIVE_ATTRIBUTES);for(let h=0;h<c;h++){const m=t.getActiveAttrib(o,h);m&&g.set(m.name,t.getAttribLocation(o,m.name))}this.shaders.set(r,{program:o,uniforms:u,attributes:g}),t.deleteShader(n),t.deleteShader(s)}async applyColorWheels(r,e){const i=performance.now();this.ensureInitialized();const t=this.gl,n=this.getShader("colorWheels");this.canvas&&(this.canvas.width!==r.width||this.canvas.height!==r.height)&&(this.canvas.width=r.width,this.canvas.height=r.height,this.width=r.width,this.height=r.height);const s=this.uploadTexture(r);t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.width,this.height),t.useProgram(n.program),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,s);const o=n.uniforms.get("u_texture");o&&t.uniform1i(o,0);const u=n.uniforms.get("u_shadows"),l=n.uniforms.get("u_midtones"),g=n.uniforms.get("u_highlights"),c=n.uniforms.get("u_shadowsLift"),h=n.uniforms.get("u_midtonesGamma"),m=n.uniforms.get("u_highlightsGain");return u&&t.uniform3f(u,e.shadows.r,e.shadows.g,e.shadows.b),l&&t.uniform3f(l,e.midtones.r,e.midtones.g,e.midtones.b),g&&t.uniform3f(g,e.highlights.r,e.highlights.g,e.highlights.b),c&&t.uniform1f(c,e.shadowsLift),h&&t.uniform1f(h,e.midtonesGamma),m&&t.uniform1f(m,e.highlightsGain),this.setupVertexAttributes(n),t.drawArrays(t.TRIANGLE_STRIP,0,4),t.deleteTexture(s),{image:await createImageBitmap(this.canvas),processingTime:performance.now()-i}}async applyFusedGradingGpu(r,e){const i=performance.now();this.ensureInitialized();const t=xe(e),n=this.gl,s=this.getShader("fused");this.canvas&&(this.canvas.width!==r.width||this.canvas.height!==r.height)&&(this.canvas.width=r.width,this.canvas.height=r.height,this.width=r.width,this.height=r.height);const o=this.uploadTexture(r),u=this.uploadFloatTexture(t.toneCurve?this.expandToRgba(t.toneCurve):new Float32Array(4*256),256),l=this.uploadFloatTexture(t.hueLuts?be(t.hueLuts):new Float32Array(4*ne),ne);try{n.bindFramebuffer(n.FRAMEBUFFER,null),n.viewport(0,0,this.width,this.height),n.useProgram(s.program);const c=(b,p,x)=>{n.activeTexture(n.TEXTURE0+b),n.bindTexture(n.TEXTURE_2D,p);const f=s.uniforms.get(x);f&&n.uniform1i(f,b)};c(0,o,"u_texture"),c(1,u,"u_toneCurve"),c(2,l,"u_hueCurves");const h=(b,p)=>{const x=s.uniforms.get(b);x&&n.uniform1i(x,p?1:0)};h("u_useTone",!!t.toneCurve),h("u_useWheels",!!t.wheels),h("u_useHue",!!t.hueLuts);const m=t.wheels,v=(b,p)=>{const x=s.uniforms.get(b);x&&n.uniform3f(x,p.r,p.g,p.b)},y={r:0,g:0,b:0};v("u_shadows",m?.shadows??y),v("u_midtones",m?.midtones??y),v("u_highlights",m?.highlights??y);const w=(b,p)=>{const x=s.uniforms.get(b);x&&n.uniform1f(x,p)};w("u_shadowsLift",m?.shadowsLift??0),w("u_midtonesGamma",m&&m.midtonesGamma>0?m.midtonesGamma:1),w("u_highlightsGain",m?.highlightsGain??1),this.setupVertexAttributes(s),n.drawArrays(n.TRIANGLE_STRIP,0,4)}finally{n.deleteTexture(o),n.deleteTexture(u),n.deleteTexture(l)}return{image:await createImageBitmap(this.canvas),processingTime:performance.now()-i}}async applyFusedGradingCpu(r,e){const i=performance.now(),t=this.getCpuCtx(r.width,r.height);t.clearRect(0,0,r.width,r.height),t.drawImage(r,0,0);const n=t.getImageData(0,0,r.width,r.height);return De(n.data,e),t.putImageData(n,0,0),{image:await createImageBitmap(this._cpuCanvas),processingTime:performance.now()-i}}async applyFusedGrading(r,e){try{return await this.applyFusedGradingGpu(r,e)}catch(i){return console.warn("Fused float grading fell back to the CPU path:",i),this.applyFusedGradingCpu(r,e)}}expandToRgba(r){const e=new Float32Array(r.length*4);for(let i=0;i<r.length;i++)e[i*4]=r[i];return e}uploadFloatTexture(r,e){const i=this.gl,t=i.createTexture();return i.bindTexture(i.TEXTURE_2D,t),i.pixelStorei(i.UNPACK_ALIGNMENT,1),i.texImage2D(i.TEXTURE_2D,0,i.RGBA32F,e,1,0,i.RGBA,i.FLOAT,r),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.NEAREST),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),t}async applyCurves(r,e){return this.applyCpuGrading(r,{curves:e})}getCpuCtx(r,e){if(!this._cpuCanvas||!this._cpuCtx||this._cpuCanvas.width!==r||this._cpuCanvas.height!==e){const i=this._cpuCanvas??new OffscreenCanvas(r,e);i.width=r,i.height=e;const t=i.getContext("2d",{willReadFrequently:!0});if(!t)throw new Error("Failed to acquire 2D context for CPU color grading");this._cpuCanvas=i,this._cpuCtx=t}return this._cpuCtx}applyCurvesToData(r,e){const i=this.buildCurveLUT(e.rgb),t=this.buildCurveLUT(e.red),n=this.buildCurveLUT(e.green),s=this.buildCurveLUT(e.blue);for(let o=0;o<r.length;o+=4){const u=t[r[o]],l=n[r[o+1]],g=s[r[o+2]];r[o]=i[u],r[o+1]=i[l],r[o+2]=i[g]}}applyCurve1dToData(r,e,i){const t=e.size-1;for(let n=0;n<r.length;n+=4)for(let s=0;s<3;s++){const o=r[n+s]/255;let u=(o-e.domainMin[s])/(e.domainMax[s]-e.domainMin[s]);u=u<0?0:u>1?1:u;const l=u*t,g=Math.min(Math.floor(l),t),c=Math.min(g+1,t),h=l-g,m=e.data[g*3+s]*(1-h)+e.data[c*3+s]*h;r[n+s]=Math.round((o*(1-i)+m*i)*255)}}applyLutToData(r,e){if(e.curve1d){this.applyCurve1dToData(r,e.curve1d,e.intensity);return}const i=e.size,t=e.floatData!==void 0&&e.floatData.length===i*i*i*3,n=t?e.floatData:e.data,s=t?1:1/255,o=e.intensity,u=1-o,l=i-1,g=i*3,c=i*i*3,h=new Int32Array(256),m=new Int32Array(256),v=new Int32Array(256),y=new Int32Array(256),w=new Int32Array(256),b=new Int32Array(256),p=new Float64Array(256),x=new Float64Array(256);for(let d=0;d<256;d++){const C=d/255,L=C*l,U=Math.floor(L),T=Math.min(U+1,l);p[d]=L-U,x[d]=C*u,h[d]=U*3,m[d]=T*3,v[d]=U*g,y[d]=T*g,w[d]=U*c,b[d]=T*c}const f=new Float64Array(n.length);for(let d=0;d<f.length;d++)f[d]=n[d]*s;let _=-1,E=-1,P=-1,S=0,B=0,A=0;for(let d=0;d<r.length;d+=4){const C=r[d],L=r[d+1],U=r[d+2];if(C===_&&L===E&&U===P){r[d]=S,r[d+1]=B,r[d+2]=A;continue}_=C,E=L,P=U;const T=p[C],D=p[L],W=p[U],R=1-T,M=1-D,Y=1-W,q=w[U],O=b[U],N=v[L],X=y[L],H=h[C],V=m[C],K=q+N+H,Z=q+N+V,J=q+X+H,Q=q+X+V,ee=O+N+H,te=O+N+V,re=O+X+H,ie=O+X+V,Ge=((f[K]*R+f[Z]*T)*M+(f[J]*R+f[Q]*T)*D)*Y+((f[ee]*R+f[te]*T)*M+(f[re]*R+f[ie]*T)*D)*W,Ae=((f[K+1]*R+f[Z+1]*T)*M+(f[J+1]*R+f[Q+1]*T)*D)*Y+((f[ee+1]*R+f[te+1]*T)*M+(f[re+1]*R+f[ie+1]*T)*D)*W,Pe=((f[K+2]*R+f[Z+2]*T)*M+(f[J+2]*R+f[Q+2]*T)*D)*Y+((f[ee+2]*R+f[te+2]*T)*M+(f[re+2]*R+f[ie+2]*T)*D)*W;S=Math.round((x[C]+Ge*o)*255),B=Math.round((x[L]+Ae*o)*255),A=Math.round((x[U]+Pe*o)*255),r[d]=S,r[d+1]=B,r[d+2]=A}}applyHslToData(r,e){for(let i=0;i<r.length;i+=4){const t=r[i]/255,n=r[i+1]/255,s=r[i+2]/255,o=this.rgbToHsl(t,n,s),u=Math.floor(o.h*8)%8;o.h=(o.h+e.hue[u]/360+1)%1,o.s=Math.max(0,Math.min(1,o.s+e.saturation[u])),o.l=Math.max(0,Math.min(1,o.l+e.luminance[u]));const l=this.hslToRgb(o.h,o.s,o.l);r[i]=Math.round(l.r*255),r[i+1]=Math.round(l.g*255),r[i+2]=Math.round(l.b*255)}}async applyCpuGradingToCanvas(r,e){const i=this.getCpuCtx(r.width,r.height);i.clearRect(0,0,r.width,r.height),i.drawImage(r,0,0);const t=i.getImageData(0,0,r.width,r.height),n=t.data;return e.tone&&Me(n,e.tone),e.vignette&&!e.vignetteLast&&ce(n,r.width,r.height,e.vignette),e.curves&&this.applyCurvesToData(n,e.curves),e.lut&&this.applyLutToData(n,e.lut),e.hsl&&this.applyHslToData(n,e.hsl),e.vignette&&e.vignetteLast&&ce(n,r.width,r.height,e.vignette),i.putImageData(t,0,0),this._cpuCanvas}async applyCpuGrading(r,e){const i=performance.now(),t=await this.applyCpuGradingToCanvas(r,e);return{image:await createImageBitmap(t),processingTime:performance.now()-i}}buildCurveLUT(r){return k(r)}async applyLutGpu(r,e){const i=performance.now();this.ensureInitialized();const t=this.gl;if(!t.getExtension("EXT_color_buffer_float"))throw new Error("Float textures are unavailable");const n=Te(e.curve1d)?e.curve1d:null;if(!n&&!_e(e))throw new Error("LUT has no usable table");const s=this.getShader("lut");this.canvas&&(this.canvas.width!==r.width||this.canvas.height!==r.height)&&(this.canvas.width=r.width,this.canvas.height=r.height,this.width=r.width,this.height=r.height);const o=this.uploadTexture(r),u=e.size,l=t.createTexture(),g=this.uploadFloatTexture(n?ye(n):new Float32Array(4),n?n.size:1);try{t.bindTexture(t.TEXTURE_3D,l),t.pixelStorei(t.UNPACK_ALIGNMENT,1);const h=n?1:u,m=n?new Float32Array(4):we(Ue(e),u*u*u);if(t.getError(),t.texImage3D(t.TEXTURE_3D,0,t.RGBA32F,h,h,h,0,t.RGBA,t.FLOAT,m),t.getError()!==t.NO_ERROR)throw new Error("The GPU rejected the float LUT texture");t.texParameteri(t.TEXTURE_3D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_3D,t.TEXTURE_MAG_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_3D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_3D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_3D,t.TEXTURE_WRAP_R,t.CLAMP_TO_EDGE),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.width,this.height),t.useProgram(s.program),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,o);const v=S=>s.uniforms.get(S),y=v("u_texture");y&&t.uniform1i(y,0),t.activeTexture(t.TEXTURE0+1),t.bindTexture(t.TEXTURE_3D,l);const w=v("u_lut");w&&t.uniform1i(w,1),t.activeTexture(t.TEXTURE0+2),t.bindTexture(t.TEXTURE_2D,g);const b=v("u_lutCurve");b&&t.uniform1i(b,2);const p=v("u_useCurve");p&&t.uniform1i(p,n?1:0);const x=v("u_lutSize");x&&t.uniform1f(x,h);const f=v("u_curveSize");f&&t.uniform1f(f,n?n.size:1);const _=v("u_domainMin");_&&t.uniform3f(_,n?.domainMin[0]??0,n?.domainMin[1]??0,n?.domainMin[2]??0);const E=v("u_domainMax");E&&t.uniform3f(E,n?.domainMax[0]??1,n?.domainMax[1]??1,n?.domainMax[2]??1);const P=v("u_intensity");P&&t.uniform1f(P,e.intensity),this.setupVertexAttributes(s),t.drawArrays(t.TRIANGLE_STRIP,0,4)}finally{t.deleteTexture(o),t.deleteTexture(l),t.deleteTexture(g)}return{image:await createImageBitmap(this.canvas),processingTime:performance.now()-i}}async applyLUT(r,e){try{return await this.applyLutGpu(r,e)}catch(i){return console.warn("LUT grading fell back to the CPU path:",i),this.applyCpuGrading(r,{lut:e})}}async applyHSL(r,e){return this.applyCpuGrading(r,{hsl:e})}rgbToHsl(r,e,i){const t=Math.max(r,e,i),n=Math.min(r,e,i),s=(t+n)/2;if(t===n)return{h:0,s:0,l:s};const o=t-n,u=s>.5?o/(2-t-n):o/(t+n);let l;return t===r?l=((e-i)/o+(e<i?6:0))/6:t===e?l=((i-r)/o+2)/6:l=((r-e)/o+4)/6,{h:l,s:u,l:s}}hslToRgb(r,e,i){if(e===0)return{r:i,g:i,b:i};const t=i<.5?i*(1+e):i+e-i*e,n=2*i-t,s=o=>(o<0&&(o+=1),o>1&&(o-=1),o<1/6?n+(t-n)*6*o:o<1/2?t:o<2/3?n+(t-n)*(2/3-o)*6:n);return{r:s(r+1/3),g:s(r),b:s(r-1/3)}}uploadTexture(r){const e=this.gl,i=e.createTexture();return e.bindTexture(e.TEXTURE_2D,i),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),i}setupVertexAttributes(r){const e=this.gl,i=r.attributes.get("a_position");i!==void 0&&(e.bindBuffer(e.ARRAY_BUFFER,this.quadBuffer),e.enableVertexAttribArray(i),e.vertexAttribPointer(i,2,e.FLOAT,!1,0,0));const t=r.attributes.get("a_texCoord");t!==void 0&&(e.bindBuffer(e.ARRAY_BUFFER,this.texCoordBuffer),e.enableVertexAttribArray(t),e.vertexAttribPointer(t,2,e.FLOAT,!1,0,0))}ensureInitialized(){this.initialized||this.initialize()}dispose(){if(this.gl){for(const r of this.shaders.values())this.gl.deleteProgram(r.program);this.shaders.clear(),this.quadBuffer&&this.gl.deleteBuffer(this.quadBuffer),this.texCoordBuffer&&this.gl.deleteBuffer(this.texCoordBuffer),this.curveLUTTexture&&this.gl.deleteTexture(this.curveLUTTexture),We(this.gl)}this.canvas=null,this.gl=null,this._cpuCanvas=null,this._cpuCtx=null,this.initialized=!1}}const Ee={"hsl-secondary":["hMin","hMax","hSoft","sMin","sMax","sSoft","lMin","lMax","lSoft","radius","denoise","invert","mShape","mCx","mCy","mHx","mHy","mFeather","mInvert","tempR","tempG","tempB","wheelR","wheelG","wheelB","contrast","saturation","sharpen","view"],"lumetri-creative":["lift","sharpen","vibrance","shR","shG","shB","hiR","hiG","hiB","pivot"],"lens-correction":["k1","k2","p1","p2","invScale","redScale","blueScale","vig"],dehaze:["amount","step","sky"],deflicker:["gr","gg","gb"],deband:["thr","radius","iters","amp"]},et={"hsl-secondary":"fs_hslsec","lumetri-creative":"fs_creative","lens-correction":"fs_lens",dehaze:"fs_dehaze",deflicker:"fs_deflicker",deband:"fs_deband"},se=64,tt=`
struct Params { v: array<vec4f, 16> };
@group(0) @binding(0) var<uniform> u: Params;
@group(0) @binding(1) var src: texture_2d<f32>;
@group(0) @binding(2) var smp: sampler;
@group(0) @binding(3) var tbl: texture_2d<f32>;
@group(0) @binding(4) var lut3: texture_3d<f32>;

@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  var p = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  return vec4f(p[i], 0.0, 1.0);
}

fn U(i: u32) -> f32 { return u.v[i / 4u][i % 4u]; }
fn U3(i: u32) -> vec3f { return vec3f(U(i), U(i + 1u), U(i + 2u)); }
fn res() -> vec2f { return vec2f(textureDimensions(src)); }
fn gmod(x: f32, y: f32) -> f32 { return x - y * floor(x / y); }
fn q8(x: vec3f) -> vec3f { return floor(clamp(x, vec3f(0.0), vec3f(1.0)) * 255.0 + 0.5) / 255.0; }
fn luma(c: vec3f) -> f32 { return dot(c, vec3f(0.299, 0.587, 0.114)); }
fn sstep(e0: f32, e1: f32, x: f32) -> f32 {
  let t = clamp((x - e0) / (e1 - e0), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}
// Texel at an integer pixel position, edge clamped.
fn fetchPx(p: vec2f) -> vec4f {
  let d = vec2i(textureDimensions(src));
  return textureLoad(src, clamp(vec2i(floor(p)), vec2i(0), d - vec2i(1)), 0);
}
// Bilinear at texel-centre coordinates (hardware edge clamp), like the GLSL fetchCont.
fn fetchCont(p: vec2f) -> vec4f { return textureSampleLevel(src, smp, (p + 0.5) / res(), 0.0); }
fn px(fc: vec4f) -> vec2f { return floor(fc.xy); }
fn outRgb(rgb: vec3f, a: f32) -> vec4f { return vec4f(q8(rgb), a); }

fn rgbToHsl01(c: vec3f) -> vec3f {
  let mx = max(max(c.r, c.g), c.b);
  let mn = min(min(c.r, c.g), c.b);
  let l = (mx + mn) / 2.0;
  if (mx == mn) { return vec3f(0.0, 0.0, l); }
  let d = mx - mn;
  var s = d / (mx + mn);
  if (l > 0.5) { s = d / (2.0 - mx - mn); }
  var h: f32;
  if (mx == c.r) { h = (c.g - c.b) / d + select(0.0, 6.0, c.g < c.b); }
  else if (mx == c.g) { h = (c.b - c.r) / d + 2.0; }
  else { h = (c.r - c.g) / d + 4.0; }
  return vec3f(h / 6.0, s, l);
}
fn hueCh(p: f32, q: f32, t0: f32) -> f32 {
  var t = t0;
  if (t < 0.0) { t += 1.0; }
  if (t > 1.0) { t -= 1.0; }
  if (t < 1.0 / 6.0) { return p + (q - p) * 6.0 * t; }
  if (t < 1.0 / 2.0) { return q; }
  if (t < 2.0 / 3.0) { return p + (q - p) * (2.0 / 3.0 - t) * 6.0; }
  return p;
}
fn hslToRgb01(hsl: vec3f) -> vec3f {
  if (hsl.y == 0.0) { return vec3f(hsl.z); }
  var q = hsl.z + hsl.y - hsl.z * hsl.y;
  if (hsl.z < 0.5) { q = hsl.z * (1.0 + hsl.y); }
  let p = 2.0 * hsl.z - q;
  return vec3f(hueCh(p, q, hsl.x + 1.0 / 3.0), hueCh(p, q, hsl.x), hueCh(p, q, hsl.x - 1.0 / 3.0));
}
`,rt=`
// ---- white balance: temperature then tint, each rounded to 8 bits like the two CPU passes -------------------------
@fragment fn fs_wb(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let s = textureLoad(src, vec2i(px(fc)), 0);
  var v = floor(s.rgb * 255.0 + 0.5);
  let t = U(0u) / 100.0;
  if (U(0u) != 0.0) {
    if (t > 0.0) {
      v = vec3f(min(255.0, v.r + t * 51.0), min(255.0, v.g + t * 25.5), max(0.0, v.b - t * 51.0));
    } else {
      v = vec3f(max(0.0, v.r + t * 51.0), max(0.0, v.g + t * 12.75), min(255.0, v.b - t * 51.0));
    }
    v = floor(v + 0.5);
  }
  let n = U(1u) / 100.0;
  if (U(1u) != 0.0) {
    v = vec3f(clamp(v.r + n * 25.5, 0.0, 255.0), clamp(v.g - n * 51.0, 0.0, 255.0), clamp(v.b + n * 25.5, 0.0, 255.0));
    v = floor(v + 0.5);
  }
  return vec4f(v / 255.0, s.a);
}

// ---- fused float pass: tone curve -> colour wheels -> hue curves; tbl row 0 = tone (r), row 1 = hue luts ---------
fn toneSample(x: f32) -> f32 {
  let position = clamp(x, 0.0, 1.0) * 255.0;
  let lower = floor(position);
  let fraction = position - lower;
  let i0 = i32(lower);
  let i1 = min(255, i0 + 1);
  let a = textureLoad(tbl, vec2i(i0, 0), 0).r;
  let b = textureLoad(tbl, vec2i(i1, 0), 0).r;
  return a + (b - a) * fraction;
}
fn hcFetch(i: i32) -> vec4f { return textureLoad(tbl, vec2i(i, 1), 0); }
fn hcSamplePeriodic(x: f32) -> vec4f {
  let wrapped = x - floor(x);
  let position = wrapped * 256.0;
  let lower = floor(position);
  let fraction = position - lower;
  let i0 = i32(lower) % 256;
  let i1 = (i0 + 1) % 256;
  return mix(hcFetch(i0), hcFetch(i1), fraction);
}
fn hcSampleClamped(x: f32) -> vec4f {
  let position = clamp(x, 0.0, 1.0) * 255.0;
  let lower = floor(position);
  let fraction = position - lower;
  let i0 = i32(lower);
  let i1 = min(255, i0 + 1);
  return mix(hcFetch(i0), hcFetch(i1), fraction);
}
fn applyHueCurves(rgb: vec3f) -> vec3f {
  let c = clamp(rgb, vec3f(0.0), vec3f(1.0));
  let lumaY = dot(c, vec3f(0.2126, 0.7152, 0.0722));
  let hsl = rgbToHsl01(c);
  let weight = smoothstep(0.0, 0.08, hsl.y);
  let byHue = hcSamplePeriodic(hsl.x);
  let byLuma = hcSampleClamped(lumaY);
  let satGain = (1.0 + (2.0 * byHue.r - 1.0) * weight) * (2.0 * byLuma.a);
  let nextHue = hsl.x + (byHue.g - 0.5) * 0.5 * weight;
  let nextSat = clamp(hsl.y * satGain, 0.0, 1.0);
  let nextLight = clamp(hsl.z + (byHue.b - 0.5) * 0.5 * weight, 0.0, 1.0);
  return hslToRgb01(vec3f(nextHue - floor(nextHue), nextSat, nextLight));
}
@fragment fn fs_fused(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let s = textureLoad(src, vec2i(px(fc)), 0);
  var rgb = s.rgb;
  if (U(0u) > 0.5) { rgb = vec3f(toneSample(rgb.r), toneSample(rgb.g), toneSample(rgb.b)); }
  if (U(1u) > 0.5) {
    let lm = dot(rgb, vec3f(0.299, 0.587, 0.114));
    let shadowWeight = 1.0 - smoothstep(0.0, 0.5, lm);
    let highlightWeight = smoothstep(0.5, 1.0, lm);
    let midtoneWeight = 1.0 - shadowWeight - highlightWeight;
    var w = rgb;
    w += U3(4u) * shadowWeight;
    w += U3(8u) * midtoneWeight;
    w += U3(12u) * highlightWeight;
    w += U(7u) * shadowWeight;
    w = pow(max(w, vec3f(0.0)), vec3f(1.0 / U(11u)));
    w = w * (1.0 + (U(15u) - 1.0) * highlightWeight);
    rgb = clamp(w, vec3f(0.0), vec3f(1.0));
  }
  if (U(2u) > 0.5) { rgb = applyHueCurves(rgb); }
  return outRgb(rgb, s.a);
}

// ---- version 1 Basic Correction: the 8-bit tone table (tbl row 0, r) ----------------------------------------------
@fragment fn fs_tone8(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let s = textureLoad(src, vec2i(px(fc)), 0);
  let v = vec3i(floor(s.rgb * 255.0 + 0.5));
  let o = vec3f(
    textureLoad(tbl, vec2i(v.r, 0), 0).r,
    textureLoad(tbl, vec2i(v.g, 0), 0).r,
    textureLoad(tbl, vec2i(v.b, 0), 0).r);
  return outRgb(o, s.a);
}

// ---- vignette on 8-bit values; v0 = (amount, midpoint, roundness, feather), v1 = (aspect, width, height) ---------
fn vignetteWeight(nx: f32, ny: f32, aspect: f32) -> f32 {
  let ellipse = length(vec2f(nx, ny)) / sqrt(2.0);
  let circle = length(vec2f(nx * aspect, ny)) / length(vec2f(aspect, 1.0));
  let rect = max(abs(nx), abs(ny));
  let roundness = clamp(U(2u), -1.0, 1.0);
  var dist = ellipse + (rect - ellipse) * -roundness;
  if (roundness >= 0.0) { dist = ellipse + (circle - ellipse) * roundness; }
  let midpoint = clamp(U(1u), 0.0, 1.0);
  let feather = clamp(U(3u), 0.0, 1.0);
  let edge0 = clamp(midpoint - feather * 0.5, 0.0, 1.0);
  let edge1 = max(edge0 + 1e-3, midpoint + feather * 0.5);
  return sstep(edge0, edge1, dist);
}
@fragment fn fs_vignette(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let p = px(fc);
  let s = textureLoad(src, vec2i(p), 0);
  let amount = clamp(U(0u), -1.0, 1.0);
  let nx = ((p.x + 0.5) / U(5u)) * 2.0 - 1.0;
  let ny = ((p.y + 0.5) / U(6u)) * 2.0 - 1.0;
  let weight = vignetteWeight(nx, ny, U(4u));
  if (weight == 0.0) { return s; }
  let v = floor(s.rgb * 255.0 + 0.5);
  var o: vec3f;
  if (amount < 0.0) {
    o = floor(v * (1.0 + amount * weight) + 0.5);
  } else {
    o = floor(v + (255.0 - v) * (amount * weight) + 0.5);
  }
  return vec4f(clamp(o, vec3f(0.0), vec3f(255.0)) / 255.0, s.a);
}

// ---- RGB curves: tbl row 0 = (red, green, blue, master) byte tables -------------------------------------------------
@fragment fn fs_curves(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let s = textureLoad(src, vec2i(px(fc)), 0);
  let v = vec3i(floor(s.rgb * 255.0 + 0.5));
  let r = textureLoad(tbl, vec2i(v.r, 0), 0).r;
  let g = textureLoad(tbl, vec2i(v.g, 0), 0).g;
  let b = textureLoad(tbl, vec2i(v.b, 0), 0).b;
  let mr = vec3i(floor(vec3f(r, g, b) * 255.0 + 0.5));
  return vec4f(
    textureLoad(tbl, vec2i(mr.x, 0), 0).a,
    textureLoad(tbl, vec2i(mr.y, 0), 0).a,
    textureLoad(tbl, vec2i(mr.z, 0), 0).a,
    s.a);
}

// ---- hue / sat / lum bands: v0..v1 hue (deg), v2..v3 saturation, v4..v5 luminance ---------------------------------
@fragment fn fs_hsl(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let s = textureLoad(src, vec2i(px(fc)), 0);
  let c = floor(s.rgb * 255.0 + 0.5) / 255.0;
  var hsl = rgbToHsl01(c);
  let idx = u32(floor(hsl.x * 8.0)) % 8u;
  hsl.x = gmod(hsl.x + U(idx) / 360.0 + 1.0, 1.0);
  hsl.y = clamp(hsl.y + U(8u + idx), 0.0, 1.0);
  hsl.z = clamp(hsl.z + U(16u + idx), 0.0, 1.0);
  return outRgb(hslToRgb01(hsl), s.a);
}

// ---- LUTs: v0 = (size, intensity); 3D table in lut3 (red fastest) ---------------------------------------------------
fn lutTexel(p: vec3i) -> vec3f { return textureLoad(lut3, p, 0).rgb; }
fn sampleLut3d(c: vec3f) -> vec3f {
  let m = U(0u) - 1.0;
  let idx = clamp(c, vec3f(0.0), vec3f(1.0)) * m;
  let f0 = floor(idx);
  let fr = idx - f0;
  let i0 = vec3i(f0);
  let i1 = min(i0 + vec3i(1), vec3i(i32(m)));
  let c00 = mix(lutTexel(vec3i(i0.x, i0.y, i0.z)), lutTexel(vec3i(i1.x, i0.y, i0.z)), fr.x);
  let c10 = mix(lutTexel(vec3i(i0.x, i1.y, i0.z)), lutTexel(vec3i(i1.x, i1.y, i0.z)), fr.x);
  let c01 = mix(lutTexel(vec3i(i0.x, i0.y, i1.z)), lutTexel(vec3i(i1.x, i0.y, i1.z)), fr.x);
  let c11 = mix(lutTexel(vec3i(i0.x, i1.y, i1.z)), lutTexel(vec3i(i1.x, i1.y, i1.z)), fr.x);
  return mix(mix(c00, c10, fr.y), mix(c01, c11, fr.y), fr.z);
}
@fragment fn fs_lut3(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let s = textureLoad(src, vec2i(px(fc)), 0);
  let c = floor(s.rgb * 255.0 + 0.5) / 255.0;
  let k = U(1u);
  return outRgb(c * (1.0 - k) + sampleLut3d(c) * k, s.a);
}
// Exact 1D per-channel curve over the file's domain (tbl row 0); v1 = domainMin, v2 = domainMax.
fn curveCh(v: f32, ch: u32, m: f32, dmin: f32, dmax: f32) -> f32 {
  let t = clamp((v - dmin) / (dmax - dmin), 0.0, 1.0);
  let p = t * m;
  let i0 = i32(min(floor(p), m));
  let i1 = min(i0 + 1, i32(m));
  let f = p - f32(i0);
  let a = textureLoad(tbl, vec2i(i0, 0), 0);
  let b = textureLoad(tbl, vec2i(i1, 0), 0);
  var x = a.r;
  var y = b.r;
  if (ch == 1u) { x = a.g; y = b.g; }
  if (ch == 2u) { x = a.b; y = b.b; }
  return x * (1.0 - f) + y * f;
}
@fragment fn fs_lut1(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let s = textureLoad(src, vec2i(px(fc)), 0);
  let c = floor(s.rgb * 255.0 + 0.5) / 255.0;
  let m = U(0u) - 1.0;
  let k = U(1u);
  let dmin = U3(4u);
  let dmax = U3(8u);
  let o = vec3f(curveCh(c.r, 0u, m, dmin.x, dmax.x), curveCh(c.g, 1u, m, dmin.y, dmax.y), curveCh(c.b, 2u, m, dmin.z, dmax.z));
  return outRgb(c * (1.0 - k) + o * k, s.a);
}
`,it=`
fn lumaOf(p: vec2f) -> f32 { return luma(fetchPx(p).rgb); }

// ---- HSL Secondary (qualifier + matte + correction) ----------------------------------------------------------------
fn hs_rgb2hsl(c: vec3f) -> vec3f {
  let mx = max(c.r, max(c.g, c.b));
  let mn = min(c.r, min(c.g, c.b));
  let l = (mx + mn) * 0.5;
  let d = mx - mn;
  var s = 0.0;
  var h = 0.0;
  if (d > 0.0) {
    s = d / (mx + mn);
    if (l > 0.5) { s = d / (2.0 - mx - mn); }
    if (mx == c.r) { h = gmod((c.g - c.b) / d, 6.0); }
    else if (mx == c.g) { h = (c.b - c.r) / d + 2.0; }
    else { h = (c.r - c.g) / d + 4.0; }
    h = h * 60.0;
  }
  return vec3f(h, s, l);
}
fn circDist(a: f32, b: f32) -> f32 { let d = abs(a - b); return min(d, 360.0 - d); }
fn linW(v: f32, lo: f32, hi: f32, soft: f32) -> f32 {
  if (v >= lo && v <= hi) { return 1.0; }
  if (soft <= 0.0) { return 0.0; }
  var d = v - hi;
  if (v < lo) { d = lo - v; }
  return clamp(1.0 - d / soft, 0.0, 1.0);
}
fn hueW(h: f32) -> f32 {
  let hMin = U(0u);
  let hMax = U(1u);
  let hSoft = U(2u);
  if (hMax - hMin >= 359.999) { return 1.0; }
  var inside = h >= hMin || h <= hMax;
  if (hMin <= hMax) { inside = h >= hMin && h <= hMax; }
  if (inside) { return 1.0; }
  if (hSoft <= 0.0) { return 0.0; }
  let d = min(circDist(h, hMin), circDist(h, hMax));
  return clamp(1.0 - d / hSoft, 0.0, 1.0);
}
fn rawAt(p: vec2f) -> f32 {
  let hsl = hs_rgb2hsl(fetchPx(p).rgb);
  return hueW(hsl.x) * linW(hsl.y, U(3u), U(4u), U(5u)) * linW(hsl.z, U(6u), U(7u), U(8u));
}
fn latOff(k: f32) -> f32 {
  let m = floor(abs(k) * U(9u) / 2.0 + 0.5);
  return select(m, -m, k < 0.0);
}
fn maskCover(p: vec2f) -> f32 {
  let c = vec2f(U(13u), U(14u)) * res();
  let h = vec2f(U(15u), U(16u)) * res();
  var cover = 0.0;
  if (h.x > 0.0 && h.y > 0.0) {
    var inside: f32;
    if (U(12u) > 1.5) {
      inside = min(h.x - abs(p.x - c.x), h.y - abs(p.y - c.y));
    } else {
      let q = length((p - c) / h);
      inside = (1.0 - q) * min(h.x, h.y);
    }
    let feather = U(17u);
    if (feather <= 0.0) { cover = select(0.0, 1.0, inside >= 0.0); }
    else { cover = clamp(0.5 + inside / feather, 0.0, 1.0); }
  }
  if (U(18u) > 0.5) { return 1.0 - cover; }
  return cover;
}
fn matteAt(p: vec2f) -> f32 {
  var m: f32;
  if (U(9u) > 0.0) {
    var sum = 0.0;
    for (var j: i32 = -2; j <= 2; j++) {
      for (var i: i32 = -2; i <= 2; i++) {
        sum += rawAt(p + vec2f(latOff(f32(i)), latOff(f32(j))));
      }
    }
    m = sum / 25.0;
    if (U(10u) > 0.0) {
      let lo = 0.45 * U(10u);
      m = smoothstep(lo, 1.0 - lo, m);
    }
  } else {
    m = rawAt(p);
  }
  if (U(11u) > 0.5) { m = 1.0 - m; }
  if (U(12u) > 0.5) { m = m * maskCover(p + 0.5); }
  return m;
}
@fragment fn fs_hslsec(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let p = px(fc);
  let s = fetchPx(p);
  let view = U(28u);
  if (view > 3.5) { return outRgb(s.rgb, s.a); }
  let m = matteAt(p);
  if (view > 0.5) {
    var o: vec3f;
    if (view < 1.5) { o = s.rgb * 0.5 * (1.0 - m * 0.7) + vec3f(1.0, 0.2, 0.4) * m * 0.7; }
    else if (view < 2.5) { o = vec3f(m); }
    else { o = vec3f(select(0.0, 1.0, m >= 0.5)); }
    return outRgb(o, s.a);
  }
  var c = s.rgb + vec3f(U(19u) + U(22u), U(20u) + U(23u), U(21u) + U(24u));
  c = (c - 0.5) * U(25u) + 0.5;
  let y = luma(c);
  c = vec3f(y) + (c - vec3f(y)) * U(26u);
  if (U(27u) > 0.0) {
    var acc = vec3f(0.0);
    for (var dy: i32 = -1; dy <= 1; dy++) {
      for (var dx: i32 = -1; dx <= 1; dx++) {
        acc += fetchPx(p + vec2f(f32(dx), f32(dy))).rgb;
      }
    }
    c += U(27u) * (s.rgb - acc / 9.0);
  }
  c = clamp(c, vec3f(0.0), vec3f(1.0));
  return outRgb(mix(s.rgb, c, m), s.a);
}

// ---- Lumetri Creative: lift, sharpen, vibrance, shadow / highlight tint --------------------------------------------
fn hueDeg(c: vec3f) -> f32 {
  let mx = max(c.r, max(c.g, c.b));
  let mn = min(c.r, min(c.g, c.b));
  let d = mx - mn;
  if (d <= 0.0) { return 0.0; }
  var h: f32;
  if (mx == c.r) {
    h = (c.g - c.b) / d;
    if (h < 0.0) { h += 6.0; }
  } else if (mx == c.g) { h = (c.b - c.r) / d + 2.0; }
  else { h = (c.r - c.g) / d + 4.0; }
  return h * 60.0;
}
fn skinWeight(h: f32) -> f32 {
  let dh = abs(gmod(gmod(h - 25.0 + 180.0, 360.0) + 360.0, 360.0) - 180.0);
  return 1.0 - sstep(20.0, 50.0, dh);
}
@fragment fn fs_creative(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let p = px(fc);
  let s = fetchPx(p);
  var c = s.rgb;
  let lift = U(0u);
  let sharpen = U(1u);
  let vibrance = U(2u);
  if (sharpen > 0.0) {
    var blur = 0.0;
    for (var j: i32 = -1; j <= 1; j++) {
      for (var i: i32 = -1; i <= 1; i++) {
        let w = select(1.0, 2.0, i == 0) * select(1.0, 2.0, j == 0);
        blur += lumaOf(p + vec2f(f32(i), f32(j))) * w;
      }
    }
    blur = blur / 16.0;
    c = clamp(c + sharpen * (luma(c) - blur), vec3f(0.0), vec3f(1.0));
  }
  if (lift > 0.0) { c = vec3f(lift) + c * (1.0 - lift); }
  if (vibrance != 0.0) {
    let mx = max(c.r, max(c.g, c.b));
    let mn = min(c.r, min(c.g, c.b));
    var sat = 0.0;
    if (mx > 0.0) { sat = (mx - mn) / mx; }
    let protect = 1.0 - 0.8 * skinWeight(hueDeg(c));
    var kk = vibrance * sat;
    if (vibrance > 0.0) { kk = vibrance * (1.0 - sat); }
    let k = 1.0 + kk * protect;
    let y = luma(c);
    c = vec3f(y) + (c - vec3f(y)) * k;
  }
  let sh = U3(3u);
  let hi = U3(6u);
  if (any(sh != vec3f(0.0)) || any(hi != vec3f(0.0))) {
    let y = clamp(luma(c), 0.0, 1.0);
    let ws = 1.0 - sstep(0.0, U(9u), y);
    let wh = sstep(U(9u), 1.0, y);
    c = c + sh * ws + hi * wh;
  }
  return outRgb(c, s.a);
}

// ---- Lens correction -----------------------------------------------------------------------------------------------
@fragment fn fs_lens(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let r = res();
  let hf = r * 0.5;
  let norm = length(r) * 0.5;
  let q = ((px(fc) + 0.5 - hf) / norm) * U(4u);
  let r2 = dot(q, q);
  let k1 = U(0u);
  let k2 = U(1u);
  let p1 = U(2u);
  let p2 = U(3u);
  let radial = 1.0 + k1 * r2 + k2 * r2 * r2;
  let d = vec2f(
    q.x * radial + 2.0 * p1 * q.x * q.y + p2 * (r2 + 2.0 * q.x * q.x),
    q.y * radial + p1 * (r2 + 2.0 * q.y * q.y) + 2.0 * p2 * q.x * q.y);
  let g = fetchCont(hf + d * norm - 0.5);
  let rr = fetchCont(hf + d * (norm * U(5u)) - 0.5).r;
  let bb = fetchCont(hf + d * (norm * U(6u)) - 0.5).b;
  let gain = 1.0 + U(7u) * dot(d, d);
  return outRgb(vec3f(rr, g.g, bb) * gain, g.a);
}

// ---- Repair: Dehaze ------------------------------------------------------------------------------------------------
@fragment fn fs_dehaze(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let p = px(fc);
  let s = fetchPx(p);
  let amount = U(0u);
  let stepPx = U(1u);
  let sky = U(2u);
  if (amount == 0.0) { return outRgb(s.rgb, s.a); }
  let r = res();
  var best = -1.0;
  var light = vec3f(1.0);
  for (var j: i32 = 0; j < 8; j++) {
    for (var i: i32 = 0; i < 8; i++) {
      let q = min(floor((vec2f(f32(i), f32(j)) + 0.5) / 8.0 * r), r - 1.0);
      let c = fetchPx(q).rgb;
      let m = min(c.r, min(c.g, c.b));
      if (m > best) { best = m; light = c; }
    }
  }
  light = max(light, vec3f(0.55));
  if (amount < 0.0) {
    let h = -amount * 0.6;
    return outRgb(s.rgb * (1.0 - h) + light * h, s.a);
  }
  let omega = 0.95 * amount;
  var mn = 1.0;
  var sum = 0.0;
  for (var j: i32 = -2; j <= 2; j++) {
    for (var i: i32 = -2; i <= 2; i++) {
      let off = floor(vec2f(f32(i), f32(j)) * stepPx + 0.5);
      let c = fetchPx(p + off).rgb / light;
      let v = min(c.r, min(c.g, c.b));
      mn = min(mn, v);
      sum += v;
    }
  }
  let d = clamp(mn + (sum / 25.0 - mn) * 0.35, 0.0, 1.0);
  var t = max(1.0 - omega * d, 0.25);
  t = t + (1.0 - t) * (sky * sstep(0.8, 0.98, d));
  return outRgb((s.rgb - light) / t + light, s.a);
}

// ---- Repair: Deflicker (per-channel gain; the gains are measured on the CPU from a thumbnail) -----------------------
@fragment fn fs_deflicker(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let c = textureLoad(src, vec2i(px(fc)), 0);
  return outRgb(c.rgb * U3(0u), c.a);
}

// ---- Repair: Deband -------------------------------------------------------------------------------------------------
fn hashU(a: i32, b: i32, c: i32) -> f32 {
  var h = u32(a) * 374761393u + u32(b) * 668265263u;
  h += u32(c) * 2147483647u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  h ^= (h >> 16u);
  return f32(h) / 4294967296.0;
}
@fragment fn fs_deband(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let p = px(fc);
  let s = fetchPx(p);
  var c = s.rgb;
  let ix = i32(p.x);
  let iy = i32(p.y);
  let thr = U(0u);
  let radius = U(1u);
  let iters = U(2u);
  let amp = U(3u);
  if (thr > 0.0) {
    for (var it: i32 = 1; it <= 4; it++) {
      if (f32(it) > iters) { break; }
      let theta = hashU(ix, iy, 2 * it) * 6.283185307179586;
      let rho = max(1.0, radius * (f32(it) / iters) * (0.5 + 0.5 * hashU(ix, iy, 2 * it + 1)));
      let d = vec2f(cos(theta), sin(theta)) * rho;
      let e = vec2f(-d.y, d.x);
      let t0 = fetchPx(floor(p + d + 0.5)).rgb;
      let t1 = fetchPx(floor(p - d + 0.5)).rgb;
      let t2 = fetchPx(floor(p + e + 0.5)).rgb;
      let t3 = fetchPx(floor(p - e + 0.5)).rgb;
      let m = max(max(abs(t0 - c), abs(t1 - c)), max(abs(t2 - c), abs(t3 - c)));
      if (max(m.r, max(m.g, m.b)) < thr) { c = (t0 + t1 + t2 + t3) * 0.25; }
    }
  }
  if (amp > 0.0) { c = c + (hashU(ix, iy, 977) * 2.0 - 1.0) * amp; }
  return outRgb(c, s.a);
}

// ---- Present: straight 8-bit rgba -> premultiplied canvas ----------------------------------------------------------
@fragment fn fs_present(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let s = textureLoad(src, vec2i(px(fc)), 0);
  return vec4f(s.rgb * s.a, s.a);
}
`,nt=tt+rt+it,oe=32,st=Object.keys(Ee);function ot(a){return st.includes(a)}function z(a,r){return typeof a=="number"&&Number.isFinite(a)?a:r}const he=new WeakMap;let at=1;function ut(a){let r=he.get(a);return r===void 0&&(r=at++,he.set(a,r)),r}function G(a){const r=new Array(se).fill(0);for(let e=0;e<a.length&&e<se;e++)r[e]=a[e];return r}function Ce(a,r){return{key:`${r?"tone8":"tone"}:${a.exposure},${a.contrast},${a.highlights},${a.shadows},${a.whites},${a.blacks}`,width:$,height:1,build(){const e=new Float32Array($*4),i=r?ze(a):Be(a);for(let t=0;t<$;t++)e[t*4]=r?i[t]/255:i[t];return e}}}function lt(a){const r=e=>e.map(i=>`${i.x},${i.y}`).join(";");return{key:`curves:${r(a.red)}|${r(a.green)}|${r(a.blue)}|${r(a.rgb)}`,width:256,height:1,build(){const e=k(a.red),i=k(a.green),t=k(a.blue),n=k(a.rgb),s=new Float32Array(256*4);for(let o=0;o<256;o++)s[o*4]=e[o]/255,s[o*4+1]=i[o]/255,s[o*4+2]=t[o]/255,s[o*4+3]=n[o]/255;return s}}}function me(a,r){const e=xe(a);if(!e.toneCurve&&!e.wheels&&!e.hueLuts)return null;const i=e.wheels,t=new Array(16).fill(0);t[0]=e.toneCurve?1:0,t[1]=i?1:0,t[2]=e.hueLuts?1:0,i&&(t[4]=i.shadows.r,t[5]=i.shadows.g,t[6]=i.shadows.b,t[7]=i.shadowsLift,t[8]=i.midtones.r,t[9]=i.midtones.g,t[10]=i.midtones.b,t[11]=i.midtonesGamma>0?i.midtonesGamma:1,t[12]=i.highlights.r,t[13]=i.highlights.g,t[14]=i.highlights.b,t[15]=i.highlightsGain);const n=a.tone&&e.toneCurve?Ce(a.tone,!1).key:"none",s=a.hueCurves&&e.hueLuts?JSON.stringify(a.hueCurves):"none",o={key:`fused:${n}|${s}`,width:Math.max($,ne),height:2,build(){const u=new Float32Array(2048);if(e.toneCurve)for(let l=0;l<256;l++)u[l*4]=e.toneCurve[l];return e.hueLuts&&u.set(be(e.hueLuts),256*4),u}};return{entry:"fs_fused",uniforms:G(t),table:o,label:r}}function de(a,r){if(!_e(a))return null;const e=a.intensity;if(Te(a.curve1d)){const t=a.curve1d,n=[t.size,e,0,0,...t.domainMin,0,...t.domainMax,0];return{entry:"fs_lut1",uniforms:G(n),table:{key:`lut1d:${ut(t)}`,width:t.size,height:1,build:()=>ye(t)},label:r}}const i=a.size;return{entry:"fs_lut3",uniforms:G([i,e]),lut3:{source:a,size:i,build:()=>we(Ue(a),i*i*i)},label:r}}function ct(a){const r=new Array(24).fill(0);for(let e=0;e<8;e++)r[e]=z(a.hue[e],0),r[8+e]=z(a.saturation[e],0),r[16+e]=z(a.luminance[e],0);return{entry:"fs_hsl",uniforms:G(r),label:"hsl"}}function ge(a,r,e){return{entry:"fs_vignette",uniforms:G([a.amount,a.midpoint,a.roundness,a.feather,r/e,r,e]),label:"vignette"}}function ve(a){const r=z(a.temperature,0),e=z(a.tint,0);return r===0&&e===0?null:{entry:"fs_wb",uniforms:G([r,e]),label:"white-balance"}}function ft(a,r,e){if(Fe(a))return[];const i=Ie(a),t=[],n=o=>{o&&t.push(o)};if(i.inputLut){const o=de(i.inputLut,"input-lut");if(!o)return null;t.push(o)}i.whiteBalanceFirst&&n(ve(a)),i.legacyWheels&&n(me({wheels:i.legacyWheels},"wheels")),i.fused&&n(me(i.fused,"fused"));const s=i.cpu;if(s){if(s.tone&&t.push({entry:"fs_tone8",uniforms:G([]),table:Ce(s.tone,!0),label:"tone"}),s.vignette&&!s.vignetteLast&&t.push(ge(s.vignette,r,e)),s.curves&&t.push({entry:"fs_curves",uniforms:G([]),table:lt(s.curves),label:"curves"}),s.lut){const o=de(s.lut,"lut");if(!o)return null;t.push(o)}s.hsl&&t.push(ct(s.hsl)),s.vignette&&s.vignetteLast&&t.push(ge(s.vignette,r,e))}return i.whiteBalanceFirst||n(ve(a)),t}function ht(a,r){const e=a.type;if(!Oe(e)||!ot(e))return"unsupported";if(Ne(e,a.params))return null;const i=Xe(e,a.params,r),n=Ee[e].map(s=>z(i[s],0));return{entry:et[e],uniforms:G(n),label:e}}function yt(a,r,e,i){if(e<=0||i<=0)return null;const t=[];for(const n of a){if(!n.enabled||qe(n.type))continue;const s=ht(n,i);if(s==="unsupported")return null;s&&t.push(s)}if(r){const n=ft(r,e,i);if(!n)return null;t.push(...n)}return t.length>oe?null:{passes:t}}const ae="rgba8unorm",F=256,mt=48,dt=4;function Le(){return typeof navigator<"u"&&typeof navigator.gpu<"u"&&navigator.gpu!==null&&typeof OffscreenCanvas<"u"}let j=null;async function gt(){if(!Le())return null;try{const a=await Ve();if(!a||He(a))return null;const r=await a.requestDevice(),e=r.createShaderModule({code:nt}),i=r.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform",hasDynamicOffset:!0}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"unfilterable-float"}},{binding:4,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"unfilterable-float",viewDimension:"3d"}}]}),t=r.createTexture({size:[1,1],format:"rgba32float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),n=r.createTexture({size:[1,1,1],dimension:"3d",format:"rgba32float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),s={device:r,module:e,layout:i,pipelineLayout:r.createPipelineLayout({bindGroupLayouts:[i]}),sampler:r.createSampler({magFilter:"linear",minFilter:"linear",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),dummyTable:t,dummyLut3:n,pipelines:new Map,pending:new Map,usable:!0},o=u=>{s.usable&&console.warn(`[GpuGradeChain] disabled, clips fall back to the Canvas2D grade: ${u}`),s.usable=!1};return r.lost.then(u=>{o(`device lost (${u.reason}) ${u.message}`),j=null}),r.addEventListener("uncapturederror",u=>{o(String(u.error?.message??"uncaptured error"))}),s}catch{return null}}function ue(){return j??=gt().then(a=>(a||(j=null),a)),j}async function wt(){const a=await ue();return a?.usable?a.device:null}async function pe(a,r){const e=a.pipelines.get(r);if(e)return e;const i=a.pending.get(r);if(i)return i;const t=(async()=>{try{const n=await a.device.createRenderPipelineAsync({layout:a.pipelineLayout,vertex:{module:a.module,entryPoint:"vs"},fragment:{module:a.module,entryPoint:r,targets:[{format:ae}]},primitive:{topology:"triangle-list"}});return a.pipelines.set(r,n),n}catch(n){return console.warn(`[GpuGradeChain] pipeline ${r} failed to build`,n),null}finally{a.pending.delete(r)}})();return a.pending.set(r,t),t}class Ut{targets=null;canvas=null;context=null;uniformBuffer=null;uniformBufferDevice=null;uniformData=new Float32Array(F/4*(oe+1));tables=new Map;lut3=new Map;disposed=!1;totalCpuMs=0;broken=!1;stats={frames:0,fallbacks:0,passes:0,readbacks:0,lastCpuMs:0,meanCpuMs:0};static isSupported(){return Le()}async warmUp(r){const e=await ue();if(!e?.usable)return!1;const i=new Set(r.passes.map(n=>n.entry));return i.add("fs_present"),(await Promise.all([...i].map(n=>pe(e,n)))).every(n=>n!==null)}async run(r,e){if(this.disposed||e.passes.length===0)return null;const i=await this.tryRun(r,e);return i||this.stats.fallbacks++,i}async tryRun(r,e){const i=await ue();if(!i?.usable||this.disposed)return this.broken=!0,null;const{device:t}=i,n=r.width,s=r.height;if(n<=0||s<=0||n>t.limits.maxTextureDimension2D||s>t.limits.maxTextureDimension2D)return null;const o=[...new Set([...e.passes.map(c=>c.entry),"fs_present"])],u=await Promise.all(o.map(c=>pe(i,c)));if(u.some(c=>c===null)||!i.usable||this.disposed)return this.broken=!0,null;const l=new Map(o.map((c,h)=>[c,u[h]])),g=performance.now();try{const c=this.ensureTargets(t,n,s),h=this.ensureCanvas(t,n,s);if(!h||!this.canvas)return this.broken=!0,null;const m=this.ensureUniformBuffer(t);t.queue.copyExternalImageToTexture({source:r},{texture:c.source,premultipliedAlpha:!1},[n,s]),this.uniformData.fill(0);const v=e.passes.length;e.passes.forEach((_,E)=>this.uniformData.set(_.uniforms.slice(0,se),E*F/4)),t.queue.writeBuffer(m,0,this.uniformData,0,(v+1)*F/4);const y=t.createCommandEncoder();let w=c.source,b=c.ping;const p=(_,E,P)=>{const S=_?_.entry:"fs_present",B=t.createBindGroup({layout:i.layout,entries:[{binding:0,resource:{buffer:m,offset:0,size:F}},{binding:1,resource:w.createView()},{binding:2,resource:i.sampler},{binding:3,resource:this.tableView(i,_?.table)},{binding:4,resource:this.lut3View(i,_)}]}),A=y.beginRenderPass({colorAttachments:[{view:P.createView(),loadOp:"clear",clearValue:{r:0,g:0,b:0,a:0},storeOp:"store"}]});A.setPipeline(l.get(S)),A.setBindGroup(0,B,[E*F]),A.draw(3),A.end()};e.passes.forEach((_,E)=>{p(_,E,b),w=b,b=b===c.ping?c.pong:c.ping}),p(null,v,h.getCurrentTexture()),t.queue.submit([y.finish()]);const x=this.detach(),f=performance.now()-g;return this.stats.frames++,this.stats.passes+=e.passes.length+1,this.stats.lastCpuMs=f,this.totalCpuMs+=f,this.stats.meanCpuMs=this.totalCpuMs/this.stats.frames,x}catch(c){return console.warn("[GpuGradeChain] frame failed, using the Canvas2D grade",c),this.broken=!0,null}}detach(){return this.canvas.transferToImageBitmap()}ensureTargets(r,e,i){const t=this.targets;if(t&&t.width===e&&t.height===i)return t;this.destroyTargets();const n=s=>r.createTexture({size:[e,i],format:ae,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT|s});return this.targets={width:e,height:i,source:n(GPUTextureUsage.COPY_DST),ping:n(0),pong:n(0)},this.targets}ensureCanvas(r,e,i){if(this.canvas||(this.canvas=new OffscreenCanvas(e,i),this.context=null),(this.canvas.width!==e||this.canvas.height!==i)&&(this.canvas.width=e,this.canvas.height=i),!this.context){const n=this.canvas.getContext("webgpu");if(!n)return null;n.configure({device:r,format:ae,alphaMode:"premultiplied",usage:GPUTextureUsage.RENDER_ATTACHMENT}),this.context=n}return this.context}ensureUniformBuffer(r){return(!this.uniformBuffer||this.uniformBufferDevice!==r)&&(this.uniformBuffer?.destroy(),this.uniformBuffer=r.createBuffer({size:F*(oe+1),usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.uniformBufferDevice=r),this.uniformBuffer}tableView(r,e){if(!e)return r.dummyTable.createView();let i=this.tables.get(e.key);if(i)this.tables.delete(e.key);else if(i=r.device.createTexture({size:[e.width,e.height],format:"rgba32float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),r.device.queue.writeTexture({texture:i},e.build(),{bytesPerRow:e.width*16,rowsPerImage:e.height},[e.width,e.height]),this.tables.size>=mt){const t=this.tables.keys().next().value;this.tables.get(t)?.destroy(),this.tables.delete(t)}return this.tables.set(e.key,i),i.createView()}lut3View(r,e){const i=e?.lut3;if(!i)return r.dummyLut3.createView({dimension:"3d"});let t=this.lut3.get(i.source);if(t)this.lut3.delete(i.source);else{const n=i.size;if(t=r.device.createTexture({size:[n,n,n],dimension:"3d",format:"rgba32float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),r.device.queue.writeTexture({texture:t},i.build(),{bytesPerRow:n*16,rowsPerImage:n},[n,n,n]),this.lut3.size>=dt){const s=this.lut3.keys().next().value;this.lut3.get(s)?.destroy(),this.lut3.delete(s)}}return this.lut3.set(i.source,t),t.createView({dimension:"3d"})}destroyTargets(){this.targets&&(this.targets.source.destroy(),this.targets.ping.destroy(),this.targets.pong.destroy(),this.targets=null)}dispose(){this.disposed=!0,this.destroyTargets();for(const r of this.tables.values())r.destroy();for(const r of this.lut3.values())r.destroy();this.tables.clear(),this.lut3.clear(),this.uniformBuffer?.destroy(),this.uniformBuffer=null,this.context=null,this.canvas=null}}export{_t as C,Ut as G,Ze as L,I as R,Le as a,He as b,k as c,Tt as d,wt as g,Re as i,yt as p,Ve as r};
