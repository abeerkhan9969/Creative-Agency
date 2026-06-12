/* ============================================================
   NOVA Creative Studio — hero3d.js
   Three.js hero scene: particle sphere + wireframe icosahedron
   with mouse parallax. Skipped entirely for reduced motion or
   when WebGL / the CDN is unavailable (the CSS gradient remains).
   ============================================================ */
(() => {
  "use strict";

  const canvas = document.getElementById("hero-canvas");
  if (!canvas || typeof THREE === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    canvas.remove();
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch (err) {
    canvas.remove();
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 9;

  const group = new THREE.Group();
  scene.add(group);

  /* Particle shell — fewer points on small screens */
  const isSmall = window.innerWidth < 768;
  const COUNT = isSmall ? 800 : 1800;
  const positions = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    // Points on a sphere with slight radial jitter
    const r = 3.4 + (Math.random() - 0.5) * 1.4;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      color: 0x9b8cff,
      size: 0.028,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  group.add(points);

  /* Wireframe icosahedron core */
  const ico = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.9, 1),
    new THREE.MeshBasicMaterial({ color: 0x7c6cff, wireframe: true, transparent: true, opacity: 0.38 })
  );
  group.add(ico);

  const icoInner = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.05, 0),
    new THREE.MeshBasicMaterial({ color: 0xff5ea8, wireframe: true, transparent: true, opacity: 0.5 })
  );
  group.add(icoInner);

  /* A few floating accent shapes */
  const accents = [];
  const accentGeo = new THREE.TetrahedronGeometry(0.22);
  [
    { x: -4.6, y: 1.6, z: -1, c: 0x4ed8c3 },
    { x: 4.8, y: -1.4, z: -2, c: 0xff5ea8 },
    { x: -3.6, y: -2.2, z: 0.5, c: 0xb95eff },
    { x: 3.4, y: 2.4, z: -0.5, c: 0x7c6cff },
  ].forEach((cfg) => {
    const m = new THREE.Mesh(
      accentGeo,
      new THREE.MeshBasicMaterial({ color: cfg.c, wireframe: true, transparent: true, opacity: 0.7 })
    );
    m.position.set(cfg.x, cfg.y, cfg.z);
    m.userData.seed = Math.random() * Math.PI * 2;
    accents.push(m);
    group.add(m);
  });

  /* On wide screens shift the object toward the right, clear of the copy */
  const layout = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    group.position.x = w > 900 ? 2.6 : 0;
    group.position.y = w > 900 ? 0 : 1.2;
    const s = w > 900 ? 1 : 0.72;
    group.scale.set(s, s, s);
  };
  layout();
  window.addEventListener("resize", layout);

  /* Mouse parallax (lerped) */
  const target = { x: 0, y: 0 };
  window.addEventListener(
    "pointermove",
    (e) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 0.55;
      target.y = (e.clientY / window.innerHeight - 0.5) * 0.4;
    },
    { passive: true }
  );

  /* Render only while the tab is visible AND the hero is on screen */
  let tabVisible = true;
  let heroOnScreen = true;
  let rafQueued = false;

  const resume = () => {
    if (tabVisible && heroOnScreen && !rafQueued) {
      rafQueued = true;
      requestAnimationFrame(tick);
    }
  };
  document.addEventListener("visibilitychange", () => {
    tabVisible = !document.hidden;
    resume();
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      heroOnScreen = entries[0].isIntersecting;
      resume();
    }).observe(canvas);
  }

  const clock = new THREE.Clock();
  function tick() {
    rafQueued = false;
    if (!tabVisible || !heroOnScreen) return;
    const t = clock.getElapsedTime();

    points.rotation.y = t * 0.05;
    points.rotation.x = Math.sin(t * 0.12) * 0.12;
    ico.rotation.y = t * 0.16;
    ico.rotation.x = t * 0.07;
    icoInner.rotation.y = -t * 0.24;
    icoInner.rotation.z = t * 0.1;

    accents.forEach((m, i) => {
      m.position.y += Math.sin(t * 0.8 + m.userData.seed) * 0.0022;
      m.rotation.x = t * (0.3 + i * 0.08);
      m.rotation.y = t * 0.25;
    });

    group.rotation.y += (target.x - group.rotation.y) * 0.045;
    group.rotation.x += (target.y - group.rotation.x) * 0.045;

    renderer.render(scene, camera);
    rafQueued = true;
    requestAnimationFrame(tick);
  }
  resume();
})();
