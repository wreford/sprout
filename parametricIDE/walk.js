// Walk: go inside the model as a person. A camera at eye height, gravity, jumping, and walls that stop you; floors,
// stairs and roofs you can stand on are whatever the model is made of. The person is sized to the model: a person in a
// house is 1.75 m tall, and in a gearbox is small enough to stand between the teeth.
// Keys: W A S D or the arrows to walk, Shift to run, Space to jump, the mouse (or a drag) to look. On a touch screen a
// stick on the left walks and a drag on the right looks. The view's own loop calls step(); nothing here owns the page.
import * as THREE from "three";
import { run, solveAssembly, mat } from "./cad.js";
import { EXAMPLES } from "./models.js";
import { creasedGeometry } from "./view.js";

const down = new THREE.Vector3(0, -1, 0);

export class Walker {
  constructor(view) {
    this.view = view;
    const box = view.box(), size = box.isEmpty() ? new THREE.Vector3(1000, 1000, 1000) : box.getSize(new THREE.Vector3());
    const centre = box.isEmpty() ? new THREE.Vector3() : box.getCenter(new THREE.Vector3());
    // a full-size person for anything a person could walk in (taller than 2.2 m); smaller models get a smaller person
    this.scale = size.y >= 2200 ? 1 : Math.max(0.01, Math.max(size.y, Math.max(size.x, size.z) / 3) / 2600);
    const s = this.scale;
    this.eye = 1650 * s; this.radius = 280 * s; this.stepUp = 380 * s; this.speed = 1500 * s; this.jump = 4200 * Math.sqrt(s); this.gravity = 9810 * s;
    this.floor = box.isEmpty() ? 0 : box.min.y;   // an endless ground at the foot of the model
    this.cam = new THREE.PerspectiveCamera(72, view.w / view.h, Math.max(0.5, 20 * s), Math.max(10000, size.length() * 40));
    this.cam.rotation.order = "YXZ";
    // start outside, on the ground, on the side the view was looking from, facing the middle
    const from = view.camera.position.clone().sub(view.controls.target); from.y = 0; if (from.lengthSq() < 1e-9) from.set(0, 0, 1); from.normalize();
    const back = Math.max(size.x, size.z) / 2 + Math.max(1200 * s, Math.max(size.x, size.z) * 0.25);
    this.feet = new THREE.Vector3(centre.x, this.floor, centre.z).addScaledVector(from, back);
    this.yaw = Math.atan2(from.x, from.z); this.pitch = s < 1 ? -0.12 : -0.05;
    this.start = { feet: this.feet.clone(), yaw: this.yaw, pitch: this.pitch };   // where Home brings you back to
    this.vy = 0; this.onGround = true; this.keys = new Set(); this.stick = { x: 0, y: 0 }; this.last = 0; this.wantJump = false;
    this.ray = new THREE.Raycaster();
    // seen from behind: a construction worker that walks, runs and jumps, and a camera that follows it (V switches)
    this.third = false; this.facing = this.yaw + Math.PI; this.phase = 0; this.figure = figure(s); this.figure.visible = false;   // it faces into the model, away from the camera
  }
  setThird(on) { this.third = !!on; this.figure.visible = this.third; }
  solids() { return this.view.bodies.filter(b => b.shell && b.shell.visible !== false && b.obj.visible !== false && !(this.view.look.finish !== "xray" && b.mat && b.mat.transparent && b.mat.opacity < 0.5)).map(b => b.shell); }   // what is hidden, or ghosted as not yet built, does not stop you
  // back where the walk began, standing, facing the model: for when you are lost inside it or up on a roof
  home() { this.feet.copy(this.start.feet); this.yaw = this.start.yaw; this.pitch = this.start.pitch; this.vy = 0; this.flying = false; this.cam.fov = 72; this.cam.updateProjectionMatrix(); }
  // the wheel is a zoom lens: a narrower view to read something far off, a wider one in a small room (30° to 100°)
  lens(steps) { this.cam.fov = Math.max(30, Math.min(100, this.cam.fov * Math.pow(1.08, steps))); this.cam.updateProjectionMatrix(); return this.cam.fov; }
  // zoomed in, the same move of the mouse turns the head less, so aiming at something far off stays steady
  look(dx, dy) { const k = 0.0032 * this.cam.fov / 72; this.yaw -= dx * k; this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch - dy * k)); }
  // the nearest thing along a ray, or null
  _cast(from, dir, far, solids) { this.ray.set(from, dir); this.ray.far = far; const h = this.ray.intersectObjects(solids, false)[0]; return h ? h : null; }
  step(now) {
    const dt = this.last ? Math.max(0, Math.min(0.05, (now - this.last) / 1000)) : 0; this.last = now;
    const solids = this.solids(), s = this.scale;
    // which way the keys (or the stick) say, turned to where the person faces
    let fx = 0, fz = 0; const k = this.keys;
    if (k.has("w") || k.has("arrowup")) fz -= 1; if (k.has("s") || k.has("arrowdown")) fz += 1;
    if (k.has("a") || k.has("arrowleft")) fx -= 1; if (k.has("d") || k.has("arrowright")) fx += 1;
    fx += this.stick.x; fz += this.stick.y;
    const len = Math.hypot(fx, fz); if (len > 1) { fx /= len; fz /= len; }
    const run = k.has("shift") ? 2.2 : 1, sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    const move = new THREE.Vector3(fx * cos + fz * sin, 0, -fx * sin + fz * cos).multiplyScalar(this.speed * run * dt);
    // walls: try the move, and if something stands in the way at knee or chest height, slide along it
    for (const axis of ["x", "z"]) {
      const d = move[axis]; if (!d) continue;
      const dir = new THREE.Vector3(axis === "x" ? Math.sign(d) : 0, 0, axis === "z" ? Math.sign(d) : 0);
      let blocked = false;
      for (const h of [this.stepUp + 40 * s, this.eye * 0.6, this.eye]) {
        const hit = this._cast(this.feet.clone().setY(this.feet.y + h), dir, this.radius + Math.abs(d), solids);
        if (hit) { blocked = true; break; }
      }
      if (!blocked) this.feet[axis] += d;
    }
    // gravity, and what is underfoot: the highest surface within a step up, or the endless ground
    if (this.wantJump && this.onGround && !this.flying) { this.vy = this.jump; this.onGround = false; } this.wantJump = false;
    // flying: no gravity; Space (or the Jump button held) rises, C sinks
    if (this.flying) this.vy = (k.has(" ") || this.rising ? 1 : 0) * this.speed * run - (k.has("c") ? 1 : 0) * this.speed * run;
    else this.vy -= this.gravity * dt;
    let y = this.feet.y + this.vy * dt;
    const head = this.feet.clone().setY(this.feet.y + this.stepUp), under = this._cast(head, down, this.stepUp + Math.max(0, -this.vy * dt) + 2 * s, solids);
    const ground = Math.max(this.floor, under ? under.point.y : -Infinity);
    if (y <= ground) { y = ground; this.vy = 0; this.onGround = true; } else this.onGround = y - ground < 2 * s && this.vy <= 0;
    if (this.flying) y = Math.max(y, ground);
    // a ceiling stops a jump
    if (this.vy > 0) { const top = this._cast(this.feet.clone().setY(this.feet.y + this.eye * 0.9), new THREE.Vector3(0, 1, 0), this.eye * 0.2 + this.vy * dt, solids); if (top) this.vy = 0; }
    this.feet.y = y;
    const cam = this.cam; cam.aspect = this.view.w / this.view.h; cam.updateProjectionMatrix();
    this.moving = !!len;
    // the figure: it turns to the way it walks, swings its arms and legs as it goes, and throws its arms up in the air
    const f = this.figure; f.position.copy(this.feet);
    if (len) { const want = Math.atan2(move.x, move.z); let d = want - this.facing; d = Math.atan2(Math.sin(d), Math.cos(d)); this.facing += d * Math.min(1, dt * 12); }
    f.rotation.y = this.facing; this.phase += dt * (len ? 9 * run : 0);
    const swing = len ? Math.sin(this.phase) * 0.7 : 0, air = !this.onGround;
    f.userData.legs[0].rotation.x = this.flying && air ? 0.2 : air ? -0.5 : swing; f.userData.legs[1].rotation.x = air ? 0.3 : -swing;
    f.userData.arms[0].rotation.x = air ? -2.6 : -swing; f.userData.arms[1].rotation.x = air ? -2.6 : swing;
    if (!this.third) { cam.position.set(this.feet.x, this.feet.y + this.eye, this.feet.z); cam.rotation.set(this.pitch, this.yaw, 0); return; }
    // the camera behind and above, drawn in short of any wall between it and the figure
    const target = this.feet.clone().setY(this.feet.y + this.eye * 0.85), back = new THREE.Vector3(Math.sin(this.yaw) * Math.cos(this.pitch), -Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch));
    let far = 3400 * s; const block = this._cast(target, back.clone().normalize(), far, solids); if (block) far = Math.max(300 * s, block.distance - 120 * s);
    cam.position.copy(target).addScaledVector(back.normalize(), far); cam.lookAt(target);
  }
  // what is straight ahead, under the cross in the middle, within reach
  ahead(reach = 3000) {
    this.ray.setFromCamera(new THREE.Vector2(0, 0), this.cam); this.ray.far = reach * this.scale + (this.third ? this.cam.position.distanceTo(this.feet) : 0);
    const hit = this.ray.intersectObjects(this.solids(), false)[0]; return hit ? { body: hit.object.userData.body, point: hit.point, distance: hit.distance } : null;
  }
}

// The person seen from behind is the worker model (models.js), built once, the first time someone walks. What moves as
// one is one geometry, coloured by vertex: the body, and each leg and arm with what a turn of its hinge carries (a boot,
// a glove), measured from that joint. Five things to draw, not fifteen. null if it does not build: then it is blocks.
export const person = { model: "worker", made: undefined };
function worker() {
  if (person.made !== undefined) return person.made;
  person.made = null;
  try {
    const m = run(EXAMPLES.find(e => e.id === person.model).code, { fresh: true }), a = m.assembly, rest = solveAssembly(a).place;
    const merged = (comps, at = [0, 0, 0]) => {
      const out = { position: [], normal: [], color: [] };
      for (const c of comps) {
        const p = m.parts[m.partOf.get(c.part)]; if (!p.mesh) continue;
        const g = creasedGeometry(p.mesh).applyMatrix4(new THREE.Matrix4().makeTranslation(-at[0], -at[1], -at[2]).multiply(new THREE.Matrix4().fromArray(rest.get(c)))), col = new THREE.Color(p.color || "#b7c2cf");
        for (const k of ["position", "normal"]) for (const v of g.attributes[k].array) out[k].push(v);
        for (let i = 0; i < g.attributes.position.count; i++) out.color.push(col.r, col.g, col.b);
      }
      const g = new THREE.BufferGeometry(); for (const k in out) g.setAttribute(k, new THREE.Float32BufferAttribute(out[k], 3)); return g;
    };
    const limbs = ["right-hip", "left-hip", "right-shoulder", "left-shoulder"].map(code => {
      const j = a.mates.find(x => x.code === code), turned = solveAssembly(a, { [j.name]: { angle: 30 } }).place, at = mat.point(rest.get(j.a.comp), j.a.c.at);
      const comps = a.comps.filter(c => turned.get(c).some((v, i) => Math.abs(v - rest.get(c)[i]) > 1e-6));
      return { at, comps, geo: merged(comps, at) };
    });
    person.made = { scale: 1750 / (m.values.height || 1750), body: merged(a.comps.filter(c => !limbs.some(l => l.comps.includes(c)))), limbs, mat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }) };
  } catch (e) {}
  return person.made;
}

// the person, standing on its feet at the origin, facing +Z; s is its scale (1: 1.75 m tall). Its legs and arms
// (right, then left) turn about X at the hips and shoulders to swing.
function figure(s) {
  const w = worker(); if (!w) return blocks(s);
  const g = new THREE.Group(), body = new THREE.Mesh(w.body, w.mat); body.scale.setScalar(s * w.scale); g.add(body);
  const limbs = w.limbs.map(l => { const p = new THREE.Mesh(l.geo, w.mat); p.position.fromArray(l.at); body.add(p); return p; });
  g.traverse(o => { o.castShadow = true; });
  g.userData = { legs: limbs.slice(0, 2), arms: limbs.slice(2), worker: true }; return g;
}

// a person made of blocks, for when the worker won't build (1: 1.7 m tall)
function blocks(s) {
  const g = new THREE.Group(), box = (w, h, d, c, y = h / 2) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w * s, h * s, d * s), new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })); m.position.y = y * s; m.castShadow = true; return m; };
  const limb = (w, h, d, c, x, y) => { const pivot = new THREE.Group(); pivot.position.set(x * s, y * s, 0); pivot.add(box(w, h, d, c, -h / 2)); g.add(pivot); return pivot; };
  g.add(box(420, 600, 240, 0xd0d0d0, 1100), box(260, 260, 260, 0xf0f0f0, 1550));
  g.userData = { legs: [limb(170, 800, 200, 0x3a3a3a, -100, 800), limb(170, 800, 200, 0x3a3a3a, 100, 800)], arms: [limb(130, 560, 160, 0xd0d0d0, -285, 1370), limb(130, 560, 160, 0xd0d0d0, 285, 1370)] }; return g;
}
