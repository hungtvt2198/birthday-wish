import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { config } from "./config.js";
import { getBurnDuration, getBurnFrame, normalizeBurnOrigin } from "./burn.js";
import { createFire, burnEdgeGLSL } from "./fire.js";
import { getCalendarLayout, getCalendarDayAtUv } from './calendar.js';
import { decorateCake } from './cake-decor.js';
import { layoutCakeText } from './cake-text.js';

function canvasTexture(draw) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fffcf3";
  ctx.fillRect(0, 0, 1024, 1024);
  draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function heart(ctx, x, y, size, color = "#b54c5b") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0.35);
  ctx.bezierCurveTo(-1.6, -0.6, -0.6, -1.5, 0, -0.65);
  ctx.bezierCurveTo(0.6, -1.5, 1.6, -0.6, 0, 0.35);
  ctx.fill();
  ctx.restore();
}

function calendarTexture() {
  return canvasTexture((ctx) => {
    const layout = getCalendarLayout(config.birthday);
    ctx.fillStyle = '#efedf4';
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.fillStyle = "#a76f96";
    ctx.textAlign = "center";
    ctx.font = "italic 82px Georgia";
    ctx.fillText(layout.monthName, 512, 215);
    ctx.font = "30px Georgia";
    ctx.fillText(String(layout.year), 512, 263);
    const days = ["M", "T", "W", "T", "F", "S", "S"];
    ctx.font = "30px Georgia";
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#4e536b';
    days.forEach((text, i) => ctx.fillText(text, 212 + i * 100, 324));
    ctx.font = "46px Georgia";
    for (const { day, x, y } of layout.cells) {
      if (day === layout.birthday) {
        ctx.save();
        ctx.strokeStyle = "#ad4655";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(x, y, 38, 32, -0.16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillText(String(day), x, y);
    }
    ctx.fillStyle = '#a76f96';
    ctx.font = "italic 55px Georgia";
    ctx.fillText("Happy Birthday", 512, 845);
    heart(ctx, 800, 845, 13);
  });
}

function secretTexture() {
  return canvasTexture((ctx) => {
    const positions = [
      [290, 285, 14],
      [512, 230, 12],
      [735, 285, 18],
      [120, 512, 11],
      [904, 512, 11],
      [290, 765, 14],
      [512, 820, 10],
      [735, 765, 13],
    ];
    positions.forEach((p) => heart(ctx, ...p));
    ctx.fillStyle = "#493331";
    ctx.textAlign = "center";
    const { lines, fontSize, lineHeight } = layoutCakeText(config.cakeMessage, (text, size) => {
      ctx.font = `italic ${size}px Georgia`;
      const metrics = ctx.measureText(text);
      return Math.max(metrics.width, 2 * metrics.actualBoundingBoxLeft, 2 * metrics.actualBoundingBoxRight);
    });
    ctx.font = `italic ${fontSize}px Georgia`;
    ctx.textBaseline = 'middle';
    lines.forEach((line, i) =>
      ctx.fillText(line, 512, 535 + (i - (lines.length - 1) / 2) * lineHeight),
    );
  });
}

// A star-shaped piping tip follows a tapering spiral: the same geometry is reused.
export function creamGeometry() {
  const positions = [],
    indices = [];
  const segments = 32,
    sides = 24;
  const curve = new THREE.CatmullRomCurve3(
    Array.from({ length: 40 }, (_, i) => {
      const t = i / 39,
        angle = t * Math.PI * 2.5;
      const radius = 0.07 * Math.pow(1 - t, 0.65);
      return new THREE.Vector3(
        Math.cos(angle) * radius,
        t * 0.25 + 0.018 * Math.sin(t * Math.PI),
        Math.sin(angle) * radius,
      );
    }),
  );
  const frames = curve.computeFrenetFrames(segments, false);
  for (let i = 0; i <= segments; i++) {
    const t = i / segments,
      center = curve.getPointAt(t);
    for (let j = 0; j <= sides; j++) {
      const angle = (j / sides) * Math.PI * 2;
      const r = (0.115 * Math.pow(1 - t, 0.5) + 0.004) * (1 + 0.13 * Math.cos(angle * 6));
      const v = center
        .clone()
        .addScaledVector(frames.normals[i], Math.cos(angle) * r)
        .addScaledVector(frames.binormals[i], Math.sin(angle) * r);
      positions.push(v.x, v.y, v.z);
      if (i < segments && j < sides) {
        const a = i * (sides + 1) + j,
          b = a + sides + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  const base = positions.length / 3;
  const start = curve.getPointAt(0), end = curve.getPointAt(1);
  positions.push(start.x, start.y, start.z, end.x, end.y, end.z);
  for (let j = 0; j < sides; j++) {
    indices.push(base, j + 1, j);
    const last = segments * (sides + 1) + j;
    indices.push(base + 1, last, last + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function setPipingTransform(dummy, i) {
  const top = i < 58, upper = i < 29;
  const angle = (top ? (i % 29) / 29 : (i - 58) / 34) * Math.PI * 2;
  const radius = upper ? 1.46 : top ? 1.64 : 1.62;
  dummy.position.set(
    Math.sin(angle) * radius,
    upper ? 1.31 : top ? 1.17 : .13,
    Math.cos(angle) * radius,
  );
  // Rotate the complete local shape around Y, then tip it radially outward.
  dummy.rotation.set(0, angle, 0);
  dummy.rotateX(top ? .35 : .5);
  dummy.scale.set(top ? 1.05 : .9, upper ? .83 : top ? .65 : .62, top ? 1.18 : 1.02);
  dummy.updateMatrix();
}

export function createCake(
  canvas,
  { reducedMotion, onIgnite, onBurnComplete, onInteraction, onUnavailable, onDateHover },
) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  // The three scene lights illuminate the cake without generating an environment map at startup.
  const frostingCanvas = document.createElement('canvas');
  frostingCanvas.width = frostingCanvas.height = 256;
  const frostingContext = frostingCanvas.getContext('2d');
  const frostingPixels = frostingContext.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const value = 128 + 5 * Math.sin(y * 0.7 + Math.sin(x * 0.05)) + 2 * Math.sin(x * 17.2 + y * 11.9);
    const i = (y * 256 + x) * 4;
    frostingPixels.data.set([value, value, value, 255], i);
  }
  frostingContext.putImageData(frostingPixels, 0, 0);
  const frostingBump = new THREE.CanvasTexture(frostingCanvas);
  frostingBump.wrapS = frostingBump.wrapT = THREE.RepeatWrapping;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camera.position.set(0, 5.5, 7.8);
  camera.lookAt(0, 0.6, 0);
  scene.add(new THREE.HemisphereLight(0xfffbf4, 0xd8cbd0, 1.55));
  const key = new THREE.DirectionalLight(0xfff8ec, 2.0);
  key.position.set(-3.5, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    left: -4,
    right: 4,
    top: 4,
    bottom: -4,
    near: 0.1,
    far: 20,
  });
  key.shadow.normalBias = 0.025;
  key.shadow.bias = -0.0002;
  key.shadow.radius = 4;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffe5df, 1.3);
  fill.position.set(4, 3, -3);
  scene.add(fill);
  const firelight = new THREE.PointLight(0xff8a32, 0, 6, 2);
  firelight.position.set(-0.5, 2, 0);
  scene.add(firelight);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.ShadowMaterial({ color: 0x714b43, opacity: 0.13 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.16;
  shadow.receiveShadow = true;
  scene.add(shadow);

  const cake = new THREE.Group();
  cake.rotation.y = -0.1;
  scene.add(cake);
  cake.add(firelight);
  const cream = new THREE.MeshPhysicalMaterial({
    color: 0xfffaf0,
    roughness: 0.54,
    metalness: 0,
    sheen: 0.2,
    sheenColor: new THREE.Color(0xfff3db),
    sheenRoughness: 0.7,
    clearcoat: 0.04,
    bumpMap: frostingBump,
    bumpScale: 0.012,
  });
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x78c4e3,
    roughness: 0.63,
    bumpMap: frostingBump,
    bumpScale: 0.018,
  });
  function add(geometry, material, y) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = y;
    mesh.castShadow = mesh.receiveShadow = true;
    cake.add(mesh);
    return mesh;
  }
  const board = add(
    new RoundedBoxGeometry(3.9, 0.07, 3.9, 3, 0.08),
    new THREE.MeshStandardMaterial({
      color: 0xe5e2ed,
      roughness: 0.5,
      metalness: 0.15,
    }),
    -0.055,
  );
  board.rotation.y = 0.14;
  const crownLift = .22;
  const profile = [[0,0.01],[1.42,0.01],[1.53,0.03],[1.59,0.08],[1.615,0.16],[1.612,0.3],[1.6,0.76],[1.595,0.96],[1.565,1.045],[1.5,1.085],[0,1.085]].map(([x,y]) => new THREE.Vector2(x,y * 1.2));
  add(new THREE.LatheGeometry(profile, 128), bodyMaterial, 0);
  add(new THREE.TorusGeometry(1.49, 0.095, 12, 100), cream, 1.075 + crownLift).rotation.x =
    Math.PI / 2;

  const pipingGeometry = creamGeometry();
  const piping = new THREE.InstancedMesh(pipingGeometry, cream, 92);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 92; i++) {
    setPipingTransform(dummy, i);
    piping.setMatrixAt(i, dummy.matrix);
  }
  piping.castShadow = piping.receiveShadow = true;
  cake.add(piping);

  decorateCake(cake, { cream });

  const secret = add(
    new THREE.CircleGeometry(1.425, 96),
    new THREE.MeshStandardMaterial({ map: secretTexture(), roughness: 0.72, bumpMap: frostingBump, bumpScale: 0.006 }),
    1.105 + crownLift,
  );
  secret.rotation.x = -Math.PI / 2;
  const burn = { value: -0.2 };
  const heat = { value: 0 };
  const calendar = getCalendarLayout(config.birthday);
  const birthdayOrigin = calendar.cells.find(cell => cell.day === calendar.birthday).uv;
  let burnOrigin = normalizeBurnOrigin(birthdayOrigin);
  const origin = { value: new THREE.Vector2(burnOrigin.x, burnOrigin.y) };
  const topMaterial = new THREE.MeshStandardMaterial({
    map: calendarTexture(),
    roughness: 0.8,
    bumpMap: frostingBump,
    bumpScale: 0.003,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  topMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uBurn = burn;
    shader.uniforms.uFireHeat = heat;
    shader.uniforms.uOrigin = origin;
    shader.vertexShader =
      "varying vec2 vBurnUv;\n" +
      shader.vertexShader.replace(
        "#include <uv_vertex>",
        "#include <uv_vertex>\nvBurnUv = uv;",
      );
    shader.fragmentShader =
      "uniform float uBurn; uniform float uFireHeat; uniform vec2 uOrigin; varying vec2 vBurnUv;\n" + burnEdgeGLSL +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
      #include <map_fragment>
      float d = burnEdgeDistance(vBurnUv, uOrigin);
      if (d < uBurn) discard;
      float edge = 1.0 - smoothstep(0.0, 0.035, d - uBurn);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.22, 0.075, 0.02), edge * 0.95);
      diffuseColor.rgb += vec3(1.0, 0.25, 0.01) * edge * 0.55;
      float glow = uFireHeat * 0.28 * exp(-abs(d - uBurn) * 35.0);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.86, 0.46), glow);
    `,
      );
  };
  const top = add(new THREE.CircleGeometry(1.415, 96), topMaterial, 1.113 + crownLift);
  top.rotation.x = -Math.PI / 2;

  const fire = createFire();
  fire.mesh.position.y += crownLift;
  cake.add(fire.mesh);
  const hoverRing = add(new THREE.RingGeometry(0.95, 1.05, 64), new THREE.MeshBasicMaterial({ color: 0xad4655, transparent: true, opacity: 0.9, depthWrite: false }), 1.119 + crownLift);
  hoverRing.rotation.set(-Math.PI / 2, 0, 0.16);
  hoverRing.scale.set(38 * 2.83 / 1024, 32 * 2.83 / 1024, 1);
  hoverRing.visible = false;
  let phase = "ready",
    burnElapsed = 0,
    elapsed = 0,
    targetRotation = -0.1,
    cameraPitch = .94,
    targetPitch = .94,
    cameraDistance = 7.4,
    pointer = null;
  const raycaster = new THREE.Raycaster(),
    mouse = new THREE.Vector2();
  const listeners = new AbortController();
  function faceHit(e) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    mouse.set((e.clientX - rect.left) / rect.width * 2 - 1, -(e.clientY - rect.top) / rect.height * 2 + 1);
    raycaster.setFromCamera(mouse, camera);
    return raycaster.intersectObject(top)[0] ?? null;
  }
  function onPointerDown(e) {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      previousX: e.clientX,
      previousY: e.clientY,
      distance: 0,
    };
    canvas.setPointerCapture(e.pointerId);
    hoverRing.visible = false;
    onInteraction?.();
  }
  canvas.addEventListener("pointerdown", onPointerDown, {
    signal: listeners.signal,
  });
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (!pointer) {
        const hit = phase === 'ready' ? faceHit(e) : null;
        const day = hit ? getCalendarDayAtUv(calendar, hit.uv) : null;
        // The birthday already has its own ellipse on the calendar texture.
        hoverRing.visible = day !== null && day !== calendar.birthday;
        if (day !== null) {
          const cell = calendar.cells.find(cell => cell.day === day);
          hoverRing.position.x = (cell.uv.x - 0.5) * 2.83;
          hoverRing.position.z = (0.5 - cell.uv.y) * 2.83;
        }
        onDateHover?.(day);
        return;
      }
      if (pointer.id !== e.pointerId) return;
      pointer.distance = Math.max(
        pointer.distance,
        Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y),
      );
      targetRotation += (e.clientX - pointer.previousX) * 0.008;
      targetPitch = THREE.MathUtils.clamp(targetPitch + (e.clientY - pointer.previousY) * 0.004, 0.28, 1.05);
      pointer.previousX = e.clientX;
      pointer.previousY = e.clientY;
    },
    { signal: listeners.signal },
  );
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (!pointer || pointer.id !== e.pointerId) return;
      const tap = pointer.distance < 8;
      pointer = null;
      if (canvas.hasPointerCapture(e.pointerId))
        canvas.releasePointerCapture(e.pointerId);
      if (!tap || phase !== "ready") return;
      const hit = faceHit(e);
      if (hit) onIgnite({ x: hit.uv.x, y: hit.uv.y }, getCalendarDayAtUv(calendar, hit.uv));
    },
    { signal: listeners.signal },
  );
  for (const name of ["pointercancel", "lostpointercapture"])
    canvas.addEventListener(
      name,
      () => {
        pointer = null;
      },
      { signal: listeners.signal },
    );
  canvas.addEventListener('pointerleave', () => { hoverRing.visible = false; onDateHover?.(null); }, { signal: listeners.signal });
  canvas.addEventListener(
    "keydown",
    (e) => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        if (e.key === "ArrowLeft") targetRotation -= 0.25;
        if (e.key === "ArrowRight") targetRotation += 0.25;
        if (e.key === "ArrowUp") targetPitch = Math.min(1.05, targetPitch + 0.1);
        if (e.key === "ArrowDown") targetPitch = Math.max(0.28, targetPitch - 0.1);
        onInteraction?.();
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onIgnite();
      }
    },
    { signal: listeners.signal },
  );
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      renderer.setAnimationLoop(null);
      onUnavailable?.();
    },
    { signal: listeners.signal },
  );

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Fit the entire board and bows, using the actual canvas aspect ratio.
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(2.22, 2.38 / camera.aspect) / 7.4));
    camera.updateProjectionMatrix();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();
  const timer = new THREE.Timer();
  timer.connect(document);
  function reveal() {
    if (phase === 'revealed') return;
    phase = 'revealed';
    top.visible = false;
    hoverRing.visible = false;
    firelight.intensity = 0;
    fire.reset();
    heat.value = 0;
    secret.material.color.setRGB(1, 1, 1);
    onBurnComplete();
  }
  renderer.setAnimationLoop(() => {
    timer.update();
    if (document.hidden) return;
    const delta = Math.min(timer.getDelta(), 0.25);
    elapsed += delta;
    cake.rotation.y +=
      (targetRotation - cake.rotation.y) *
      (reducedMotion ? 1 : Math.min(1, delta * 9));
    cameraPitch += (targetPitch - cameraPitch) * (reducedMotion ? 1 : Math.min(1, delta * 9));
    const lookHeight = .7;
    camera.position.set(0, lookHeight + Math.sin(cameraPitch) * cameraDistance, Math.cos(cameraPitch) * cameraDistance);
    camera.lookAt(0, lookHeight, 0);
    if (phase === "burning") {
      burnElapsed += delta;
      const frame = getBurnFrame(burnElapsed, getBurnDuration(config.fire?.duration), burnOrigin);
      burn.value = frame.radius;
      heat.value = frame.strength;
      secret.material.color.setRGB(1, 1 - heat.value * 0.06, 1 - heat.value * 0.23);
      fire.update(elapsed, frame, camera.position);
      firelight.intensity = frame.strength * (3.3 + Math.sin(elapsed * 6.3) * 0.18 + Math.sin(elapsed * 9.1 + 1) * 0.12);
      if (frame.finished) {
        reveal();
      }
    }
    renderer.render(scene, camera);
  });
  return {
    reveal,
    ignite(point) {
      if (phase !== "ready") return;
      burnOrigin = normalizeBurnOrigin(point ?? birthdayOrigin);
      origin.value.set(burnOrigin.x, burnOrigin.y);
      fire.setOrigin(burnOrigin);
      firelight.position.set((burnOrigin.x - 0.5) * 2.83, 1.8 + crownLift, (0.5 - burnOrigin.y) * 2.83);
      hoverRing.visible = false;
      phase = "burning";
      burnElapsed = 0;
    },
    reset() {
      phase = "ready";
      burnElapsed = 0;
      burn.value = -0.2;
      heat.value = 0;
      secret.material.color.setRGB(1, 1, 1);
      top.visible = true;
      firelight.intensity = 0;
      targetRotation = -0.1;
      targetPitch = .94;
      hoverRing.visible = false;
      onDateHover?.(null);
      pointer = null;
      fire.reset();
    },
    resize,
    setReducedMotion(value) {
      reducedMotion = value;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      listeners.abort();
      resizeObserver.disconnect();
      timer.dispose();
      const geometries = new Set(),
        materials = new Set(),
        textures = new Set();
      scene.traverse((object) => {
        if (object.geometry) geometries.add(object.geometry);
        const list = object.material
          ? Array.isArray(object.material)
            ? object.material
            : [object.material]
          : [];
        list.forEach((material) => {
          materials.add(material);
          if (material.map) textures.add(material.map);
          if (material.bumpMap) textures.add(material.bumpMap);
        });
        if (object.isInstancedMesh) object.dispose();
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}
