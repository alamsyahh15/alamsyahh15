/**
 * Interactive 3D Architectural Tech Core
 * Represents Fullstack Architecture, Cross-Platform Flutter, and AI Systems.
 * Uses Three.js via CDN with automatic CSS 3D fallback if WebGL is unavailable.
 */

const canvas = document.getElementById('heroCanvas3D');
const stage = document.getElementById('stage3d');
const fallbackEl = document.getElementById('fallback3d');
const toggleSpinBtn = document.getElementById('toggle3dSpin');

function showFallback() {
  if (canvas) canvas.style.display = 'none';
  if (fallbackEl) fallbackEl.hidden = false;
  if (toggleSpinBtn) toggleSpinBtn.style.display = 'none';
}

async function init3DScene() {
  if (!canvas || !stage) return;

  let THREE;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
  } catch (err) {
    console.warn('Three.js failed to load; falling back to CSS 3D model.', err);
    showFallback();
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    console.warn('WebGL unavailable; falling back to CSS 3D model.', err);
    showFallback();
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0.15, 6.4);

  // Root group that user can rotate
  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  // 1. Lighting Rig
  const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.85);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
  keyLight.position.set(4, 5, 6);
  scene.add(keyLight);

  const indigoLight = new THREE.PointLight(0x6366f1, 6, 16);
  indigoLight.position.set(-3.4, 2.2, 2.8);
  scene.add(indigoLight);

  const cyanLight = new THREE.PointLight(0x22d3ee, 5.5, 16);
  cyanLight.position.set(3.4, -2.0, 2.6);
  scene.add(cyanLight);

  const emeraldRim = new THREE.PointLight(0x10b981, 3.2, 14);
  emeraldRim.position.set(0, -3.5, -2.5);
  scene.add(emeraldRim);

  // 2. Central Sculpted Crystal Core
  const coreGeo = new THREE.IcosahedronGeometry(1.02, 0);
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b49df,
    emissive: 0x1e1b4b,
    emissiveIntensity: 0.55,
    metalness: 0.35,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
    flatShading: true,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  rootGroup.add(coreMesh);

  // Inner glowing energy octahedron
  const innerGeo = new THREE.OctahedronGeometry(0.58, 0);
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.9,
    roughness: 0.2,
    metalness: 0.2,
    wireframe: true,
  });
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  rootGroup.add(innerMesh);

  // Outer geodesic wireframe shell
  const cageGeo = new THREE.IcosahedronGeometry(1.34, 1);
  const cageMat = new THREE.MeshBasicMaterial({
    color: 0x818cf8,
    wireframe: true,
    transparent: true,
    opacity: 0.28,
  });
  const cageMesh = new THREE.Mesh(cageGeo, cageMat);
  rootGroup.add(cageMesh);

  // 3. Three Gyroscopic Architectural Rings
  const rings = [];
  const ringConfigs = [
    { radius: 1.78, tube: 0.022, color: 0x818cf8, tiltX: 1.12, tiltY: 0.3, speed: 0.42 },
    { radius: 2.12, tube: 0.018, color: 0x22d3ee, tiltX: -0.95, tiltY: 0.65, speed: -0.32 },
    { radius: 2.42, tube: 0.014, color: 0x34d399, tiltX: 0.42, tiltY: -1.15, speed: 0.24 },
  ];

  const satellites = [];

  ringConfigs.forEach((cfg, idx) => {
    const ringPivot = new THREE.Group();
    ringPivot.rotation.set(cfg.tiltX, cfg.tiltY, idx * 0.5);

    const torusGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 96);
    const torusMat = new THREE.MeshStandardMaterial({
      color: cfg.color,
      emissive: cfg.color,
      emissiveIntensity: 0.35,
      metalness: 0.65,
      roughness: 0.25,
      transparent: true,
      opacity: 0.78,
    });
    const torus = new THREE.Mesh(torusGeo, torusMat);
    ringPivot.add(torus);

    // Satellite node riding on the ring
    const satGeo = idx === 1 ? new THREE.OctahedronGeometry(0.11, 0) : new THREE.SphereGeometry(0.09, 18, 18);
    const satMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: cfg.color,
      emissiveIntensity: 1.1,
      roughness: 0.15,
      metalness: 0.3,
    });
    const satMesh = new THREE.Mesh(satGeo, satMat);
    ringPivot.add(satMesh);

    rootGroup.add(ringPivot);
    rings.push({ pivot: ringPivot, speed: cfg.speed, mat: torusMat });
    satellites.push({
      mesh: satMesh,
      radius: cfg.radius,
      angle: idx * 2.1,
      speed: cfg.speed * 1.45,
    });
  });

  // 4. Floating Data Particle Halo
  const particleCount = 130;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const c1 = new THREE.Color(0x818cf8);
  const c2 = new THREE.Color(0x22d3ee);
  const c3 = new THREE.Color(0x34d399);
  const palette = [c1, c2, c3];

  for (let i = 0; i < particleCount; i++) {
    const r = 2.0 + Math.random() * 1.55;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    const chosen = palette[i % palette.length];
    colors[i * 3] = chosen.r;
    colors[i * 3 + 1] = chosen.g;
    colors[i * 3 + 2] = chosen.b;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const particleMat = new THREE.PointsMaterial({
    size: 0.045,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  rootGroup.add(particles);

  // Adapt lighting & material contrast to light/dark theme
  function applyTheme(theme) {
    const isLight = theme === 'light';
    ambientLight.intensity = isLight ? 1.15 : 0.85;
    coreMat.color.setHex(isLight ? 0x4f46e5 : 0x3b49df);
    coreMat.emissive.setHex(isLight ? 0x312e81 : 0x1e1b4b);
    coreMat.emissiveIntensity = isLight ? 0.38 : 0.55;
    cageMat.opacity = isLight ? 0.36 : 0.28;
    particleMat.opacity = isLight ? 0.65 : 0.75;
  }

  applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');
  window.addEventListener('alamsyah:themechange', (e) => {
    applyTheme(e.detail?.theme || 'dark');
  });

  // Resize Handling
  function resize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    // Slightly pull camera back on very narrow mobile containers so rings never clip
    camera.position.z = width < 380 ? 7.2 : 6.4;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  resize();
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
  } else {
    window.addEventListener('resize', resize);
  }

  // Interactive Pointer Drag + Hover Parallax
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let autoRotate = !prefersReducedMotion;
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let targetRotX = 0.22;
  let targetRotY = -0.35;
  let hoverX = 0;
  let hoverY = 0;

  if (toggleSpinBtn) {
    toggleSpinBtn.setAttribute('aria-pressed', String(autoRotate));
    toggleSpinBtn.textContent = autoRotate ? 'Auto-rotate' : 'Paused';
    toggleSpinBtn.addEventListener('click', () => {
      autoRotate = !autoRotate;
      toggleSpinBtn.setAttribute('aria-pressed', String(autoRotate));
      toggleSpinBtn.textContent = autoRotate ? 'Auto-rotate' : 'Paused';
    });
  }

  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
    stage.setPointerCapture?.(e.pointerId);
  });

  stage.addEventListener('pointermove', (e) => {
    const rect = stage.getBoundingClientRect();
    hoverX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.45;
    hoverY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35;

    if (!isDragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;

    targetRotY += dx * 0.0085;
    targetRotX += dy * 0.0085;
    targetRotX = Math.max(-1.25, Math.min(1.25, targetRotX));
  });

  const endDrag = () => {
    isDragging = false;
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('pointerleave', () => {
    isDragging = false;
    hoverX = 0;
    hoverY = 0;
  });

  // Pause rendering when out of viewport or tab hidden
  let isVisible = true;
  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(stage);
  }

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible || document.hidden) {
      clock.getDelta();
      return;
    }

    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    if (autoRotate && !isDragging) {
      targetRotY += delta * 0.28;
    }

    // Smooth inertia interpolation
    rootGroup.rotation.y += (targetRotY + hoverX - rootGroup.rotation.y) * 0.07;
    rootGroup.rotation.x += (targetRotX + hoverY - rootGroup.rotation.x) * 0.07;

    // Gentle levitation
    if (!prefersReducedMotion) {
      rootGroup.position.y = Math.sin(elapsed * 1.45) * 0.11;
      coreMesh.rotation.y += delta * 0.35;
      coreMesh.rotation.x -= delta * 0.18;
      innerMesh.rotation.y -= delta * 0.65;
      innerMesh.rotation.z += delta * 0.45;
      cageMesh.rotation.y -= delta * 0.14;
      particles.rotation.y += delta * 0.06;

      rings.forEach((ring) => {
        ring.pivot.rotation.z += delta * ring.speed * 0.35;
      });

      satellites.forEach((sat) => {
        sat.angle += delta * sat.speed;
        sat.mesh.position.set(
          Math.cos(sat.angle) * sat.radius,
          Math.sin(sat.angle) * sat.radius,
          0
        );
      });
    }

    renderer.render(scene, camera);
  }

  animate();
}

init3DScene();
