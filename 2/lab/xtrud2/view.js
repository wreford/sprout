// Draws a built model (build.js's result) on a canvas with three.js (MIT, a vendored library in parametricIDE/vendor):
// each part's mesh once, drawn as GPU instances where it stands; its sharp edges as lines; a drag turns it.
import { mat } from "./cad.js";
let T = null;
export async function show(canvas, built) {
  T ??= await import("../../../parametricIDE/vendor/three.min.js");
  const css = n => getComputedStyle(canvas).getPropertyValue(n).trim(), renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new T.Scene(), group = new T.Group(), box = new T.Box3(); scene.add(group);
  scene.add(new T.HemisphereLight(0xffffff, 0x445566, 1.6)); const sun = new T.DirectionalLight(0xffffff, 1.8); scene.add(sun);
  const steel = new T.MeshStandardMaterial({ color: 0x9aa7b8, metalness: 0.25, roughness: 0.6, flatShading: true }), ink = new T.LineBasicMaterial({ color: css("--fg") || "#222" });
  for (const p of built.parts) {
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p.mesh.pos, 3)); g.setIndex(new T.BufferAttribute(p.mesh.tri, 1)); g.computeBoundingBox();
    const im = new T.InstancedMesh(g, steel, p.places.length), M = new T.Matrix4(), src = p.mesh.lines, lines = new Float32Array(src.length * p.places.length);
    p.places.forEach((m, i) => { im.setMatrixAt(i, M.fromArray(m)); box.union(g.boundingBox.clone().applyMatrix4(M));
      for (let k = 0; k < src.length; k += 3) lines.set(mat.point(m, [src[k], src[k + 1], src[k + 2]]), i * src.length + k); });
    const lg = new T.BufferGeometry(); lg.setAttribute("position", new T.BufferAttribute(lines, 3));
    group.add(im, new T.LineSegments(lg, ink));
  }
  // Z is up; the camera looks at the middle from a three-quarter view, far enough to hold it all
  const mid = box.getCenter(new T.Vector3()), r = box.getSize(new T.Vector3()).length() / 2, cam = new T.PerspectiveCamera(32, 1, r / 50, r * 20); cam.up.set(0, 0, 1);
  let az = 0.9, el = 0.45;
  const draw = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    const d = r / Math.sin(cam.fov * Math.PI / 360) * (w < h ? h / w : 1) * 1.05;
    cam.position.set(mid.x + d * Math.cos(el) * Math.cos(az), mid.y + d * Math.cos(el) * Math.sin(az), mid.z + d * Math.sin(el)); cam.lookAt(mid);
    sun.position.copy(cam.position).add(new T.Vector3(0, 0, r)); renderer.render(scene, cam);
  };
  let from = null;
  canvas.onpointerdown = e => { from = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = e => { if (!from) return; az -= (e.clientX - from[0]) * 0.01; el = Math.max(-1.5, Math.min(1.5, el + (e.clientY - from[1]) * 0.01)); from = [e.clientX, e.clientY]; draw(); };
  canvas.onpointerup = canvas.onpointercancel = () => { from = null; };
  new ResizeObserver(draw).observe(canvas); draw();
}
