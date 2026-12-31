/* Science Quest — the home island.
 * A small floating island in 3D with one landmark for each shelf: a garden
 * (Living Things), a rainy mountain (Earth & Weather), a rocket (Space & Stars), an ice cube and a flask
 * (Stuff & Changes) and a magnet with a light bulb (Pushes, Pulls & Energy).
 * Drag to spin it; each landmark has a real button that follows it around,
 * so it works with a keyboard and a screen reader too.
 *   Hero3D.mount(box, shelves, onPick) → stop()
 */
window.Hero3D = (function () {
  function mount(box, shelves, onPick) {
    const S = window.Sq3D, v = S.view(box, { alpha: true, fov: 34, label: "A floating science island you can spin" });
    const T = v.T, { scene, camera } = v, r = S.rng(5);
    camera.position.set(0, 4.3, 11.5); camera.lookAt(0, 0.6, 0);

    // light: warm sun from the upper left, cool sky fill
    scene.add(new T.HemisphereLight(0xdff3ff, 0x5a7a3a, 1.15));
    const sunLight = new T.DirectionalLight(0xfff1d6, 2.2); sunLight.position.set(-6, 9, 6); scene.add(sunLight);

    const std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8, flatShading: true }, o || {}));
    const add = (parent, geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); parent.add(m); return m; };
    // jiggle a geometry's vertices so it looks hand-made
    function rough(geo, amt) {
      const p = geo.attributes.position;
      const key = (i) => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`, off = {};
      for (let i = 0; i < p.count; i++) { const k = key(i); if (!off[k]) off[k] = [(r() - 0.5) * amt, (r() - 0.5) * amt, (r() - 0.5) * amt]; }
      for (let i = 0; i < p.count; i++) { const o = off[key(i)]; p.setXYZ(i, p.getX(i) + o[0], p.getY(i) + o[1], p.getZ(i) + o[2]); }
      geo.computeVertexNormals(); return geo;
    }

    const island = new T.Group(); scene.add(island);
    // rocky underside and grassy top
    const rock = add(island, rough(new T.ConeGeometry(3.1, 2.6, 10, 3), 0.28), std(0x9a6b45));
    rock.rotation.x = Math.PI; rock.position.y = -1.45;
    add(island, rough(new T.CylinderGeometry(3.25, 3.1, 0.55, 10, 1), 0.12), std(0x7a5232), 0, -0.05, 0);
    add(island, rough(new T.CylinderGeometry(3.3, 3.25, 0.28, 10, 1), 0.06), std(0x6cc24a), 0, 0.3, 0);
    // a little pond
    add(island, new T.CylinderGeometry(0.55, 0.55, 0.06, 18), std(0x3aa0ec, { roughness: 0.25, flatShading: false }), 0.2, 0.45, 0.4);

    const marks = [];
    function landmark(id, ang, build) {
      const g = new T.Group(); const rad = 1.85;
      g.position.set(Math.cos(ang) * rad, 0.44, Math.sin(ang) * rad);
      build(g); island.add(g);
      const anchor = new T.Object3D(); anchor.position.set(0, 2.05, 0); g.add(anchor);
      marks.push({ id, g, anchor, ang, hover: 0 });
    }
    // Living Things: two trees and a flower
    landmark("living", Math.PI * 0.65, (g) => {
      const tree = (x, z, s) => {
        add(g, new T.CylinderGeometry(0.09 * s, 0.12 * s, 0.6 * s, 6), std(0x8a5a2b), x, 0.3 * s, z);
        add(g, rough(new T.IcosahedronGeometry(0.5 * s, 0), 0.08), std(0x2f9a46), x, 0.85 * s, z);
        add(g, rough(new T.IcosahedronGeometry(0.36 * s, 0), 0.06), std(0x3fb456), x + 0.12 * s, 1.15 * s, z - 0.05);
      };
      tree(-0.3, 0, 1.15); tree(0.45, 0.35, 0.8);
      add(g, new T.CylinderGeometry(0.025, 0.025, 0.4, 5), std(0x2d6a2a), 0.35, 0.2, -0.45);
      add(g, new T.IcosahedronGeometry(0.12, 0), std(0xff6fae), 0.35, 0.44, -0.45);
    });
    // Earth & Weather: a snowy mountain with a rain cloud
    landmark("earth", Math.PI * 1.05, (g) => {
      add(g, rough(new T.ConeGeometry(0.95, 1.7, 7, 2), 0.1), std(0x8c8a84), 0, 0.85, 0);
      add(g, new T.ConeGeometry(0.42, 0.62, 7), std(0xffffff), 0, 1.41, 0);
      add(g, rough(new T.ConeGeometry(0.6, 1.0, 6, 1), 0.08), std(0x7b7a74), 0.7, 0.5, 0.3);
      const cloud = new T.Group(); cloud.position.set(-0.2, 2.15, 0.2); g.add(cloud);
      [[0, 0, 0.34], [0.32, -0.04, 0.26], [-0.32, -0.05, 0.25], [0.1, 0.16, 0.24]].forEach(([x, y, s]) => add(cloud, new T.IcosahedronGeometry(s, 1), std(0xf5f8ff), x, y, 0));
      const drops = [];
      for (let i = 0; i < 6; i++) { const d = add(g, new T.CylinderGeometry(0.018, 0.018, 0.16, 4), std(0x5ab8ff, { emissive: 0x1d6fc0 }), -0.45 + i * 0.12, 1.7 - (i % 3) * 0.3, 0.2); drops.push(d); }
      g.userData.tick = (t) => { cloud.position.x = -0.2 + Math.sin(t * 0.7) * 0.08; drops.forEach((d, i) => { d.position.y = 1.85 - ((t * 1.3 + i * 0.37) % 1) * 1.1; }); };
    });
    // Stuff & Changes: an ice cube and a bubbling flask
    landmark("matter", Math.PI * 0.25, (g) => {
      const ice = add(g, new T.BoxGeometry(0.62, 0.62, 0.62), new T.MeshStandardMaterial({ color: 0xbfeaf5, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.78 }), -0.35, 0.33, 0.1);
      ice.rotation.y = 0.5;
      add(g, new T.CylinderGeometry(0.1, 0.12, 0.45, 12), std(0xe8f4f8, { transparent: true, opacity: 0.6, flatShading: false, roughness: 0.1 }), 0.45, 0.95, -0.1);
      const bulb = add(g, new T.SphereGeometry(0.42, 20, 14), std(0xe8f4f8, { transparent: true, opacity: 0.5, flatShading: false, roughness: 0.1 }), 0.45, 0.45, -0.1);
      add(g, new T.SphereGeometry(0.34, 20, 14, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), std(0x8a4fd8, { flatShading: false, emissive: 0x3a1680, emissiveIntensity: 0.4 }), 0.45, 0.45, -0.1);
      const bubbles = [];
      for (let i = 0; i < 4; i++) bubbles.push(add(g, new T.SphereGeometry(0.05, 8, 6), std(0xd9c4ff, { flatShading: false }), 0.45, 0.8, -0.1));
      g.userData.tick = (t) => bubbles.forEach((b, i) => { const k = (t * 0.6 + i * 0.25) % 1; b.position.y = 0.75 + k * 0.9; b.position.x = 0.45 + Math.sin(t * 3 + i) * 0.05; b.scale.setScalar(1 - k * 0.6); });
      void bulb;
    });
    // Space & Stars: a rocket on its launch pad and a little telescope
    landmark("space", Math.PI * 1.45, (g) => {
      add(g, new T.CylinderGeometry(0.62, 0.7, 0.14, 12), std(0x8a8f9c, { metalness: 0.3 }), 0, 0.07, 0);
      const rk = new T.Group(); rk.position.set(0, 0.14, 0); g.add(rk);
      add(rk, new T.CylinderGeometry(0.2, 0.24, 1.05, 16), std(0xf4f1ea, { flatShading: false, roughness: 0.4 }), 0, 0.72, 0);
      add(rk, new T.ConeGeometry(0.2, 0.42, 16), std(0xe2392d, { flatShading: false, roughness: 0.4 }), 0, 1.45, 0);
      add(rk, new T.CylinderGeometry(0.09, 0.09, 0.03, 16), std(0x2a7de1, { flatShading: false, emissive: 0x16408a, emissiveIntensity: 0.5 }), 0, 0.95, 0.2).rotation.x = Math.PI / 2;
      for (let i = 0; i < 3; i++) { const f = add(rk, new T.BoxGeometry(0.04, 0.34, 0.26), std(0xe2392d), Math.cos(i * 2.094) * 0.24, 0.32, Math.sin(i * 2.094) * 0.24); f.rotation.y = -i * 2.094; }
      const flame = add(rk, new T.ConeGeometry(0.13, 0.36, 12), new T.MeshBasicMaterial({ color: 0xffb02e }), 0, 0.02, 0); flame.rotation.x = Math.PI;
      const tel = new T.Group(); tel.position.set(0.55, 0.14, 0.35); g.add(tel);
      [-0.1, 0.1].forEach((x) => { const l = add(tel, new T.CylinderGeometry(0.015, 0.015, 0.34, 5), std(0x3b3f4a), x, 0.16, 0); l.rotation.z = x * 2; });
      const tube = add(tel, new T.CylinderGeometry(0.06, 0.08, 0.42, 12), std(0x2b3a8f, { flatShading: false }), 0, 0.42, 0); tube.rotation.z = -0.7;
      g.userData.tick = (t) => { const k = 0.75 + Math.sin(t * 18) * 0.15 + Math.sin(t * 7) * 0.1; flame.scale.set(1, k, 1); rk.position.y = 0.14 + Math.abs(Math.sin(t * 1.3)) * 0.02; };
    });
    // Pushes, Pulls & Energy: a horseshoe magnet and a light bulb
    landmark("forces", Math.PI * 1.85, (g) => {
      const mag = new T.Group(); mag.position.set(-0.3, 0.62, 0); mag.rotation.set(0, 0.6, Math.PI); g.add(mag);
      add(mag, new T.TorusGeometry(0.4, 0.14, 10, 20, Math.PI), std(0xe2392d, { flatShading: false, roughness: 0.4 }));
      add(mag, new T.CylinderGeometry(0.14, 0.14, 0.34, 12), std(0xd8dde6, { metalness: 0.6, roughness: 0.3, flatShading: false }), 0.4, -0.17, 0);
      add(mag, new T.CylinderGeometry(0.14, 0.14, 0.34, 12), std(0xd8dde6, { metalness: 0.6, roughness: 0.3, flatShading: false }), -0.4, -0.17, 0);
      add(g, new T.CylinderGeometry(0.13, 0.15, 0.28, 10), std(0x8a8f9c, { metalness: 0.5, flatShading: false }), 0.5, 0.14, 0.1);
      const glass = add(g, new T.SphereGeometry(0.3, 20, 14), new T.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffc928, emissiveIntensity: 1.2, roughness: 0.3 }), 0.5, 0.52, 0.1);
      const halo = S.glow(0xffd34d, 1.6); halo.position.copy(glass.position); g.add(halo);
      g.userData.tick = (t) => { const k = 0.85 + Math.sin(t * 2.2) * 0.15; glass.material.emissiveIntensity = 1.2 * k; halo.material.opacity = 0.7 * k; };
    });
    // orbiting moon and drifting clouds around the island
    const moon = new T.Mesh(new T.SphereGeometry(0.26, 24, 16), std(0xe6e3da, { flatShading: false }));
    scene.add(moon);
    const sky = [];
    for (let i = 0; i < 3; i++) {
      const c = new T.Group();
      for (let k = 0; k < 3; k++) add(c, new T.IcosahedronGeometry(0.35 - k * 0.07, 1), std(0xffffff, { roughness: 1 }), k * 0.4 - 0.4, (k % 2) * 0.12, 0);
      c.position.set(-6 + i * 5.5, 3.4 + (i % 2) * 0.8, -7 - i * 1.5); scene.add(c); sky.push(c);
    }

    // ------------------------------------------------------------ labels
    const names = Object.fromEntries(shelves.map((s) => [s.id, s]));
    const tags = document.createElement("div"); tags.className = "island-tags"; box.append(tags);
    for (const m of marks) {
      const s = names[m.id]; if (!s) continue;
      const b = document.createElement("button");
      b.type = "button"; b.className = "itag"; b.style.setProperty("--tint", s.tint); b.style.setProperty("--ink", s.ink);
      b.textContent = s.name;
      b.addEventListener("click", () => onPick(s.id));
      b.addEventListener("pointerenter", () => { m.hot = true; }); b.addEventListener("pointerleave", () => { m.hot = false; });
      b.addEventListener("focus", () => { m.hot = true; spinTo(m); }); b.addEventListener("blur", () => { m.hot = false; });
      tags.append(b); m.tag = b;
    }

    // ------------------------------------------------------------ interaction
    let shift = 0, yaw = -0.35, vel = v.reduced ? 0 : 0.12, idle = 99, target = null;
    function spinTo(m) { // turn the island so a landmark faces the viewer
      const want = m.ang - Math.PI / 2; // landmark at +z (facing us) after rotation
      let d = ((want - yaw) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
      target = yaw + d;
    }
    const ray = new T.Raycaster(), ptr = new T.Vector2();
    function pick(e) {
      const rc = v.canvas.getBoundingClientRect();
      ptr.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      const hit = ray.intersectObjects(marks.map((m) => m.g), true)[0];
      if (!hit) return null;
      return marks.find((m) => { let o = hit.object; while (o) { if (o === m.g) return true; o = o.parent; } return false; });
    }
    const off = S.dragTurn(v.canvas, (dx) => { yaw += dx * 0.012; vel = Math.max(-4, Math.min(4, dx * 0.5)); idle = 0; target = null; }, {
      k: 1,
      onEnd(moved, e) { if (moved < 6) { const m = pick(e); if (m) { spinTo(m); onPick(m.id); } } },
    });
    v.canvas.addEventListener("pointermove", (e) => { if (e.buttons) return; const m = pick(e); marks.forEach((x) => (x.hov = x === m)); v.canvas.style.cursor = m ? "pointer" : ""; });
    v.canvas.addEventListener("pointerleave", () => marks.forEach((x) => (x.hov = false)));

    const tmp = new T.Vector3(), wp = new T.Vector3(), camDir = new T.Vector3();
    v.frame = (dt, t) => {
      idle += dt;
      if (target != null) { yaw += (target - yaw) * Math.min(1, dt * 5); if (Math.abs(target - yaw) < 0.002) target = null; }
      else if (!v.reduced) { vel += ((idle > 2 ? 0.12 : 0) - vel) * Math.min(1, dt * 1.5); yaw += vel * dt; }
      island.rotation.y = yaw;
      island.position.y = v.reduced ? 0 : Math.sin(t * 0.8) * 0.08;
      island.position.x = shift;
      moon.position.set(island.position.x + Math.cos(t * 0.25) * 5.2, 3.2 + Math.sin(t * 0.25) * 0.5, -1.5 + Math.sin(t * 0.25) * 3.2);
      sky.forEach((c, i) => { c.position.x = ((c.position.x + dt * (0.15 + i * 0.05) + 9) % 18) - 9; });
      for (const m of marks) {
        const on = m.hot || m.hov ? 1 : 0;
        m.hover += (on - m.hover) * Math.min(1, dt * 10);
        m.g.scale.setScalar(1 + m.hover * 0.12);
        if (m.g.userData.tick && !v.reduced) m.g.userData.tick(t);
      }
    };
    v.after = () => {
      const W = v.w(), H = v.h();
      camera.getWorldDirection(camDir);
      for (const m of marks) {
        if (!m.tag) continue;
        m.anchor.getWorldPosition(wp);
        m.g.getWorldPosition(tmp); tmp.x -= island.position.x;
        const facing = tmp.setY(0).normalize().dot(camDir.clone().setY(0).normalize()) < 0.45; // not behind the island
        const p = wp.clone().project(camera);
        const x = (p.x * 0.5 + 0.5) * W, y = (-p.y * 0.5 + 0.5) * H;
        m.tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
        m.tag.classList.toggle("away", !facing && document.activeElement !== m.tag);
      }
    };
    v.afterResize = (W) => { // pull back on narrow screens so the whole island fits
      const narrow = W < 520;
      shift = W >= 1000 ? 2.4 : W > 700 ? 2 : 0; // leave room for the title on wide screens
      camera.position.set(0, narrow ? 5.2 : 4.6, narrow ? 15.5 : 13);
      camera.lookAt(0, narrow ? 0.4 : 0.1, 0);
    };
    v.start();
    return () => { off(); v.stop(); tags.remove(); };
  }
  return { mount };
})();
