import{a as D,c as B,p as A,g as _,d as U,r as W,P as C,h as q}from"./registry-DOinZVsg.js";const E=256*1024,I=[{re:/\bimport\b/,name:"import"},{re:/\bimportScripts\b/,name:"importScripts"},{re:/\beval\b/,name:"eval"},{re:/\bFunction\b/,name:"Function"},{re:/\.\s*constructor\b/,name:".constructor"},{re:/__proto__/,name:"__proto__"},{re:/\bfetch\b/,name:"fetch"},{re:/\bXMLHttpRequest\b/,name:"XMLHttpRequest"},{re:/\bWebSocket\b/,name:"WebSocket"},{re:/\bEventSource\b/,name:"EventSource"},{re:/\bWebTransport\b/,name:"WebTransport"},{re:/\b(?:Shared)?Worker\b/,name:"Worker"},{re:/\bpostMessage\b/,name:"postMessage"},{re:/\bglobalThis\b/,name:"globalThis"},{re:/\bself\b/,name:"self"},{re:/\bwindow\b/,name:"window"},{re:/\bindexedDB\b/,name:"indexedDB"},{re:/\bBroadcastChannel\b/,name:"BroadcastChannel"},{re:/\bprocess\s*\.\s*(?:binding|mainModule|env)\b/,name:"process internals"},{re:/\brequire\s*\(/,name:"require"}];function ne(i){const e=[];if(!i.trim())return["cpu source is empty"];i.length>E&&e.push(`cpu source exceeds ${E} bytes`);const t=i.replace(/\/\*[\s\S]*?\*\//g,"").replace(/(^|[^:])\/\/.*$/gm,"$1");for(const{re:r,name:s}of I)r.test(t)&&e.push(`cpu source may not use "${s}" (sandboxed plugins have no I/O or dynamic code)`);return/\bfunction\s+process\s*\(|\bconst\s+process\s*=|\bvar\s+process\s*=|\blet\s+process\s*=/.test(t)||e.push("cpu source must define function process(frame, params, host)"),e}const G=`
"use strict";
(function () {
  var scope = typeof self !== "undefined" && typeof self.postMessage === "function" ? self : null;
  var wt = null;
  if (!scope) { wt = require("node:worker_threads"); }
  var send = function (msg, transfer) {
    if (scope) scope.postMessage(msg, transfer || []);
    else wt.parentPort.postMessage(msg, transfer || []);
  };
  var g = typeof globalThis !== "undefined" ? globalThis : scope;
  var RealFunction = Function;
  var compile = function (src) { return new RealFunction("'use strict';\\n" + src + "\\n;return typeof process === 'function' ? process : undefined;"); };

  var DENY = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "WebTransport", "Worker", "SharedWorker",
    "importScripts", "indexedDB", "caches", "BroadcastChannel", "MessageChannel", "RTCPeerConnection",
    "localStorage", "sessionStorage", "navigator", "location", "XMLHttpRequestUpload", "Request", "Response",
    "Headers", "FormData", "WebAssembly", "SharedArrayBuffer", "Atomics", "eval", "require", "process", "Buffer",
    "setImmediate", "queueMicrotask", "performance", "crypto", "fs", "module", "exports"];
  var lockDown = function () {
    for (var i = 0; i < DENY.length; i++) {
      // Delete first: on Node 22 redefining the lazy Request/Response/Headers/FormData/WebSocket accessors
      // in place loads undici, whose llhttp WebAssembly instantiation then runs after WebAssembly is denied.
      try { delete g[DENY[i]]; } catch (e0) {}
      try { Object.defineProperty(g, DENY[i], { value: undefined, writable: false, configurable: false }); } catch (e) {
        try { delete g[DENY[i]]; } catch (e2) {}
      }
    }
    var protos = [Function.prototype, Object.getPrototypeOf(async function () {}), Object.getPrototypeOf(function* () {}),
      Object.getPrototypeOf(async function* () {})];
    for (var j = 0; j < protos.length; j++) {
      try { Object.defineProperty(protos[j], "constructor", { value: undefined, writable: false, configurable: false }); } catch (e) {}
    }
  };

  var processFn = null;
  var handle = function (msg) {
    if (msg.type === "init") {
      try {
        var factory = compile(msg.source);
        lockDown();
        processFn = factory();
        if (typeof processFn !== "function") throw new Error("cpu source did not define function process()");
        send({ type: "ready" });
      } catch (e) {
        send({ type: "error", message: String(e && e.message ? e.message : e) });
      }
      return;
    }
    if (msg.type === "run") {
      try {
        if (!processFn) throw new Error("plugin is not initialised");
        var data = new Uint8ClampedArray(msg.buffer);
        var frame = { width: msg.width, height: msg.height, data: data };
        var result = processFn(frame, msg.params, msg.host);
        var out = data;
        if (result !== undefined && result !== null) {
          if (!(result instanceof Uint8ClampedArray) || result.length !== data.length) {
            throw new Error("process() must return a Uint8ClampedArray of width*height*4 bytes (or nothing)");
          }
          out = result;
        }
        var buf = out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength);
        send({ type: "done", id: msg.id, buffer: buf }, [buf]);
      } catch (e) {
        send({ type: "error", id: msg.id, message: String(e && e.message ? e.message : e) });
      }
    }
  };

  if (scope) scope.onmessage = function (ev) { handle(ev.data); };
  else wt.parentPort.on("message", handle);
})();
`,P=2e3,S=1500;class g extends Error{constructor(e,t){super(t),this.kind=e,this.name="PluginSandboxError"}}const L=i=>{const e=URL.createObjectURL(new Blob([i],{type:"text/javascript"})),t=new Worker(e,{name:"openreel-plugin-cpu"});return URL.revokeObjectURL(e),{post:(r,s)=>t.postMessage(r,s??[]),onMessage:r=>{t.onmessage=s=>r(s.data)},onError:r=>{t.onerror=s=>{s.preventDefault(),r(new Error(s.message||"plugin worker crashed"))},t.onmessageerror=()=>r(new Error("plugin worker message error"))},terminate:()=>t.terminate()}};class O{constructor(e,t,r=P){this.source=e,this.factory=t,this.timeoutMs=r}channel=null;ready=null;pending=null;initWaiter=null;queue=Promise.resolve();nextId=1;disposed=!1;spawn(){if(this.ready)return this.ready;let e;try{e=this.factory(G)}catch(t){return Promise.reject(new g("crashed",`could not start the plugin worker: ${t.message}`))}return this.channel=e,e.onMessage(t=>this.onReply(t)),e.onError(t=>this.fail(new g("crashed",t.message))),this.ready=new Promise((t,r)=>{this.initWaiter={resolve:t,reject:r};const s=setTimeout(()=>{this.fail(new g("timeout",`plugin did not initialise within ${S} ms`))},S),a=this.initWaiter;this.initWaiter={resolve:()=>{clearTimeout(s),a.resolve()},reject:u=>{clearTimeout(s),a.reject(u)}},e.post({type:"init",source:this.source})}),this.ready.catch(()=>{}),this.ready}onReply(e){if(e.type==="ready"){this.initWaiter?.resolve(),this.initWaiter=null;return}if(e.type==="error"&&e.id===void 0){this.fail(new g("error",e.message));return}const t=this.pending;!t||e.id!==t.id||(this.pending=null,e.type==="done"?t.resolve(e.buffer):e.type==="error"&&t.reject(new g("error",e.message)))}fail(e){this.channel?.terminate(),this.channel=null,this.ready=null;const t=this.initWaiter;this.initWaiter=null,t?.reject(e);const r=this.pending;this.pending=null,r?.reject(e)}run(e,t,r,s,a){const u=this.queue.then(()=>this.runOnce(e,t,r,s,a));return this.queue=u.catch(()=>{}),u}async runOnce(e,t,r,s,a){if(this.disposed)throw new g("crashed","plugin sandbox was disposed");await this.spawn();const u=this.channel;if(!u)throw new g("crashed","plugin worker is not running");const n=this.nextId++,o=new Uint8ClampedArray(e.length);return o.set(e),new Promise((c,d)=>{const l=setTimeout(()=>{this.fail(new g("timeout",`plugin exceeded the ${this.timeoutMs} ms frame budget`))},this.timeoutMs);this.pending={id:n,resolve:p=>{clearTimeout(l),c(new Uint8ClampedArray(p))},reject:p=>{clearTimeout(l),d(p)}},u.post({type:"run",id:n,width:t,height:r,buffer:o.buffer,params:s,host:a},[o.buffer])})}dispose(){this.disposed=!0,this.fail(new g("crashed","plugin sandbox was disposed"))}}const T=128*1024,ae=4,j=`
struct OrHost {
  resolution: vec2<f32>,
  time: f32,
  frame: f32,
}

@group(0) @binding(0) var orInput: texture_2d<f32>;
@group(0) @binding(1) var orSampler: sampler;
@group(0) @binding(2) var<uniform> host: OrHost;
@group(0) @binding(3) var<uniform> params: OrParams;

fn orSample(uv: vec2<f32>) -> vec4<f32> {
  return textureSampleLevel(orInput, orSampler, uv, 0.0);
}

fn orHash21(p: vec2<f32>) -> f32 {
  var q = fract(p * vec2<f32>(123.34, 456.21));
  q = q + dot(q, q + 45.32);
  return fract(q.x * q.y);
}
`,$=`
struct OrVsOut {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
}

@vertex
fn orVs(@builtin(vertex_index) index: u32) -> OrVsOut {
  let uv = vec2<f32>(f32((index << 1u) & 2u), f32(index & 2u));
  var out: OrVsOut;
  out.position = vec4<f32>(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, 0.0, 1.0);
  out.uv = uv;
  return out;
}

@fragment
fn orFs(in: OrVsOut) -> @location(0) vec4<f32> {
  return effect(in.uv, orSample(in.uv));
}
`,N=[{re:/@\s*group\s*\(/,why:"plugins cannot declare @group bindings; use params/host/orSample"},{re:/@\s*binding\s*\(/,why:"plugins cannot declare @binding resources"},{re:/@\s*(vertex|fragment|compute)\b/,why:"plugins provide only fn effect(); the host owns the entry points"},{re:/\bfn\s+or(Vs|Fs)\b/,why:"orVs/orFs are reserved host entry points"},{re:/\bstruct\s+Or(Params|Host|VsOut)\b/,why:"OrParams/OrHost/OrVsOut are reserved host types"},{re:/\benable\s+/,why:"WGSL extensions (enable ...) are not allowed"}];function ie(i){const e=[];if(i.length===0)return["shader is empty"];i.length>T&&e.push(`shader exceeds ${T} bytes`);const t=i.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\/\/.*$/gm,"");/\bfn\s+effect\s*\(\s*\w+\s*:\s*vec2\s*<\s*f32\s*>\s*,\s*\w+\s*:\s*vec4\s*<\s*f32\s*>\s*\)\s*->\s*vec4\s*<\s*f32\s*>/.test(t)||e.push("shader must define fn effect(uv: vec2<f32>, src: vec4<f32>) -> vec4<f32>");for(const{re:r,why:s}of N)r.test(t)&&e.push(s);return e}function H(i,e){const t=`${D(i)}${j}
`;return{code:`${t}${e}
${$}`,lineOffset:t.split(`
`).length-1}}function V(i,e){return i.map(t=>({type:t.type==="error"?"error":t.type==="warning"?"warning":"info",message:t.message,line:Math.max(0,t.lineNum-e),column:t.linePos}))}function X(i){return i.filter(e=>e.type==="error").map(e=>e.line>0?`line ${e.line}:${e.column} ${e.message}`:e.message).join(`
`)}const Y=1,w=8,x=64,z=1,K=2,J=4,R=16,v=2,Q=1;class y extends Error{constructor(e){super(e),this.name="PluginShaderError"}}class Z{devicePromise=null;compiled=new WeakMap;hostBuffer=null;sampler=null;frame=null;queue=Promise.resolve();isAvailable(){return typeof navigator<"u"&&!!navigator.gpu}getDevice(){return this.devicePromise||(this.devicePromise=(async()=>{const t=await navigator.gpu.requestAdapter();if(!t)throw new Error("No WebGPU adapter is available");const r=await t.requestDevice();return r.lost.then(()=>{this.devicePromise=null,this.hostBuffer=null,this.sampler=null,this.frame=null}),r})(),this.devicePromise.catch(()=>{this.devicePromise=null})),this.devicePromise}async validate(e){try{return await this.compile(await this.getDevice(),e),null}catch(t){return t instanceof y?t.message:null}}compile(e,t){let r=this.compiled.get(t);return r||(r=this.build(e,t),this.compiled.set(t,r),r.catch(()=>{})),r}async build(e,t){if(t.wgsl===void 0)throw new y("plugin has no WGSL shader");const{code:r,lineOffset:s}=H(t.manifest,t.wgsl),a=e.createShaderModule({code:r}),u=await a.getCompilationInfo(),n=V(u.messages,s);if(n.some(m=>m.type==="error"))throw new y(`WGSL compile error in ${t.manifest.shader?.file??"shader"}:
${X(n)}`);const o=e.createBindGroupLayout({entries:[{binding:0,visibility:v,texture:{sampleType:"float"}},{binding:1,visibility:v,sampler:{type:"filtering"}},{binding:2,visibility:v,buffer:{type:"uniform"}},{binding:3,visibility:v,buffer:{type:"uniform"}}]});e.pushErrorScope("validation");let c,d;try{c=await e.createRenderPipelineAsync({layout:e.createPipelineLayout({bindGroupLayouts:[o]}),vertex:{module:a,entryPoint:"orVs"},fragment:{module:a,entryPoint:"orFs",targets:[{format:"rgba8unorm"}]},primitive:{topology:"triangle-list"}})}catch(m){d=m}const l=await e.popErrorScope();if(d||l)throw new y(`WGSL pipeline error: ${l?.message??d.message}`);const p=B(t.manifest);return{pipeline:c,bindGroupLayout:o,layout:p,paramBuffer:e.createBuffer({size:p.byteSize,usage:x|w})}}getFrame(e,t,r){const s=this.frame;if(s&&s.width===t&&s.height===r)return s;s&&(s.input.destroy(),s.output.destroy(),s.readback.destroy());const a=Math.ceil(t*4/256)*256;return this.frame={width:t,height:r,bytesPerRow:a,input:e.createTexture({size:[t,r],format:"rgba8unorm",usage:J|K|R}),output:e.createTexture({size:[t,r],format:"rgba8unorm",usage:R|z}),readback:e.createBuffer({size:a*r,usage:Y|w})},this.frame}run(e,t,r,s,a,u,n){const o=this.queue.then(()=>this.runOnce(e,t,r,s,a,u,n));return this.queue=o.catch(()=>{}),o}async runOnce(e,t,r,s,a,u,n){let o;const c=new Promise((d,l)=>{o=setTimeout(()=>l(new Error(`WebGPU plugin exceeded the ${n} ms frame budget`)),n)});try{return await Promise.race([this.render(e,t,r,s,a,u),c])}finally{clearTimeout(o)}}async render(e,t,r,s,a,u){const n=await this.getDevice(),o=await this.compile(n,e),c=this.getFrame(n,s,a);this.sampler??=n.createSampler({magFilter:"linear",minFilter:"linear",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}),this.hostBuffer??=n.createBuffer({size:16,usage:x|w}),n.queue.writeBuffer(this.hostBuffer,0,new Float32Array([s,a,u.time,u.frame])),n.queue.writeBuffer(o.paramBuffer,0,A(e.manifest,o.layout,t)),n.queue.copyExternalImageToTexture({source:r},{texture:c.input,premultipliedAlpha:!1},[s,a]);const d=n.createBindGroup({layout:o.bindGroupLayout,entries:[{binding:0,resource:c.input.createView()},{binding:1,resource:this.sampler},{binding:2,resource:{buffer:this.hostBuffer}},{binding:3,resource:{buffer:o.paramBuffer}}]});n.pushErrorScope("validation");const l=n.createCommandEncoder(),p=l.beginRenderPass({colorAttachments:[{view:c.output.createView(),loadOp:"clear",clearValue:{r:0,g:0,b:0,a:0},storeOp:"store"}]});p.setPipeline(o.pipeline),p.setBindGroup(0,d),p.draw(3),p.end(),l.copyTextureToBuffer({texture:c.output},{buffer:c.readback,bytesPerRow:c.bytesPerRow,rowsPerImage:a},[s,a]),n.queue.submit([l.finish()]);const m=await n.popErrorScope();if(m)throw new y(`WebGPU validation error: ${m.message}`);await c.readback.mapAsync(Q);const f=new Uint8Array(c.readback.getMappedRange()),h=new Uint8ClampedArray(s*a*4);for(let b=0;b<a;b++)h.set(f.subarray(b*c.bytesPerRow,b*c.bytesPerRow+s*4),b*s*4);return c.readback.unmap(),h}}function ee(){const i=new Z;return i.isAvailable()?i:null}const te=5e3;function M(i,e){const t={};for(const r of i.parameters){const s=e[r.key];t[r.key]=r.type==="color"?q(s):s}return t}function F(i,e,t){return typeof ImageData<"u"?new ImageData(i,e,t):{data:i,width:e,height:t,colorSpace:"srgb"}}class re{constructor(e=_(),t={}){this.registry=e,this.gpu=t.gpu??null,this.channelFactory=t.channelFactory??L,this.gpuTimeoutMs=t.gpuTimeoutMs??te,e.subscribe(()=>this.pruneReplaced())}states=new WeakMap;live=new Set;gpu;channelFactory;gpuTimeoutMs;lastError=new Map;setGpuBackend(e){this.gpu=e}async validateShader(e){return e.wgsl===void 0||!this.gpu?.isAvailable()||!this.gpu.validate?null:this.gpu.validate(e)}pruneReplaced(){for(const e of[...this.live])this.registry.get(e.manifest.id)!==e&&(this.states.get(e)?.sandbox?.dispose(),this.states.delete(e),this.live.delete(e))}stateOf(e){let t=this.states.get(e);return t||(t={gpuFailed:!1,resetEpoch:this.registry.getResetEpoch(e.manifest.id),sandbox:null},this.states.set(e,t),this.live.add(e)),t}fail(e,t){return this.lastError.set(e,t),this.registry.reportFailure(e,t),{applied:!1,reason:"failed",error:t}}async applyToContext(e,t,r,s){const a=U(t,this.registry);if(!a)return{applied:!1,reason:"not-plugin"};if(a.kind==="missing")return{applied:!1,reason:"missing"};if(a.kind==="bypassed")return{applied:!1,reason:"bypassed",error:a.error};const{plugin:u}=a,{manifest:n}=u,o=this.stateOf(u),c=this.registry.getResetEpoch(n.id);o.resetEpoch!==c&&(o.resetEpoch=c,o.gpuFailed=!1,o.sandbox?.dispose(),o.sandbox=null);const d=W(n,t.params),l=t.params[C],p=typeof l=="number"&&Number.isFinite(l)?l:0,m={time:p,frame:Math.floor(p*30+1e-6)};if(u.wgsl!==void 0&&!o.gpuFailed){if(this.gpu?.isAvailable())try{const f=await this.gpu.run(u,d,e.canvas,r,s,m,this.gpuTimeoutMs);if(f.length!==r*s*4)throw new Error("GPU readback returned the wrong size");return e.putImageData(F(f,r,s),0,0),this.registry.reportSuccess(n.id),{applied:!0,backend:"gpu"}}catch(f){o.gpuFailed=!0;const h=f?.message??String(f);if(this.lastError.set(n.id,h),u.cpu===void 0)return this.fail(n.id,h);this.registry.reportGpuFailure(n.id,h)}else if(u.cpu===void 0)return this.fail(n.id,"WebGPU is not available and the plugin has no CPU fallback")}if(u.cpu===void 0)return this.fail(n.id,"plugin has no usable implementation");try{o.sandbox??=new O(u.cpu,this.channelFactory,n.cpu?.timeoutMs??P);const f=e.getImageData(0,0,r,s).data,h=await o.sandbox.run(f,r,s,M(n,d),m);if(h.length!==r*s*4)throw new Error("plugin returned the wrong buffer size");return e.putImageData(F(h,r,s),0,0),this.registry.reportSuccess(n.id),{applied:!0,backend:"cpu"}}catch(f){return this.fail(n.id,f?.message??String(f))}}async runCpu(e,t,r,s,a,u){if(e.cpu===void 0)throw new Error("plugin has no CPU implementation");const n=this.stateOf(e);return n.sandbox??=new O(e.cpu,this.channelFactory,e.manifest.cpu?.timeoutMs??P),n.sandbox.run(r,s,a,M(e.manifest,t),u)}dispose(){for(const e of this.live)this.states.get(e)?.sandbox?.dispose();this.live.clear()}}let k=null;function oe(){return k??=new re(_(),{gpu:ee()})}function ue(i){k=i}export{G as C,P as D,ae as G,T as M,g as P,Z as W,ne as a,H as b,E as c,L as d,O as e,X as f,oe as g,te as h,re as i,y as j,ee as k,ie as l,V as m,ue as s,M as t};
