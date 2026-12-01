// Does this container's Chromium give a page navigator.gpu, and an adapter? Tried with several sets of flags.
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { console.log(JSON.stringify({ playwright: false })); process.exit(0); }
const FLAGS = { none: [], unsafe: ["--enable-unsafe-webgpu"], vulkan: ["--enable-unsafe-webgpu", "--enable-features=Vulkan"],
  swiftshader: ["--enable-unsafe-webgpu", "--use-webgpu-adapter=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  angle: ["--enable-unsafe-webgpu", "--use-angle=swiftshader", "--enable-features=Vulkan", "--use-vulkan=swiftshader", "--ignore-gpu-blocklist"] };
const http = require("http");
// a page from localhost, which is a secure context (WebGPU is only offered to one)
const server = http.createServer((q, r) => { r.writeHead(200, { "content-type": "text/html" }); r.end("<p>gpu</p>"); });
server.listen(0, async () => {
  const url = "http://localhost:" + server.address().port + "/", out = {};
  for (const [name, args] of Object.entries(FLAGS)) {
    const b = await chromium.launch({ args }); const p = await b.newPage();
    await p.goto(url);
    out[name] = await p.evaluate(async () => { if (!navigator.gpu) return { gpu: false, secure: isSecureContext };
      const a = await navigator.gpu.requestAdapter().catch(e => null); if (!a) return { gpu: true, adapter: false };
      const info = a.info || (a.requestAdapterInfo ? await a.requestAdapterInfo() : {}); return { gpu: true, adapter: true, vendor: info.vendor, architecture: info.architecture, description: info.description, fallback: a.isFallbackAdapter }; });
    out[name].version = b.version(); await b.close();
  }
  console.log(JSON.stringify(out, null, 1)); server.close();
});
