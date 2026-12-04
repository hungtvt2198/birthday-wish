import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { config } from "./config.js";
import { getBurnDuration, getBurnFrame } from "./burn.js";
import { createFire } from "./fire.js";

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
    const [year, month, day] = config.birthday.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    ctx.fillStyle = "#a34853";
    ctx.textAlign = "center";
    ctx.font = "italic 82px Georgia";
    ctx.fillText(date.toLocaleDateString("en", { month: "long" }), 512, 240);
    ctx.font = "26px Georgia";
    ctx.fillText(String(year), 512, 288);
    const days = ["M", "T", "W", "T", "F", "S", "S"];
    ctx.font = "25px Georgia";
    days.forEach((text, i) => ctx.fillText(text, 242 + i * 90, 355));
    const offset = (new Date(year, month - 1, 1).getDay() + 6) % 7;
    const count = new Date(year, month, 0).getDate();
    ctx.font = "32px Georgia";
    for (let d = 1; d <= count; d++) {
      const slot = offset + d - 1;
      const x = 242 + (slot % 7) * 90;
      const y = 412 + Math.floor(slot / 7) * 62;
      if (d === day) {
        ctx.save();
        ctx.strokeStyle = "#ad4655";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(x, y - 11, 29, 26, -0.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillText(String(d), x, y);
    }
    ctx.font = "italic 57px Georgia";
    ctx.fillText("Happy Birthday", 512, 805);
    heart(ctx, 784, 805, 13);
  });
}

function secretTexture() {
  return canvasTexture((ctx) => {
    const positions = [
      [300, 285, 16],
      [635, 270, 24],
      [750, 415, 13],
      [240, 510, 14],
      [390, 720, 22],
      [698, 705, 18],
      [530, 355, 10],
      [810, 620, 11],
    ];
    positions.forEach((p) => heart(ctx, ...p));
    ctx.fillStyle = "#493331";
    ctx.textAlign = "center";
    let fontSize = 108;
    const lines = String(config.cakeMessage).split("\n").slice(0, 3);
    do {
      ctx.font = `italic ${fontSize}px Georgia`;
      fontSize -= 2;
    } while (
      Math.max(...lines.map((line) => ctx.measureText(line).width)) > 700 &&
      fontSize > 24
    );
    lines.forEach((line, i) =>
      ctx.fillText(line, 512, 555 + (i - (lines.length - 1) / 2) * 100),
    );
  });
}

// A star-shaped piping tip follows a tapering spiral: the same geometry is reused.
function creamGeometry() {
  const positions = [],
    indices = [];
  const segments = 56,
    sides = 12;
  const curve = new THREE.CatmullRomCurve3(
    Array.from({ length: 40 }, (_, i) => {
      const t = i / 39,
        angle = t * Math.PI * 2.7;
      const radius = 0.115 * (1 - t);
      return new THREE.Vector3(
        Math.cos(angle) * radius,
        t * 0.25,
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
      const r = (0.092 * Math.pow(1 - t, 0.45) + 0.003) * (j % 2 ? 0.67 : 1);
      const v = center
        .clone()
        .addScaledVector(frames.normals[i], Math.cos(angle) * r)
        .addScaledVector(frames.binormals[i], Math.sin(angle) * r);
      positions.push(v.x, v.y, v.z);
      if (i < segments && j < sides) {
        const a = i * (sides + 1) + j,
          b = a + sides + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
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

export function createCake(
  canvas,
  { reducedMotion, onIgnite, onBurnComplete, onInteraction, onUnavailable },
) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camera.position.set(0, 5.5, 7.8);
  camera.lookAt(0, 0.6, 0);
  scene.add(new THREE.HemisphereLight(0xfffbef, 0xb39c99, 1.65));
  const key = new THREE.DirectionalLight(0xfff8ec, 2.5);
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
  const fill = new THREE.DirectionalLight(0xffd2c4, 1.0);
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
  cake.rotation.y = -0.4;
  scene.add(cake);
  const cream = new THREE.MeshStandardMaterial({
    color: 0xfff9eb,
    roughness: 0.73,
    metalness: 0,
  });
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0xfff9ee,
    roughness: 0.85,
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
      color: 0xe4d9cc,
      roughness: 0.34,
      metalness: 0.45,
    }),
    -0.055,
  );
  board.rotation.y = 0.14;
  add(new THREE.CylinderGeometry(1.56, 1.59, 1.1, 96, 3), bodyMaterial, 0.54);
  add(new THREE.TorusGeometry(1.49, 0.095, 12, 100), cream, 1.075).rotation.x =
    Math.PI / 2;

  const pipingGeometry = creamGeometry();
  const piping = new THREE.InstancedMesh(pipingGeometry, cream, 64);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 64; i++) {
    const top = i < 30,
      angle = (top ? i / 30 : (i - 30) / 34) * Math.PI * 2;
    dummy.position.set(
      Math.sin(angle) * (top ? 1.43 : 1.53),
      top ? 1.09 : 0.035,
      Math.cos(angle) * (top ? 1.43 : 1.53),
    );
    dummy.rotation.set(0, -angle + (top ? 0 : 0.4), top ? 0.18 : 0);
    dummy.scale.setScalar(top ? 1.12 : 0.7);
    dummy.updateMatrix();
    piping.setMatrixAt(i, dummy.matrix);
  }
  piping.castShadow = piping.receiveShadow = true;
  cake.add(piping);

  // Gentle piped swags around the upper side of the cake.
  const swagPoints = Array.from({ length: 25 }, (_, i) => {
    const t = i / 24,
      a = ((t - 0.5) * Math.PI) / 6;
    return new THREE.Vector3(
      Math.sin(a) * 1.58,
      0.84 - Math.sin(t * Math.PI) * 0.25,
      Math.cos(a) * 1.58,
    );
  });
  const swagGeometry = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(swagPoints),
    24,
    0.027,
    6,
    false,
  );
  for (let i = 0; i < 12; i++) {
    const swag = new THREE.Mesh(swagGeometry, cream);
    swag.rotation.y = (i * Math.PI) / 6;
    swag.castShadow = true;
    cake.add(swag);
  }
  const pearlMaterial = new THREE.MeshStandardMaterial({
    color: 0xd2b27d,
    metalness: 0.3,
    roughness: 0.35,
  });
  const pearlGeometry = new THREE.SphereGeometry(0.027, 8, 6);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 + Math.PI / 12;
    const pearl = new THREE.Mesh(pearlGeometry, pearlMaterial);
    pearl.position.set(Math.sin(a) * 1.59, 0.835, Math.cos(a) * 1.59);
    cake.add(pearl);
  }

  const secret = add(
    new THREE.CircleGeometry(1.425, 96),
    new THREE.MeshBasicMaterial({ map: secretTexture(), toneMapped: false }),
    1.105,
  );
  secret.rotation.x = -Math.PI / 2;
  const burn = { value: -0.2 };
  const heat = { value: 0 };
  const topMaterial = new THREE.MeshBasicMaterial({
    map: calendarTexture(),
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  topMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uBurn = burn;
    shader.uniforms.uFireHeat = heat;
    shader.vertexShader =
      "varying vec2 vBurnUv;\n" +
      shader.vertexShader.replace(
        "#include <uv_vertex>",
        "#include <uv_vertex>\nvBurnUv = uv;",
      );
    shader.fragmentShader =
      "uniform float uBurn; uniform float uFireHeat; varying vec2 vBurnUv;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
      #include <map_fragment>
      float n = sin(vBurnUv.x * 95.0 + sin(vBurnUv.y * 67.0)) * 0.014 + sin(vBurnUv.y * 131.0) * 0.008;
      float d = distance(vBurnUv, vec2(0.20, 0.65)) + n;
      if (d < uBurn) discard;
      float edge = 1.0 - smoothstep(0.0, 0.035, d - uBurn);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.22, 0.075, 0.02), edge * 0.95);
      diffuseColor.rgb += vec3(1.0, 0.25, 0.01) * edge * 0.55;
      float glow = uFireHeat * (0.10 + 0.34 * exp(-abs(d - uBurn) * 7.0));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.86, 0.46), glow);
    `,
      );
  };
  const top = add(new THREE.CircleGeometry(1.415, 96), topMaterial, 1.113);
  top.rotation.x = -Math.PI / 2;

  const fire = createFire();
  cake.add(fire.mesh);
  let phase = "ready",
    burnElapsed = 0,
    elapsed = 0,
    targetRotation = -0.1,
    cameraPitch = 0.56,
    targetPitch = 0.56,
    pointer = null,
    entrance = 0;
  const raycaster = new THREE.Raycaster(),
    mouse = new THREE.Vector2();
  const listeners = new AbortController();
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
    onInteraction?.();
  }
  canvas.addEventListener("pointerdown", onPointerDown, {
    signal: listeners.signal,
  });
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (!pointer || pointer.id !== e.pointerId) return;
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
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouse.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        (-(e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(mouse, camera);
      if (raycaster.intersectObject(top).length) onIgnite();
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
    // Portrait canvas gets a little more space around the silver board.
    camera.fov = width / height < 0.9 ? 41 : 34;
    camera.updateProjectionMatrix();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();
  const timer = new THREE.Timer();
  timer.connect(document);
  renderer.setAnimationLoop(() => {
    timer.update();
    if (document.hidden) return;
    const delta = Math.min(timer.getDelta(), 0.25);
    elapsed += delta;
    entrance = Math.min(1, entrance + delta / 1.2);
    cake.position.y = reducedMotion ? 0 : -0.18 * (1 - entrance) ** 3;
    cake.rotation.y +=
      (targetRotation - cake.rotation.y) *
      (reducedMotion ? 1 : Math.min(1, delta * 9));
    cameraPitch += (targetPitch - cameraPitch) * (reducedMotion ? 1 : Math.min(1, delta * 9));
    camera.position.set(0, 0.6 + Math.sin(cameraPitch) * 9.3, Math.cos(cameraPitch) * 9.3);
    camera.lookAt(0, 0.6, 0);
    if (phase === "burning") {
      burnElapsed += delta;
      const frame = getBurnFrame(burnElapsed, getBurnDuration(config.fire?.duration, reducedMotion));
      burn.value = frame.radius;
      heat.value = reducedMotion ? 0 : frame.strength;
      secret.material.color.setRGB(1, 1 - heat.value * 0.06, 1 - heat.value * 0.23);
      if (reducedMotion) fire.reset();
      else fire.update(elapsed, frame, camera.position);
      firelight.intensity = reducedMotion ? 0 : frame.strength * (4 + Math.sin(elapsed * 17) * 0.45);
      if (frame.finished) {
        phase = "revealed";
        top.visible = false;
        firelight.intensity = 0;
        fire.reset();
        heat.value = 0;
        secret.material.color.setRGB(1, 1, 1);
        onBurnComplete();
      }
    }
    renderer.render(scene, camera);
  });
  return {
    ignite() {
      if (phase !== "ready") return;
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
      targetPitch = 0.56;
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
