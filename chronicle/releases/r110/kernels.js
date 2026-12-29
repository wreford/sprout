// Exact bounded integer kernel for the original settlement-value rule.
// Four independent packed i32 lanes; a single source fingerprint guards specialization.
// Native Wasm binary generated in JS, independent of browser dependencies.
const U=n=>{let a=[];do{let b=n&127;n>>>=7;a.push(b|(n?128:0))}while(n);return a}
const S=n=>{let a=[];for(;;){let b=n&127;n>>=7;let done=(n===0&&!(b&64))||(n===-1&&(b&64));a.push(b|(done?0:128));if(done)return a}}
const flat=(...a)=>a.flat(Infinity),vec=a=>flat(U(a.length),a),sec=(k,a)=>flat(k,U(a.length),a),name=s=>vec([...new TextEncoder().encode(s)])
const c=n=>flat(0x41,S(n)),get=i=>flat(0x20,U(i)),set=i=>flat(0x21,U(i)),op=(i,...a)=>flat(0xfd,U(i),a)
const addr=(p,i)=>flat(get(p),get(i),c(2),0x74,0x6a)
const vload=(p,i)=>flat(addr(p,i),op(0,2,0))
const load=(p,i)=>flat(addr(p,i),0x28,2,0)
const splat=n=>flat(c(n),op(17))
const vscale=(p,i,n)=>flat(vload(p,i),splat(n),op(181))
const scale=(p,i,n)=>flat(load(p,i),c(n),0x6c)
function loop(limit,step,body){return flat(0x02,0x40,0x03,0x40,get(6),limit,0x4f,0x0d,1,body,get(6),c(step),0x6a,set(6),0x0c,0,0x0b,0x0b)}
export function wasmBytes(simd=true){
  // run(foodPtr, prodPtr, goldPtr, distPtr, outputPtr, n)
  const vector=flat(addr(4,6),vscale(0,6,4),vscale(1,6,3),op(174),vscale(2,6,2),op(174),vload(3,6),op(177),op(11,2,0))
  const scalar=flat(addr(4,6),scale(0,6,4),scale(1,6,3),0x6a,scale(2,6,2),0x6a,load(3,6),0x6b,0x36,2,0)
  const body=flat(vec([[1,0x7f]]),c(0),set(6),simd?loop(flat(get(5),c(-4),0x71),4,vector):[],loop(get(5),1,scalar),0x0b)
  return Uint8Array.from(flat([0,97,115,109,1,0,0,0],sec(1,vec([[0x60,...vec(Array(6).fill(0x7f)),...vec([])]])),sec(3,vec([0])),sec(5,vec([[0,1]])),sec(7,vec([flat(name('memory'),2,0),flat(name('run'),0,0)])),sec(10,vec([flat(U(body.length),body)]))))
}
const weights=(rows)=>{const n=rows.length;if(n>1_000_000)throw Error('Batch too large');const a=new Int32Array(n*4);for(let i=0;i<n;i++){if(rows[i].length!==4)throw Error('Four columns required');for(let k=0;k<4;k++){const x=rows[i][k];if(!Number.isInteger(x)||Math.abs(x)>1000000)throw Error('Kernel accepts bounded integers');a[k*n+i]=x}}return a}
let wasm
export async function scoreSIMD(rows){const a=weights(rows),n=rows.length;if(!n)return new Int32Array()
  if(!wasm){const bytes=wasmBytes(true);if(!WebAssembly.validate(bytes))throw Error('SIMD128 unavailable');wasm=(await WebAssembly.instantiate(bytes)).instance.exports}
  const total=n*20,pages=Math.ceil(total/65536),memory=wasm.memory
  if(memory.buffer.byteLength<pages*65536)memory.grow(pages-memory.buffer.byteLength/65536)
  const t=performance.now();new Int32Array(memory.buffer,0,a.length).set(a)
  wasm.run(0,n*4,n*8,n*12,n*16,n)
  const values=new Int32Array(memory.buffer,n*16,n).slice()
  return {values,ms:performance.now()-t,bytes:wasmBytes(true).length,backend:'Wasm SIMD128'}
}
export async function scoreGPU(rows){
  const a=weights(rows),n=rows.length
  if(!navigator?.gpu)throw Error('WebGPU unavailable on this device')
  if(!n)return {values:new Int32Array(),ms:0,backend:'WebGPU'}
  const adapter=await navigator.gpu.requestAdapter();if(!adapter)throw Error('No WebGPU adapter')
  const device=await adapter.requestDevice()
  let input,out,read;
  try{
    const code=`@group(0) @binding(0) var<storage,read> x:array<i32>;
@group(0) @binding(1) var<storage,read_write> y:array<i32>;
@compute @workgroup_size(128) fn run(@builtin(global_invocation_id) id:vec3<u32>){let i=id.x;if(i<${n}u){y[i] = x[i]*4+x[i+${n}u]*3+x[i+${2*n}u]*2-x[i+${3*n}u];}}`
    const p=device.createComputePipeline({layout:'auto',compute:{module:device.createShaderModule({code}),entryPoint:'run'}})
    input=device.createBuffer({size:a.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})
    out=device.createBuffer({size:n*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC})
    read=device.createBuffer({size:n*4,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})
    const bind=device.createBindGroup({layout:p.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:input}},{binding:1,resource:{buffer:out}}]})
    const t=performance.now();device.queue.writeBuffer(input,0,a)
    let enc=device.createCommandEncoder(),pass=enc.beginComputePass();pass.setPipeline(p);pass.setBindGroup(0,bind);pass.dispatchWorkgroups(Math.ceil(n/128));pass.end();enc.copyBufferToBuffer(out,0,read,0,n*4);device.queue.submit([enc.finish()])
    await read.mapAsync(GPUMapMode.READ);const values=new Int32Array(read.getMappedRange()).slice();read.unmap()
    return {values,ms:performance.now()-t,backend:'WebGPU (includes transfer/readback)',device:adapter.info?.description||adapter.info?.device||'adapter'}
  }finally{input?.destroy();out?.destroy();read?.destroy();device.destroy()}
}
export function scoreJS(rows){let t=performance.now();const values=Int32Array.from(rows,([f,p,g,d])=>4*f+3*p+2*g-d);return {values,ms:performance.now()-t,backend:'JavaScript'}}
