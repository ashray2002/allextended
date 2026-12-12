import{r as C,b as w}from"./gpu-grade-chain-D6PNqzLr.js";import{d as R,n as G}from"./sequence-par-BZkbhw3m.js";import{m as S,b as L}from"./motion-gpu-blend-P-JX5Pvg.js";import{i as M}from"./blend-reference-C1INOIqa.js";const E=`
struct VertexOutput {
 @builtin(position) position: vec4<f32>,
 @location(0) texCoord: vec2<f32>,
};

struct LayerUniforms {
 opacity: f32,
 padding: vec3<f32>,
};

@group(0) @binding(0) var<uniform> layer: LayerUniforms;
@group(1) @binding(0) var textureSampler: sampler;
@group(1) @binding(1) var layerTexture: texture_2d<f32>;

@vertex
fn vertexMain(@builtin(vertex_index) vertexIndex: u32) -> VertexOutput {
 var output: VertexOutput;
 let x = f32(i32(vertexIndex & 1u) * 4 - 1);
 let y = f32(i32(vertexIndex >> 1u) * 4 - 1);
 output.position = vec4<f32>(x, y, 0.0, 1.0);
 output.texCoord = vec2<f32>((x + 1.0) * 0.5, (1.0 - y) * 0.5);
 return output;
}

@fragment
fn fragmentMain(input: VertexOutput) -> @location(0) vec4<f32> {
 let texColor = textureSample(layerTexture, textureSampler, input.texCoord);
 return vec4<f32>(texColor.rgb, texColor.a * layer.opacity);
}
`,F=`
struct VertexOutput {
 @builtin(position) position: vec4<f32>,
 @location(0) texCoord: vec2<f32>,
};

struct TransformUniforms {
 matrix: mat4x4<f32>,
 opacity: f32,
 borderRadius: f32,
 cropX: f32,
 cropY: f32,
 cropWidth: f32,
 cropHeight: f32,
 padding: vec2<f32>,
};

@group(0) @binding(0) var<uniform> transform: TransformUniforms;
@group(1) @binding(0) var textureSampler: sampler;
@group(1) @binding(1) var layerTexture: texture_2d<f32>;

@vertex
fn vertexMain(@builtin(vertex_index) vertexIndex: u32) -> VertexOutput {
 var output: VertexOutput;
 var positions = array<vec2<f32>, 6>(
 vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, -1.0), vec2<f32>(-1.0, 1.0),
 vec2<f32>(-1.0, 1.0), vec2<f32>(1.0, -1.0), vec2<f32>(1.0, 1.0)
 );
 var texCoords = array<vec2<f32>, 6>(
 vec2<f32>(0.0, 1.0), vec2<f32>(1.0, 1.0), vec2<f32>(0.0, 0.0),
 vec2<f32>(0.0, 0.0), vec2<f32>(1.0, 1.0), vec2<f32>(1.0, 0.0)
 );
 let pos = positions[vertexIndex];
 output.position = transform.matrix * vec4<f32>(pos, 0.0, 1.0);
 output.texCoord = texCoords[vertexIndex];
 return output;
}

@fragment
fn fragmentMain(input: VertexOutput) -> @location(0) vec4<f32> {
 let croppedUV = vec2<f32>(
 transform.cropX + input.texCoord.x * transform.cropWidth,
 transform.cropY + input.texCoord.y * transform.cropHeight
 );
 let texColor = textureSample(layerTexture, textureSampler, croppedUV);
 return vec4<f32>(texColor.rgb, texColor.a * transform.opacity);
}
`,D=`
struct VertexOutput {
 @builtin(position) position: vec4<f32>,
 @location(0) texCoord: vec2<f32>,
 @location(1) localPos: vec2<f32>,
};

struct BorderRadiusUniforms {
 matrix: mat4x4<f32>,
 opacity: f32,
 radius: f32,
 aspectRatio: f32,
 smoothness: f32,
};

@group(0) @binding(0) var<uniform> uniforms: BorderRadiusUniforms;
@group(1) @binding(0) var textureSampler: sampler;
@group(1) @binding(1) var layerTexture: texture_2d<f32>;

@vertex
fn vertexMain(@builtin(vertex_index) vertexIndex: u32) -> VertexOutput {
 var output: VertexOutput;
 var positions = array<vec2<f32>, 6>(
 vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, -1.0), vec2<f32>(-1.0, 1.0),
 vec2<f32>(-1.0, 1.0), vec2<f32>(1.0, -1.0), vec2<f32>(1.0, 1.0)
 );
 var texCoords = array<vec2<f32>, 6>(
 vec2<f32>(0.0, 1.0), vec2<f32>(1.0, 1.0), vec2<f32>(0.0, 0.0),
 vec2<f32>(0.0, 0.0), vec2<f32>(1.0, 1.0), vec2<f32>(1.0, 0.0)
 );
 let pos = positions[vertexIndex];
 output.position = uniforms.matrix * vec4<f32>(pos, 0.0, 1.0);
 output.texCoord = texCoords[vertexIndex];
 output.localPos = pos;
 return output;
}

fn sdRoundedRect(p: vec2<f32>, b: vec2<f32>, r: f32) -> f32 {
 let q = abs(p) - b + vec2<f32>(r);
 return min(max(q.x, q.y), 0.0) + length(max(q, vec2<f32>(0.0))) - r;
}

@fragment
fn fragmentMain(input: VertexOutput) -> @location(0) vec4<f32> {
 let texColor = textureSample(layerTexture, textureSampler, input.texCoord);
 let halfSize = vec2<f32>(1.0, 1.0);
 let clampedRadius = clamp(uniforms.radius, 0.0, 0.5);
 let dist = sdRoundedRect(input.localPos, halfSize, clampedRadius * 2.0);
 let alpha = 1.0 - smoothstep(-uniforms.smoothness, uniforms.smoothness, dist);
 return vec4<f32>(texColor.rgb, texColor.a * uniforms.opacity * alpha);
}
`;function _(u){const e=new Float32Array(8);return e[0]=u,e}function O(u,e,t,r){const i=new Float32Array(24);return i.set(u,0),i[16]=e,i[17]=t,i[18]=r?.x??0,i[19]=r?.y??0,i[20]=r?.width??1,i[21]=r?.height??1,i}function T(u,e,t,r,i,s,a=1){const n=new Float32Array(16),o=G(a),c=R(i,o),f=i/c,m=t*Math.PI/180,l=Math.cos(m),h=Math.sin(m),b=e.x*c/2,p=e.y*s/2,x=(1-2*r.x)*b,d=(1-2*r.y)*p,g=2*f/i,v=2/s;return n[0]=g*b*l,n[1]=-v*b*h,n[4]=g*p*h,n[5]=v*p*l,n[10]=1,n[12]=2*u.x/i+g*(l*x-h*d),n[13]=-2*u.y/s-v*(h*x+l*d),n[15]=1,n}const I=`
// Effect parameters uniform buffer
struct EffectUniforms {
 brightness: f32, // -1 to 1
 contrast: f32,
 saturation: f32,
 hue: f32, // 0 to 360 degrees
 temperature: f32, // -1 to 1 (cool to warm)
 tint: f32, // -1 to 1 (green to magenta)
 shadows: f32, // -1 to 1
 highlights: f32, // -1 to 1
};

// Image dimensions
struct Dimensions {
 width: u32,
 height: u32,
 padding: vec2<u32>,
};

@group(0) @binding(0) var inputTexture: texture_2d<f32>;
@group(0) @binding(1) var outputTexture: texture_storage_2d<rgba8unorm, write>;
@group(0) @binding(2) var<uniform> effects: EffectUniforms;
@group(0) @binding(3) var<uniform> dimensions: Dimensions;
fn rgb2hsv(rgb: vec3<f32>) -> vec3<f32> {
 let r = rgb.r;
 let g = rgb.g;
 let b = rgb.b;
 
 let maxC = max(max(r, g), b);
 let minC = min(min(r, g), b);
 let delta = maxC - minC;
 
 var h: f32 = 0.0;
 var s: f32 = 0.0;
 let v: f32 = maxC;
 
 if (delta > 0.00001) {
 s = delta / maxC;
 
 if (maxC == r) {
 h = (g - b) / delta;
 if (g < b) {
 h = h + 6.0;
 }
 } else if (maxC == g) {
 h = 2.0 + (b - r) / delta;
 } else {
 h = 4.0 + (r - g) / delta;
 }
 h = h / 6.0;
 }
 
 return vec3<f32>(h, s, v);
}
fn hsv2rgb(hsv: vec3<f32>) -> vec3<f32> {
 let h = hsv.x * 6.0;
 let s = hsv.y;
 let v = hsv.z;
 
 let i = floor(h);
 let f = h - i;
 let p = v * (1.0 - s);
 let q = v * (1.0 - s * f);
 let t = v * (1.0 - s * (1.0 - f));
 
 let idx = i32(i) % 6;
 
 if (idx == 0) {
 return vec3<f32>(v, t, p);
 } else if (idx == 1) {
 return vec3<f32>(q, v, p);
 } else if (idx == 2) {
 return vec3<f32>(p, v, t);
 } else if (idx == 3) {
 return vec3<f32>(p, q, v);
 } else if (idx == 4) {
 return vec3<f32>(t, p, v);
 } else {
 return vec3<f32>(v, p, q);
 }
}
fn applyBrightness(color: vec3<f32>, brightness: f32) -> vec3<f32> {
 return clamp(color + vec3<f32>(brightness), vec3<f32>(0.0), vec3<f32>(1.0));
}
fn applyContrast(color: vec3<f32>, contrast: f32) -> vec3<f32> {
 return clamp((color - 0.5) * contrast + 0.5, vec3<f32>(0.0), vec3<f32>(1.0));
}
fn applySaturation(color: vec3<f32>, saturation: f32) -> vec3<f32> {
 let luminance = dot(color, vec3<f32>(0.299, 0.587, 0.114));
 return clamp(mix(vec3<f32>(luminance), color, saturation), vec3<f32>(0.0), vec3<f32>(1.0));
}
fn applyHueRotation(color: vec3<f32>, hueShift: f32) -> vec3<f32> {
 var hsv = rgb2hsv(color);
 hsv.x = fract(hsv.x + hueShift / 360.0);
 return hsv2rgb(hsv);
}
fn applyTemperature(color: vec3<f32>, temperature: f32) -> vec3<f32> {
 var result = color;
 if (temperature > 0.0) {
 result.r = min(1.0, result.r + temperature * 0.2);
 result.g = min(1.0, result.g + temperature * 0.1);
 result.b = max(0.0, result.b - temperature * 0.2);
 } else {
 result.r = max(0.0, result.r + temperature * 0.2);
 result.g = max(0.0, result.g + temperature * 0.05);
 result.b = min(1.0, result.b - temperature * 0.2);
 }
 return result;
}
fn applyTint(color: vec3<f32>, tint: f32) -> vec3<f32> {
 var result = color;
 result.r = clamp(result.r + tint * 0.1, 0.0, 1.0);
 result.g = clamp(result.g - tint * 0.2, 0.0, 1.0);
 result.b = clamp(result.b + tint * 0.1, 0.0, 1.0);
 return result;
}
fn smoothstepCustom(edge0: f32, edge1: f32, x: f32) -> f32 {
 let t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
 return t * t * (3.0 - 2.0 * t);
}
fn applyShadowsHighlights(color: vec3<f32>, shadows: f32, highlights: f32) -> vec3<f32> {
 let luminance = dot(color, vec3<f32>(0.299, 0.587, 0.114));
 let shadowWeight = 1.0 - smoothstepCustom(0.0, 0.33, luminance);
 let highlightWeight = smoothstepCustom(0.66, 1.0, luminance);
 let adjustment = shadows * shadowWeight * 0.3 + highlights * highlightWeight * 0.3;
 return clamp(color + vec3<f32>(adjustment), vec3<f32>(0.0), vec3<f32>(1.0));
}

// Main compute shader entry point
@compute @workgroup_size(16, 16, 1)
fn main(@builtin(global_invocation_id) global_id: vec3<u32>) {
 let x = global_id.x;
 let y = global_id.y;
 
 if (x >= dimensions.width || y >= dimensions.height) {
 return;
 }
 
 let coords = vec2<i32>(i32(x), i32(y));
 var color = textureLoad(inputTexture, coords, 0);
 var rgb = color.rgb;
 if (abs(effects.brightness) > 0.001) {
 rgb = applyBrightness(rgb, effects.brightness);
 }
 if (abs(effects.contrast - 1.0) > 0.001) {
 rgb = applyContrast(rgb, effects.contrast);
 }
 if (abs(effects.saturation - 1.0) > 0.001) {
 rgb = applySaturation(rgb, effects.saturation);
 }
 if (abs(effects.hue) > 0.001) {
 rgb = applyHueRotation(rgb, effects.hue);
 }
 if (abs(effects.temperature) > 0.001) {
 rgb = applyTemperature(rgb, effects.temperature);
 }
 if (abs(effects.tint) > 0.001) {
 rgb = applyTint(rgb, effects.tint);
 }
 if (abs(effects.shadows) > 0.001 || abs(effects.highlights) > 0.001) {
 rgb = applyShadowsHighlights(rgb, effects.shadows, effects.highlights);
 }
 
 textureStore(outputTexture, coords, vec4<f32>(rgb, color.a));
}
`,k=`
// Blur parameters
struct BlurUniforms {
 radius: f32,
 sigma: f32,
 direction: vec2<f32>,
};

struct Dimensions {
 width: u32,
 height: u32,
 padding: vec2<u32>,
};

@group(0) @binding(0) var inputTexture: texture_2d<f32>;
@group(0) @binding(1) var outputTexture: texture_storage_2d<rgba8unorm, write>;
@group(0) @binding(2) var<uniform> blur: BlurUniforms;
@group(0) @binding(3) var<uniform> dimensions: Dimensions;

fn gaussianWeight(offset: f32, sigma: f32) -> f32 {
 let sigma2 = sigma * sigma;
 return exp(-(offset * offset) / (2.0 * sigma2)) / (sqrt(2.0 * 3.14159265) * sigma);
}

@compute @workgroup_size(16, 16, 1)
fn main(@builtin(global_invocation_id) global_id: vec3<u32>) {
 let x = global_id.x;
 let y = global_id.y;
 
 if (x >= dimensions.width || y >= dimensions.height) {
 return;
 }
 
 let coords = vec2<i32>(i32(x), i32(y));
 
 if (blur.radius < 0.5) {
 let color = textureLoad(inputTexture, coords, 0);
 textureStore(outputTexture, coords, color);
 return;
 }
 
 let kernelRadius = i32(min(blur.radius, 20.0));
 let sigma = max(blur.sigma, blur.radius / 3.0);
 
 var colorSum = vec4<f32>(0.0);
 var weightSum: f32 = 0.0;
 
 for (var i = -kernelRadius; i <= kernelRadius; i = i + 1) {
 let offset = vec2<i32>(i32(blur.direction.x * f32(i)), i32(blur.direction.y * f32(i)));
 let sampleCoords = coords + offset;
 let clampedCoords = vec2<i32>(
 clamp(sampleCoords.x, 0, i32(dimensions.width) - 1),
 clamp(sampleCoords.y, 0, i32(dimensions.height) - 1)
 );
 let weight = gaussianWeight(f32(i), sigma);
 colorSum = colorSum + textureLoad(inputTexture, clampedCoords, 0) * weight;
 weightSum = weightSum + weight;
 }
 
 let finalColor = colorSum / weightSum;
 textureStore(outputTexture, coords, finalColor);
}
`;function z(u=0,e=1,t=1,r=0,i=0,s=0,a=0,n=0){const o=new Float32Array(8);return o[0]=u,o[1]=e,o[2]=t,o[3]=r,o[4]=i,o[5]=s,o[6]=a,o[7]=n,o}function A(u=0,e=0,t=1,r=0){const i=new Float32Array(4);return i[0]=u,i[1]=e>0?e:u/3,i[2]=t,i[3]=r,i}function B(u,e){const t=new Uint32Array(4);return t[0]=u,t[1]=e,t[2]=0,t[3]=0,t}class V{device;width;height;effectsPipeline=null;blurPipeline=null;effectsBindGroupLayout=null;blurBindGroupLayout=null;effectsUniformBuffer=null;blurUniformBuffer=null;dimensionsBuffer=null;intermediateTextures=[];currentTextureIndex=0;effectsChangeCallbacks=[];lastEffectsHash=new Map;pendingReRenders=new Map;lastProcessingTime=0;constructor(e){this.device=e.device,this.width=e.width,this.height=e.height}async initialize(){try{return this.createBindGroupLayouts(),await this.createPipelines(),this.createUniformBuffers(),this.createIntermediateTextures(),!0}catch(e){return console.error("[WebGPUEffectsProcessor] Initialization failed:",e),!1}}createBindGroupLayouts(){this.effectsBindGroupLayout=this.device.createBindGroupLayout({label:"Effects Bind Group Layout",entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,texture:{sampleType:"float"}},{binding:1,visibility:GPUShaderStage.COMPUTE,storageTexture:{access:"write-only",format:"rgba8unorm"}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:"uniform"}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:"uniform"}}]}),this.blurBindGroupLayout=this.device.createBindGroupLayout({label:"Blur Bind Group Layout",entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,texture:{sampleType:"float"}},{binding:1,visibility:GPUShaderStage.COMPUTE,storageTexture:{access:"write-only",format:"rgba8unorm"}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:"uniform"}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:"uniform"}}]})}async createPipelines(){const e=this.device.createShaderModule({label:"Effects Compute Shader",code:I});this.effectsPipeline=this.device.createComputePipeline({label:"Effects Compute Pipeline",layout:this.device.createPipelineLayout({bindGroupLayouts:[this.effectsBindGroupLayout]}),compute:{module:e,entryPoint:"main"}});const t=this.device.createShaderModule({label:"Blur Compute Shader",code:k});this.blurPipeline=this.device.createComputePipeline({label:"Blur Compute Pipeline",layout:this.device.createPipelineLayout({bindGroupLayouts:[this.blurBindGroupLayout]}),compute:{module:t,entryPoint:"main"}})}createUniformBuffers(){this.effectsUniformBuffer=this.device.createBuffer({label:"Effects Uniform Buffer",size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.blurUniformBuffer=this.device.createBuffer({label:"Blur Uniform Buffer",size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.dimensionsBuffer=this.device.createBuffer({label:"Dimensions Buffer",size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});const e=B(this.width,this.height);this.device.queue.writeBuffer(this.dimensionsBuffer,0,e.buffer)}createIntermediateTextures(){for(const e of this.intermediateTextures)e.destroy();this.intermediateTextures=[];for(let e=0;e<2;e++){const t=this.device.createTexture({label:`Intermediate Texture ${e}`,size:{width:this.width,height:this.height},format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.COPY_SRC|GPUTextureUsage.COPY_DST});this.intermediateTextures.push(t)}}processEffects(e,t){const r=performance.now(),i=t.filter(c=>c.enabled);if(i.length===0)return this.lastProcessingTime=performance.now()-r,e;const s=this.aggregateEffectParams(i),a=i.some(c=>c.type==="blur"),n=i.find(c=>c.type==="blur"),o=this.device.createCommandEncoder({label:"Effects Processing"});if(o.copyTextureToTexture({texture:e},{texture:this.intermediateTextures[0]},{width:this.width,height:this.height}),this.currentTextureIndex=0,this.hasColorEffects(s)&&this.applyColorEffects(o,s),a&&n){const c=n.params;this.applyBlur(o,{radius:c.radius??0,sigma:c.sigma})}return this.device.queue.submit([o.finish()]),this.lastProcessingTime=performance.now()-r,this.intermediateTextures[this.currentTextureIndex]}aggregateEffectParams(e){const t={brightness:0,contrast:1,saturation:1,hue:0,temperature:0,tint:0,shadows:0,highlights:0};for(const r of e){const i=r.params;switch(r.type){case"brightness":t.brightness+=i.value??0;break;case"contrast":t.contrast*=i.value??1;break;case"saturation":t.saturation*=i.value??1;break;case"hue":t.hue+=i.rotation??0;break;case"temperature":t.temperature+=i.value??0;break;case"tint":t.tint+=i.value??0;break;case"tonal":t.shadows+=i.shadows??0,t.highlights+=i.highlights??0;break}}return t.brightness=Math.max(-1,Math.min(1,t.brightness)),t.contrast=Math.max(0,Math.min(4,t.contrast)),t.saturation=Math.max(0,Math.min(4,t.saturation)),t.hue=t.hue%360,t.temperature=Math.max(-1,Math.min(1,t.temperature)),t.tint=Math.max(-1,Math.min(1,t.tint)),t.shadows=Math.max(-1,Math.min(1,t.shadows)),t.highlights=Math.max(-1,Math.min(1,t.highlights)),t}hasColorEffects(e){return Math.abs(e.brightness)>.001||Math.abs(e.contrast-1)>.001||Math.abs(e.saturation-1)>.001||Math.abs(e.hue)>.001||Math.abs(e.temperature)>.001||Math.abs(e.tint)>.001||Math.abs(e.shadows)>.001||Math.abs(e.highlights)>.001}applyColorEffects(e,t){const r=z(t.brightness,t.contrast,t.saturation,t.hue,t.temperature,t.tint,t.shadows,t.highlights);this.device.queue.writeBuffer(this.effectsUniformBuffer,0,r.buffer);const i=this.intermediateTextures[this.currentTextureIndex],s=1-this.currentTextureIndex,a=this.intermediateTextures[s],n=this.device.createBindGroup({label:"Effects Bind Group",layout:this.effectsBindGroupLayout,entries:[{binding:0,resource:i.createView()},{binding:1,resource:a.createView()},{binding:2,resource:{buffer:this.effectsUniformBuffer}},{binding:3,resource:{buffer:this.dimensionsBuffer}}]}),o=e.beginComputePass({label:"Effects Compute Pass"});o.setPipeline(this.effectsPipeline),o.setBindGroup(0,n);const c=Math.ceil(this.width/16),f=Math.ceil(this.height/16);o.dispatchWorkgroups(c,f,1),o.end(),this.currentTextureIndex=s}applyBlur(e,t){t.radius<.5||(this.applyBlurPass(e,t,1,0),this.applyBlurPass(e,t,0,1))}applyBlurPass(e,t,r,i){const s=A(t.radius,t.sigma??t.radius/3,r,i);this.device.queue.writeBuffer(this.blurUniformBuffer,0,s.buffer);const a=this.intermediateTextures[this.currentTextureIndex],n=1-this.currentTextureIndex,o=this.intermediateTextures[n],c=this.device.createBindGroup({label:`Blur Bind Group (${r},${i})`,layout:this.blurBindGroupLayout,entries:[{binding:0,resource:a.createView()},{binding:1,resource:o.createView()},{binding:2,resource:{buffer:this.blurUniformBuffer}},{binding:3,resource:{buffer:this.dimensionsBuffer}}]}),f=e.beginComputePass({label:`Blur Compute Pass (${r},${i})`});f.setPipeline(this.blurPipeline),f.setBindGroup(0,c);const m=Math.ceil(this.width/16),l=Math.ceil(this.height/16);f.dispatchWorkgroups(m,l,1),f.end(),this.currentTextureIndex=n}onEffectsChange(e){this.effectsChangeCallbacks.push(e)}notifyEffectsChanged(e,t){const r=this.calculateEffectsHash(t),i=this.lastEffectsHash.get(e);if(r===i)return;this.lastEffectsHash.set(e,r);const s=this.pendingReRenders.get(e);s&&clearTimeout(s);const a=setTimeout(()=>{this.pendingReRenders.delete(e);for(const n of this.effectsChangeCallbacks)n(e,t)},16);this.pendingReRenders.set(e,a)}calculateEffectsHash(e){return e.filter(t=>t.enabled).map(t=>`${t.id}:${t.type}:${JSON.stringify(t.params)}`).join("|")}getLastProcessingTime(){return this.lastProcessingTime}resize(e,t){if(this.width=e,this.height=t,this.dimensionsBuffer){const r=B(e,t);this.device.queue.writeBuffer(this.dimensionsBuffer,0,r.buffer)}this.createIntermediateTextures()}dispose(){for(const e of this.pendingReRenders.values())clearTimeout(e);this.pendingReRenders.clear();for(const e of this.intermediateTextures)e.destroy();this.intermediateTextures=[],this.effectsUniformBuffer?.destroy(),this.blurUniformBuffer?.destroy(),this.dimensionsBuffer?.destroy(),this.effectsUniformBuffer=null,this.blurUniformBuffer=null,this.dimensionsBuffer=null,this.effectsChangeCallbacks=[],this.lastEffectsHash.clear()}}function N(u){if(u.blendMode&&u.blendMode!=="normal")return u.blendMode;const t=u.effects.find(r=>r.enabled&&r.type==="blend")?.params?.mode;return M(t)?t:"normal"}function U(u){return u.filter(e=>e.type!=="blend")}function W(){return`${L()}
struct VSOut {
  @builtin(position) pos: vec4<f32>,
};

@vertex
fn vs(@builtin(vertex_index) idx: u32) -> VSOut {
  var corners = array<vec2<f32>, 3>(
    vec2<f32>(-1.0, -1.0),
    vec2<f32>(3.0, -1.0),
    vec2<f32>(-1.0, 3.0),
  );
  var out: VSOut;
  out.pos = vec4<f32>(corners[idx], 0.0, 1.0);
  return out;
}

struct BlendParams {
  mode: u32,
  pad0: u32,
  pad1: u32,
  pad2: u32,
};

@group(0) @binding(0) var backdropTex: texture_2d<f32>;
@group(0) @binding(1) var layerTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> params: BlendParams;

fn straight(c: vec4<f32>) -> vec4<f32> {
  if (c.a <= 0.0) { return vec4<f32>(0.0); }
  return vec4<f32>(clamp(c.rgb / c.a, vec3<f32>(0.0), vec3<f32>(1.0)), c.a);
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4<f32> {
  let px = vec2<i32>(i32(in.pos.x), i32(in.pos.y));
  let backdrop = straight(textureLoad(backdropTex, px, 0));
  let layer = straight(textureLoad(layerTex, px, 0));
  let out = motionComposite(backdrop, layer, params.mode, vec2<u32>(u32(in.pos.x), u32(in.pos.y)));
  return vec4<f32>(out.rgb * out.a, out.a);
}
`}const y="rgba8unorm";class q{constructor(e){this.device=e,this.layout=e.createBindGroupLayout({label:"Layer Blend Layout",entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}},{binding:2,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]});const t=e.createShaderModule({label:"Layer Blend Shader",code:W()});this.pipeline=e.createRenderPipeline({label:"Layer Blend Pipeline",layout:e.createPipelineLayout({bindGroupLayouts:[this.layout]}),vertex:{module:t,entryPoint:"vs"},fragment:{module:t,entryPoint:"fs",targets:[{format:y}]},primitive:{topology:"triangle-list"}})}pipeline;layout;transientParams=[];backdrop=null;layer=null;width=0;height=0;ensureTextures(e,t){this.backdrop&&this.layer&&this.width===e&&this.height===t||(this.backdrop?.destroy(),this.layer?.destroy(),this.width=e,this.height=t,this.backdrop=this.device.createTexture({label:"Layer Blend Backdrop",size:{width:e,height:t},format:y,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),this.layer=this.device.createTexture({label:"Layer Blend Layer",size:{width:e,height:t},format:y,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT}))}composite(e,t,r,i){this.ensureTextures(t.width,t.height);const s=this.backdrop,a=this.layer;e.copyTextureToTexture({texture:t},{texture:s},{width:this.width,height:this.height});const n=e.beginRenderPass({label:"Layer Blend: layer",colorAttachments:[{view:a.createView(),clearValue:{r:0,g:0,b:0,a:0},loadOp:"clear",storeOp:"store"}]});i(n),n.end();const o=this.device.createBuffer({label:"Layer Blend Params",size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});this.device.queue.writeBuffer(o,0,new Uint32Array([S(r),0,0,0])),this.transientParams.push(o);const c=this.device.createBindGroup({label:"Layer Blend Bind Group",layout:this.layout,entries:[{binding:0,resource:s.createView()},{binding:1,resource:a.createView()},{binding:2,resource:{buffer:o}}]}),f=e.beginRenderPass({label:"Layer Blend: composite",colorAttachments:[{view:t.createView(),clearValue:{r:0,g:0,b:0,a:0},loadOp:"clear",storeOp:"store"}]});f.setPipeline(this.pipeline),f.setBindGroup(0,c),f.draw(3),f.end()}endFrame(){for(const e of this.transientParams)e.destroy();this.transientParams=[]}destroy(){this.endFrame(),this.backdrop?.destroy(),this.layer?.destroy(),this.backdrop=null,this.layer=null}}const H=500*1024*1024;function P(u,e){return`${u}:${e.toFixed(6)}`}class Y{cache=new Map;maxSize;currentSize=0;onEvict;constructor(e={}){this.maxSize=e.maxSize??H,this.onEvict=e.onEvict}get(e,t){const r=P(e,t),i=this.cache.get(r);return i?(i.lastUsed=Date.now(),i.texture):null}set(e,t,r,i){const s=P(e,t);for(this.cache.has(s)&&this.evictKey(s);this.currentSize+i>this.maxSize&&this.cache.size>0;)this.evictLRU();const a={texture:r,lastUsed:Date.now(),size:i,clipId:e,frameTime:t};this.cache.set(s,a),this.currentSize+=i}evict(e){const t=[];for(const[r,i]of this.cache.entries())i.clipId===e&&t.push(r);for(const r of t)this.evictKey(r)}evictLRU(){if(this.cache.size===0)return;let e=null,t=1/0;for(const[r,i]of this.cache.entries())i.lastUsed<t&&(t=i.lastUsed,e=r);e&&this.evictKey(e)}evictKey(e){const t=this.cache.get(e);t&&(this.onEvict&&this.onEvict(t),t.texture.destroy(),this.currentSize-=t.size,this.cache.delete(e))}clear(){for(const[e]of this.cache.entries())this.evictKey(e)}getMemoryUsage(){return this.currentSize}getMaxSize(){return this.maxSize}getCount(){return this.cache.size}has(e,t){const r=P(e,t);return this.cache.has(r)}getEntriesForClip(e){const t=[];for(const r of this.cache.values())r.clipId===e&&t.push(r);return t}getAllEntries(){return Array.from(this.cache.values())}}function $(u,e,t="rgba8unorm"){const i={rgba8unorm:4,rgba8snorm:4,rgba16float:8,rgba32float:16,bgra8unorm:4,r8unorm:1,rg8unorm:2}[t]??4;return u*e*i}class X{type="webgpu";canvas;adapter=null;device=null;context=null;width;height;_maxTextureCache;deviceLostCallbacks=[];layers=[];isDeviceLost=!1;deviceRecreationInProgress=!1;recreation=null;isDestroyed=!1;_config;frameBuffers=[];layerBlender=null;currentFrameBuffer=0;compositePipeline=null;transformPipeline=null;borderRadiusPipeline=null;compositeUniformLayout=null;compositeTextureLayout=null;transformUniformLayout=null;transformTextureLayout=null;borderRadiusUniformLayout=null;borderRadiusTextureLayout=null;layerUniformBuffer=null;transformUniformBuffer=null;borderRadiusUniformBuffer=null;textureSampler=null;effectsProcessor=null;effectsChangeCallbacks=[];currentFrameTexture=null;lastRenderTime=0;frameCache=null;frameCacheHits=0;frameCacheMisses=0;renderPipelineRef=null;bindGroupLayoutRef=null;constructor(e){this._config=e,this.width=e.width,this.height=e.height,this._maxTextureCache=e.maxTextureCache??500*1024*1024,this.canvas=new OffscreenCanvas(e.width,e.height),this.renderPipelineRef,this.bindGroupLayoutRef}get maxTextureCache(){return this._maxTextureCache}get config(){return this._config}async initialize(){try{if(this.isDestroyed=!1,!navigator.gpu)return console.warn("[WebGPURenderer] WebGPU not supported"),!1;if(this.adapter=await C(),!this.adapter||w(this.adapter))return console.warn("[WebGPURenderer] No hardware WebGPU adapter available"),!1;if(this.device=await this.adapter.requestDevice({requiredFeatures:[],requiredLimits:{maxTextureDimension2D:Math.max(this.width,this.height,4096),maxBindGroups:4,maxSampledTexturesPerShaderStage:16}}),this.setupDeviceLossHandling(),this.context=this.canvas.getContext("webgpu"),!this.context)return console.warn("[WebGPURenderer] Failed to get WebGPU context"),!1;const e=navigator.gpu.getPreferredCanvasFormat();return this.context.configure({device:this.device,format:e,alphaMode:"premultiplied"}),this.createFrameBuffers(),this.createBindGroupLayouts(),this.createUniformBuffers(),this.createTextureSampler(),await this.initializePipelines(),this.effectsProcessor=new V({device:this.device,width:this.width,height:this.height}),await this.effectsProcessor.initialize(),this.layerBlender=new q(this.device),this.effectsProcessor.onEffectsChange((t,r)=>{this.triggerReRender(t,r)}),this.frameCache=new Y({maxSize:this._maxTextureCache,onEvict:t=>{console.debug(`[WebGPURenderer] Evicted frame cache entry: ${t.clipId}:${t.frameTime}`)}}),!0}catch(e){return console.error("[WebGPURenderer] Initialization failed:",e),!1}}setupDeviceLossHandling(){if(!this.device)return;const e=this.device;e.lost.then(t=>{if(!(this.isDestroyed||this.device!==e)){console.warn(`[WebGPURenderer] Device lost: ${t.reason}`,t.message),this.isDeviceLost=!0;for(const r of this.deviceLostCallbacks)r();this.deviceRecreationInProgress||this.attemptDeviceRecreation().catch(r=>{console.error("[WebGPURenderer] Device recreation failed:",r)})}})}async attemptDeviceRecreation(){if(this.isDestroyed)return;this.deviceRecreationInProgress=!0;const e=3,t=1e3;for(let r=1;r<=e;r++){if(await new Promise(s=>setTimeout(s,t)),this.isDestroyed){this.deviceRecreationInProgress=!1;return}if(!this.isDeviceLost&&this.device){this.deviceRecreationInProgress=!1;return}if(await this.recreateDevice()){this.deviceRecreationInProgress=!1;return}}console.error("[WebGPURenderer] Failed to recreate device after multiple attempts"),this.deviceRecreationInProgress=!1}createFrameBuffers(){if(this.device){for(const e of this.frameBuffers)e.destroy();this.frameBuffers=[];for(let e=0;e<2;e++){const t=this.device.createTexture({size:{width:this.width,height:this.height},format:"rgba8unorm",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_SRC});this.frameBuffers.push(t)}}}createBindGroupLayouts(){this.device&&(this.compositeUniformLayout=this.device.createBindGroupLayout({label:"Composite Uniform Layout",entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),this.compositeTextureLayout=this.device.createBindGroupLayout({label:"Composite Texture Layout",entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,sampler:{type:"filtering"}},{binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"float"}}]}),this.transformUniformLayout=this.device.createBindGroupLayout({label:"Transform Uniform Layout",entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),this.transformTextureLayout=this.compositeTextureLayout,this.borderRadiusUniformLayout=this.device.createBindGroupLayout({label:"Border Radius Uniform Layout",entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:"uniform"}}]}),this.borderRadiusTextureLayout=this.compositeTextureLayout,this.bindGroupLayoutRef=this.compositeUniformLayout)}createUniformBuffers(){this.device&&(this.layerUniformBuffer=this.device.createBuffer({label:"Layer Uniform Buffer",size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.transformUniformBuffer=this.device.createBuffer({label:"Transform Uniform Buffer",size:96,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.borderRadiusUniformBuffer=this.device.createBuffer({label:"Border Radius Uniform Buffer",size:80,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}))}createTextureSampler(){this.device&&(this.textureSampler=this.device.createSampler({label:"Texture Sampler",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge"}))}async initializePipelines(){if(!this.device)return;const e=navigator.gpu.getPreferredCanvasFormat();await this.createCompositePipeline(e),await this.createTransformPipeline("rgba8unorm"),await this.createBorderRadiusPipeline("rgba8unorm"),this.renderPipelineRef=this.compositePipeline}async createCompositePipeline(e){if(!this.device||!this.compositeUniformLayout||!this.compositeTextureLayout)return;const t=this.device.createShaderModule({label:"Composite Shader",code:E});this.compositePipeline=this.device.createRenderPipeline({label:"Composite Pipeline",layout:this.device.createPipelineLayout({bindGroupLayouts:[this.compositeUniformLayout,this.compositeTextureLayout]}),vertex:{module:t,entryPoint:"vertexMain"},fragment:{module:t,entryPoint:"fragmentMain",targets:[{format:e,blend:{color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}}}]},primitive:{topology:"triangle-list"}})}async createTransformPipeline(e){if(!this.device||!this.transformUniformLayout||!this.transformTextureLayout)return;const t=this.device.createShaderModule({label:"Transform Shader",code:F});this.transformPipeline=this.device.createRenderPipeline({label:"Transform Pipeline",layout:this.device.createPipelineLayout({bindGroupLayouts:[this.transformUniformLayout,this.transformTextureLayout]}),vertex:{module:t,entryPoint:"vertexMain"},fragment:{module:t,entryPoint:"fragmentMain",targets:[{format:e,blend:{color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}}}]},primitive:{topology:"triangle-list"}})}async createBorderRadiusPipeline(e){if(!this.device||!this.borderRadiusUniformLayout||!this.borderRadiusTextureLayout)return;const t=this.device.createShaderModule({label:"Border Radius Shader",code:D});this.borderRadiusPipeline=this.device.createRenderPipeline({label:"Border Radius Pipeline",layout:this.device.createPipelineLayout({bindGroupLayouts:[this.borderRadiusUniformLayout,this.borderRadiusTextureLayout]}),vertex:{module:t,entryPoint:"vertexMain"},fragment:{module:t,entryPoint:"fragmentMain",targets:[{format:e,blend:{color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}}}]},primitive:{topology:"triangle-list"}})}isSupported(){return typeof navigator<"u"&&"gpu"in navigator}destroy(){if(!this.isDestroyed){this.isDestroyed=!0,this.deviceRecreationInProgress=!1,this.layerBlender?.destroy(),this.layerBlender=null,this.effectsProcessor&&(this.effectsProcessor.dispose(),this.effectsProcessor=null),this.frameCache&&(this.frameCache.clear(),this.frameCache=null);for(const e of this.frameBuffers)e.destroy();this.frameBuffers=[],this.currentFrameTexture&&(this.currentFrameTexture.destroy(),this.currentFrameTexture=null),this.layerUniformBuffer?.destroy(),this.transformUniformBuffer?.destroy(),this.borderRadiusUniformBuffer?.destroy(),this.layerUniformBuffer=null,this.transformUniformBuffer=null,this.borderRadiusUniformBuffer=null,this.compositePipeline=null,this.transformPipeline=null,this.borderRadiusPipeline=null,this.renderPipelineRef=null,this.compositeUniformLayout=null,this.compositeTextureLayout=null,this.transformUniformLayout=null,this.transformTextureLayout=null,this.borderRadiusUniformLayout=null,this.borderRadiusTextureLayout=null,this.bindGroupLayoutRef=null,this.textureSampler=null,this.device&&(this.device.destroy(),this.device=null),this.adapter=null,this.context=null,this.deviceLostCallbacks=[],this.effectsChangeCallbacks=[],this.layers=[],this.frameCacheHits=0,this.frameCacheMisses=0}}beginFrame(){!this.device||this.isDeviceLost||(this.layers=[],this.currentFrameBuffer=1-this.currentFrameBuffer)}renderLayer(e){this.layers.push(e)}async endFrame(){if(!this.device||!this.context||this.isDeviceLost)throw new Error("WebGPU device not available");const e=performance.now(),t=this.context.getCurrentTexture(),r=this.device.createCommandEncoder({label:"Frame Command Encoder"}),i=this.frameBuffers[this.currentFrameBuffer],s=r.beginRenderPass({label:"Frame Buffer Render Pass",colorAttachments:[{view:i.createView(),clearValue:{r:0,g:0,b:0,a:0},loadOp:"clear",storeOp:"store"}]});this.renderLayersToFrame(r,i,s);const a=r.beginRenderPass({label:"Present Render Pass",colorAttachments:[{view:t.createView(),clearValue:{r:0,g:0,b:0,a:0},loadOp:"clear",storeOp:"store"}]});this.renderFrameBufferToScreen(a),a.end();const n=r.finish();this.device.queue.submit([n]),this.layerBlender?.endFrame();const o=Math.ceil(this.width*4/256)*256,c=this.device.createBuffer({size:o*this.height,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),f=this.device.createCommandEncoder();f.copyTextureToBuffer({texture:i},{buffer:c,bytesPerRow:o},{width:this.width,height:this.height}),this.device.queue.submit([f.finish()]),await c.mapAsync(1);const m=c.getMappedRange(),l=new Uint8ClampedArray(m),h=new Uint8ClampedArray(this.width*this.height*4),b=o,p=this.width*4;for(let d=0;d<this.height;d++){const g=d*b,v=d*p;h.set(l.subarray(g,g+p),v)}c.unmap(),c.destroy();const x=new ImageData(h,this.width,this.height);return this.lastRenderTime=performance.now()-e,createImageBitmap(x,{premultiplyAlpha:"premultiply"})}renderLayersToFrame(e,t,r){let i=r;for(const s of this.layers){const a=N(s);if(a!=="normal"&&this.layerBlender){i.end(),this.layerBlender.composite(e,t,a,n=>this.renderLayerToPass(n,s)),i=e.beginRenderPass({label:"Frame Buffer Render Pass (continued)",colorAttachments:[{view:t.createView(),loadOp:"load",storeOp:"store"}]});continue}this.renderLayerToPass(i,s)}i.end()}renderLayerToPass(e,t){if(!(!this.device||!this.textureSampler)){if(!t.texture||!("createView"in t.texture))return;const r=t.texture,i=t.borderRadius>0;let s=r;U(t.effects).length>0&&this.effectsProcessor&&(s=this.effectsProcessor.processEffects(r,U(t.effects))),i&&this.borderRadiusPipeline?this.renderLayerWithBorderRadius(e,s,t):this.transformPipeline&&this.renderLayerWithTransform(e,s,t)}}renderLayerWithTransform(e,t,r){if(!this.device||!this.transformPipeline||!this.transformUniformBuffer||!this.transformUniformLayout||!this.transformTextureLayout||!this.textureSampler)return;const i=T(r.transform.position,r.transform.scale,r.transform.rotation,r.transform.anchor,this.width,this.height,r.pixelAspect),s=O(i,r.opacity*r.transform.opacity,r.borderRadius,r.transform.crop);this.device.queue.writeBuffer(this.transformUniformBuffer,0,s.buffer);const a=this.device.createBindGroup({label:"Transform Uniform Bind Group",layout:this.transformUniformLayout,entries:[{binding:0,resource:{buffer:this.transformUniformBuffer}}]}),n=this.device.createBindGroup({label:"Transform Texture Bind Group",layout:this.transformTextureLayout,entries:[{binding:0,resource:this.textureSampler},{binding:1,resource:t.createView()}]});e.setPipeline(this.transformPipeline),e.setBindGroup(0,a),e.setBindGroup(1,n),e.draw(6)}renderLayerWithBorderRadius(e,t,r){if(!this.device||!this.borderRadiusPipeline||!this.borderRadiusUniformBuffer||!this.borderRadiusUniformLayout||!this.borderRadiusTextureLayout||!this.textureSampler)return;const i=T(r.transform.position,r.transform.scale,r.transform.rotation,r.transform.anchor,this.width,this.height,r.pixelAspect),s=Math.min(r.borderRadius/100,.5),a=new Float32Array(20);a.set(i,0),a[16]=r.opacity*r.transform.opacity,a[17]=s,a[18]=this.width/this.height,a[19]=.01,this.device.queue.writeBuffer(this.borderRadiusUniformBuffer,0,a.buffer);const n=this.device.createBindGroup({label:"Border Radius Uniform Bind Group",layout:this.borderRadiusUniformLayout,entries:[{binding:0,resource:{buffer:this.borderRadiusUniformBuffer}}]}),o=this.device.createBindGroup({label:"Border Radius Texture Bind Group",layout:this.borderRadiusTextureLayout,entries:[{binding:0,resource:this.textureSampler},{binding:1,resource:t.createView()}]});e.setPipeline(this.borderRadiusPipeline),e.setBindGroup(0,n),e.setBindGroup(1,o),e.draw(6)}renderFrameBufferToScreen(e){if(!this.device||!this.compositePipeline||!this.layerUniformBuffer||!this.compositeUniformLayout||!this.compositeTextureLayout||!this.textureSampler)return;const t=this.frameBuffers[this.currentFrameBuffer],r=_(1);this.device.queue.writeBuffer(this.layerUniformBuffer,0,r.buffer);const i=this.device.createBindGroup({label:"Composite Uniform Bind Group",layout:this.compositeUniformLayout,entries:[{binding:0,resource:{buffer:this.layerUniformBuffer}}]}),s=this.device.createBindGroup({label:"Composite Texture Bind Group",layout:this.compositeTextureLayout,entries:[{binding:0,resource:this.textureSampler},{binding:1,resource:t.createView()}]});e.setPipeline(this.compositePipeline),e.setBindGroup(0,i),e.setBindGroup(1,s),e.draw(3)}createTextureFromImage(e){if(!this.device)throw new Error("WebGPU device not initialized");const t=this.device.createTexture({size:{width:e.width,height:e.height},format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});return this.device.queue.copyExternalImageToTexture({source:e},{texture:t},{width:e.width,height:e.height}),t}releaseTexture(e){e&&"destroy"in e&&e.destroy()}applyEffects(e,t){return!this.effectsProcessor||!e||!("destroy"in e&&"createView"in e)?e:this.effectsProcessor.processEffects(e,t)}notifyEffectsChanged(e,t){this.effectsProcessor&&this.effectsProcessor.notifyEffectsChanged(e,t)}onEffectsReRender(e){this.effectsChangeCallbacks.push(e)}triggerReRender(e,t){const r=performance.now();for(const i of this.effectsChangeCallbacks)i(e,t);this.lastRenderTime=performance.now()-r,this.lastRenderTime>100&&console.warn(`[WebGPURenderer] Re-render took ${this.lastRenderTime.toFixed(2)}ms, exceeds 100ms target`)}getLastRenderTime(){return this.lastRenderTime}getEffectsProcessingTime(){return this.effectsProcessor?.getLastProcessingTime()??0}onDeviceLost(e){this.deviceLostCallbacks.push(e)}recreateDevice(){if(this.recreation)return this.recreation;const e=(async()=>{this.isDeviceLost=!1;const t=this.deviceLostCallbacks;this.destroy(),this.deviceLostCallbacks=t;const r=await this.initialize();return r||(this.isDeviceLost=!0),r})();return this.recreation=e.finally(()=>{this.recreation=null}),this.recreation}resize(e,t){if(this.width=e,this.height=t,this.canvas.width=e,this.canvas.height=t,this.context&&this.device){const r=navigator.gpu.getPreferredCanvasFormat();this.context.configure({device:this.device,format:r,alphaMode:"premultiplied"}),this.createFrameBuffers(),this.effectsProcessor&&this.effectsProcessor.resize(e,t)}}getMemoryUsage(){return this.width*this.height*4*2}getDevice(){return this.device}isLost(){return this.isDeviceLost}getCachedFrame(e,t){if(!this.frameCache)return null;const r=this.frameCache.get(e,t);return r?(this.frameCacheHits++,r):(this.frameCacheMisses++,null)}cacheFrame(e,t,r){if(!this.device)throw new Error("WebGPU device not initialized");const i=this.getCachedFrame(e,t);if(i)return i;const s=this.createTextureFromImage(r),a=$(r.width,r.height,"rgba8unorm");return this.frameCache&&this.frameCache.set(e,t,s,a),s}hasFrameCached(e,t){return this.frameCache?.has(e,t)??!1}evictClipFrames(e){this.frameCache?.evict(e)}getFrameCacheStats(){const e=this.frameCacheHits+this.frameCacheMisses;return{hits:this.frameCacheHits,misses:this.frameCacheMisses,hitRate:e>0?this.frameCacheHits/e:0,memoryUsage:this.frameCache?.getMemoryUsage()??0,maxSize:this.frameCache?.getMaxSize()??0,entryCount:this.frameCache?.getCount()??0}}clearFrameCache(){this.frameCache?.clear(),this.frameCacheHits=0,this.frameCacheMisses=0}getRenderPipeline(){return this.compositePipeline}getTransformPipeline(){return this.transformPipeline}getBorderRadiusPipeline(){return this.borderRadiusPipeline}arePipelinesInitialized(){return this.compositePipeline!==null&&this.transformPipeline!==null&&this.borderRadiusPipeline!==null}}const Q=Object.freeze(Object.defineProperty({__proto__:null,WebGPURenderer:X},Symbol.toStringTag,{value:"Module"}));export{Y as T,X as W,V as a,E as b,$ as c,D as d,_ as e,O as f,T as g,I as h,k as i,z as j,A as k,B as l,F as t,Q as w};
