import{ak as A,al as h}from"./index-CW5skGQ9.js";import{g as P}from"./gpu-grade-chain-C-KGuSIw.js";import"./split-edit-MLq-GV5p.js";import"./react-Cu4EqNcC.js";import"./radix-BA2g08mc.js";import"./zustand-DTDpv2so.js";import"./gl-context-BUfdurFg.js";import"./pro-effects-WOAbCOZL.js";const O="rgba8unorm",_="r8unorm",m=256;function R(){return S.replaceAll("__TAPS__",A.map(f=>f.toFixed(9)).join(", ")).replaceAll("__YR__",String(h.r)).replaceAll("__YG__",String(h.g)).replaceAll("__YB__",String(h.b)).replaceAll("__YO__",String(h.offset))}const S=`
@group(0) @binding(0) var src : texture_2d<f32>;

@vertex fn vs(@builtin(vertex_index) i : u32) -> @builtin(position) vec4f {
  var p = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  return vec4f(p[i], 0.0, 1.0);
}

fn lumaOf(c : vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
fn code(v : f32, lo : f32, hi : f32) -> f32 { return clamp(floor(v + 0.5), lo, hi) / 255.0; }

@fragment fn fs_y(@builtin(position) pos : vec4f) -> @location(0) f32 {
  let c = textureLoad(src, vec2i(pos.xy), 0).rgb;
  let v = vec3i(round(c * 255.0));
  // Fixed-point luma (I420_LUMA_FIXED in export/yuv420-sdr.ts): within one code value of ffmpeg's own conversion.
  let y = (v.r * __YR__ + v.g * __YG__ + v.b * __YB__ + __YO__) >> 15u;
  return f32(y) / 255.0;
}

fn chromaOf(c : vec3f, blue : bool) -> f32 {
  let y = lumaOf(c);
  if (blue) { return 224.0 * (c.b - y) / 1.8556; }
  return 224.0 * (c.r - y) / 1.5748;
}

// Horizontal mean of a pixel pair on each source row (clamped), then the 8-tap vertical filter of swscale's bicubic
// downscale (see I420_CHROMA_TAPS in export/yuv420-sdr.ts).
fn chroma(cx : i32, cy : i32, blue : bool) -> f32 {
  var taps = array<f32, 8>(__TAPS__);
  let maxRow = i32(textureDimensions(src).y) - 1;
  var acc = 0.0;
  for (var k = 0; k < 8; k++) {
    let row = clamp(cy * 2 - 3 + k, 0, maxRow);
    let a = textureLoad(src, vec2i(cx * 2, row), 0).rgb;
    let b = textureLoad(src, vec2i(cx * 2 + 1, row), 0).rgb;
    acc += taps[k] * (chromaOf(a, blue) + chromaOf(b, blue)) * 0.5;
  }
  return 128.0 + acc;
}

@fragment fn fs_cb(@builtin(position) pos : vec4f) -> @location(0) f32 {
  return code(chroma(i32(pos.x), i32(pos.y), true), 16.0, 240.0);
}

@fragment fn fs_cr(@builtin(position) pos : vec4f) -> @location(0) f32 {
  return code(chroma(i32(pos.x), i32(pos.y), false), 16.0, 240.0);
}
`;function b(f){return Math.ceil(f*4/m)*m}function U(f,r,e,s){const i=f instanceof Uint8Array?f:new Uint8Array(f),t=r*4,o=b(r),c=s&&s.byteLength===t*e?new Uint8Array(s):new Uint8Array(t*e);if(o===t)return c.set(i.subarray(0,t*e)),c.buffer;for(let u=0;u<e;u++)c.set(i.subarray(u*o,u*o+t),u*t);return c.buffer}function y(f){return Math.ceil(f/m)*m}function d(f,r){const e=y(f),s=y(f/2),i=e*r,t=s*(r/2),o=y(i),c=o+y(t);return{yOffset:0,uOffset:o,vOffset:c,yStride:e,cStride:s,size:c+t}}function B(f,r,e,s){const i=f instanceof Uint8Array?f:new Uint8Array(f),t=d(r,e),o=r/2,c=e/2,u=r*e+2*o*c,a=new Uint8Array(s&&s.byteLength===u?s:new ArrayBuffer(u));for(let n=0;n<e;n++)a.set(i.subarray(t.yOffset+n*t.yStride,t.yOffset+n*t.yStride+r),n*r);const p=r*e,l=p+o*c;for(let n=0;n<c;n++)a.set(i.subarray(t.uOffset+n*t.cStride,t.uOffset+n*t.cStride+o),p+n*o),a.set(i.subarray(t.vOffset+n*t.cStride,t.vOffset+n*t.cStride+o),l+n*o);return a.buffer}class x{constructor(r,e,s,i,t,o){this.device=r,this.width=e,this.height=s,this.depth=i,this.format=t,this.texture=r.createTexture({size:[e,s],format:O,usage:GPUTextureUsage.COPY_SRC|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),this.i420=o?{pipelines:o,planes:{y:this.planeTexture(e,s),cb:this.planeTexture(e/2,s/2),cr:this.planeTexture(e/2,s/2)}}:null;const c=t==="i420"?d(e,s).size:b(e)*s;for(let u=0;u<i;u++){const a={buffer:r.createBuffer({size:c,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})};this.slots.push(a),this.free.push(a)}}stats={frames:0,maxInFlight:0,slotWaitMs:0};texture;slots=[];free=[];waiters=[];inFlight=0;disposed=!1;spare=[];i420;planeTexture(r,e){return this.device.createTexture({size:[r,e],format:_,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.COPY_SRC})}get frameBytes(){return this.format==="i420"?this.width*this.height*1.5:this.width*this.height*4}static async create(r,e,s=3,i="rgba"){if(r<=0||e<=0||i==="i420"&&(r%2!==0||e%2!==0))return null;try{const t=await P();if(!t)return null;const o=t.limits,c=i==="i420"?d(r,e).size:b(r)*e;if(r>o.maxTextureDimension2D||e>o.maxTextureDimension2D||c>o.maxBufferSize)return null;let u=null;if(i==="i420"){t.pushErrorScope("validation");let a=null;try{const l=t.createShaderModule({code:R()}),n=T=>t.createRenderPipelineAsync({layout:"auto",vertex:{module:l,entryPoint:"vs"},fragment:{module:l,entryPoint:T,targets:[{format:_}]},primitive:{topology:"triangle-list"}}),[v,g,w]=await Promise.all([n("fs_y"),n("fs_cb"),n("fs_cr")]);a={y:v,cb:g,cr:w}}catch{a=null}if(await t.popErrorScope()||!a)return null;u=a}return new x(t,r,e,Math.max(1,s),i,u)}catch{return null}}acquire(){const r=this.free.pop();if(r)return Promise.resolve(r);const e=performance.now();return new Promise(s=>{this.waiters.push(i=>{this.stats.slotWaitMs+=performance.now()-e,s(i)})})}release(r){const e=this.waiters.shift();e?e(r):this.free.push(r)}encodeI420(r,e,s){const{device:i,width:t,height:o}=this,c=this.texture.createView(),u=[[s.planes.y,s.pipelines.y],[s.planes.cb,s.pipelines.cb],[s.planes.cr,s.pipelines.cr]];for(const[p,l]of u){const n=r.beginRenderPass({colorAttachments:[{view:p.createView(),loadOp:"clear",clearValue:{r:0,g:0,b:0,a:1},storeOp:"store"}]});n.setPipeline(l),n.setBindGroup(0,i.createBindGroup({layout:l.getBindGroupLayout(0),entries:[{binding:0,resource:c}]})),n.draw(3),n.end()}const a=d(t,o);r.copyTextureToBuffer({texture:s.planes.y},{buffer:e.buffer,offset:a.yOffset,bytesPerRow:a.yStride,rowsPerImage:o},[t,o]),r.copyTextureToBuffer({texture:s.planes.cb},{buffer:e.buffer,offset:a.uOffset,bytesPerRow:a.cStride,rowsPerImage:o/2},[t/2,o/2]),r.copyTextureToBuffer({texture:s.planes.cr},{buffer:e.buffer,offset:a.vOffset,bytesPerRow:a.cStride,rowsPerImage:o/2},[t/2,o/2])}async begin(r){if(this.disposed)throw new Error("GpuFrameReader disposed");if(r.width!==this.width||r.height!==this.height)throw new Error("GpuFrameReader: frame size changed");const e=await this.acquire();try{const{device:i}=this;i.queue.copyExternalImageToTexture({source:r},{texture:this.texture,premultipliedAlpha:!1},[this.width,this.height]);const t=i.createCommandEncoder();this.i420?this.encodeI420(t,e,this.i420):t.copyTextureToBuffer({texture:this.texture},{buffer:e.buffer,bytesPerRow:b(this.width),rowsPerImage:this.height},[this.width,this.height]),i.queue.submit([t.finish()])}catch(i){throw this.release(e),i}this.inFlight++,this.stats.frames++,this.stats.maxInFlight=Math.max(this.stats.maxInFlight,this.inFlight);const s=(async()=>{try{await e.buffer.mapAsync(GPUMapMode.READ);const i=e.buffer.getMappedRange(),t=this.spare.pop(),o=this.format==="i420"?B(i,this.width,this.height,t):U(i,this.width,this.height,t);return e.buffer.unmap(),o}finally{this.inFlight--,this.release(e)}})();return s.catch(()=>{}),{bytes:s,recycle:i=>{!this.disposed&&i.byteLength===this.frameBytes&&this.spare.length<this.depth&&this.spare.push(i)}}}dispose(){if(this.disposed=!0,this.texture.destroy(),this.i420)for(const r of Object.values(this.i420.planes))r.destroy();for(const r of this.slots)r.buffer.destroy();this.free.length=0,this.spare.length=0}}export{x as GpuFrameReader,R as buildI420Wgsl,d as i420Layout,b as paddedRowBytes,B as unpackI420,U as unpadRows};
