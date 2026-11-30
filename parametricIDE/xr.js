// Real AR on Android (Chrome's WebXR): the phone finds the floor, a ring shows where the model would stand, and a tap
// puts it there at its true size, staying put as you walk round it. The model is drawn in millimetres, the phone's world
// is in metres, so the whole scene is scaled by a thousandth while the session lasts. On an iPhone, AR Quick Look does
// this instead (usdz.js). Nothing here runs unless the browser says it can.
import * as THREE from "three";

export async function canPlaceForReal() {
  try { return !!(navigator.xr && await navigator.xr.isSessionSupported("immersive-ar")); } catch (e) { return false; }
}

export async function placeForReal(view, { overlay = null, onEnd = () => {}, note = () => {} } = {}) {
  const renderer = view.renderer, scene = view.scene, box = view.box(), centre = box.isEmpty() ? new THREE.Vector3() : box.getCenter(new THREE.Vector3()), floor = box.isEmpty() ? 0 : box.min.y;
  const session = await navigator.xr.requestSession("immersive-ar", { requiredFeatures: ["hit-test"], optionalFeatures: ["dom-overlay"], ...(overlay ? { domOverlay: { root: overlay } } : {}) });
  const keep = { scale: scene.scale.clone(), position: scene.position.clone(), background: scene.background, grid: view.grid.visible, origin: view.origin.visible, driver: view.driver };
  view.xrActive = true; scene.background = null; view.grid.visible = false; view.origin.visible = false; view.driver = () => {};   // the page's own loop rests
  const clear = [renderer.getClearColor(new THREE.Color()), renderer.getClearAlpha()]; renderer.setClearColor(0x000000, 0);   // the room shows through
  // the scene itself is scaled to metres and moved to where the model is put; the ring lives outside it, in metres
  scene.scale.setScalar(0.001);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.15, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
  ring.matrixAutoUpdate = false; ring.visible = false; const ringScene = new THREE.Scene(); ringScene.add(ring);
  renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType("local"); await renderer.xr.setSession(session);
  const viewer = await session.requestReferenceSpace("viewer"), source = await session.requestHitTestSource({ space: viewer });
  let placed = false; note("Point at the floor until the ring shows, then tap to put it there");
  const hide = on => { for (const b of view.bodies) b.obj.visible = on; };
  hide(false);
  session.addEventListener("select", () => {
    if (!ring.visible) return;
    const at = new THREE.Vector3().setFromMatrixPosition(ring.matrix);
    // the model's floor-centre goes to the point found: positions are scaled, so the offset is in scaled units
    scene.position.set(at.x - centre.x * 0.001, at.y - floor * 0.001, at.z - centre.z * 0.001); hide(true); placed = true;
    note("Walk round it · tap somewhere else to move it");
  });
  const camera = new THREE.PerspectiveCamera();
  renderer.setAnimationLoop((t, frame) => {
    if (frame) {
      const hits = frame.getHitTestResults(source), ref = renderer.xr.getReferenceSpace();
      if (hits.length) { const pose = hits[0].getPose(ref); ring.visible = true; ring.matrix.fromArray(pose.transform.matrix); } else ring.visible = false;
    }
    renderer.autoClear = true; renderer.render(scene, camera); renderer.autoClear = false; renderer.render(ringScene, camera); renderer.autoClear = true;
  });
  session.addEventListener("end", () => {
    renderer.setAnimationLoop(null); renderer.xr.enabled = false; view.xrActive = false; source.cancel && source.cancel();
    scene.scale.copy(keep.scale); scene.position.copy(keep.position); scene.background = keep.background; view.grid.visible = keep.grid; view.origin.visible = keep.origin; view.driver = keep.driver; hide(true); renderer.setClearColor(clear[0], clear[1]);
    view.resize(); onEnd(placed);
  });
  return session;
}
