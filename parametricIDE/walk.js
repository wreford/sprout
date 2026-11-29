// Walk: go inside the model as a person. A camera at eye height, gravity, jumping, and walls that stop you; floors,
// stairs and roofs you can stand on are whatever the model is made of. The person is sized to the model: a person in a
// house is 1.7 m tall, and in a gearbox is small enough to stand between the teeth.
// Keys: W A S D or the arrows to walk, Shift to run, Space to jump, the mouse (or a drag) to look. On a touch screen a
// stick on the left walks and a drag on the right looks. The view's own loop calls step(); nothing here owns the page.
import * as THREE from "three";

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
    this.vy = 0; this.onGround = true; this.keys = new Set(); this.stick = { x: 0, y: 0 }; this.last = 0; this.wantJump = false;
    this.ray = new THREE.Raycaster();
  }
  solids() { return this.view.bodies.filter(b => b.shell && b.shell.visible !== false).map(b => b.shell); }
  look(dx, dy) { this.yaw -= dx * 0.0032; this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch - dy * 0.0032)); }
  // the nearest thing along a ray, or Infinity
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
    if (this.wantJump && this.onGround) { this.vy = this.jump; this.onGround = false; } this.wantJump = false;
    this.vy -= this.gravity * dt; let y = this.feet.y + this.vy * dt;
    const head = this.feet.clone().setY(this.feet.y + this.stepUp), under = this._cast(head, down, this.stepUp + Math.max(0, -this.vy * dt) + 2 * s, solids);
    const ground = Math.max(this.floor, under ? under.point.y : -Infinity);
    if (y <= ground) { y = ground; this.vy = 0; this.onGround = true; } else this.onGround = y - ground < 2 * s && this.vy <= 0;
    // a ceiling stops a jump
    if (this.vy > 0) { const top = this._cast(this.feet.clone().setY(this.feet.y + this.eye * 0.9), new THREE.Vector3(0, 1, 0), this.eye * 0.2 + this.vy * dt, solids); if (top) this.vy = 0; }
    this.feet.y = y;
    const cam = this.cam; cam.aspect = this.view.w / this.view.h; cam.updateProjectionMatrix();
    cam.position.set(this.feet.x, this.feet.y + this.eye, this.feet.z); cam.rotation.set(this.pitch, this.yaw, 0);
    this.moving = !!len;
  }
  // what is straight ahead, under the cross in the middle, within reach
  ahead(reach = 3000) {
    this.ray.setFromCamera(new THREE.Vector2(0, 0), this.cam); this.ray.far = reach * this.scale;
    const hit = this.ray.intersectObjects(this.solids(), false)[0]; return hit ? { body: hit.object.userData.body, point: hit.point, distance: hit.distance } : null;
  }
}
