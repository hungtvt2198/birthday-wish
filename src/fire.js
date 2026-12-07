import * as THREE from 'three';

// Shared by the paper and flame: their irregular burning edges must coincide.
export const burnEdgeGLSL = `
  float burnEdgeDistance(vec2 uv, vec2 origin) {
    float n = sin(uv.x * 95.0 + sin(uv.y * 67.0)) * 0.014
            + sin(uv.y * 131.0) * 0.008;
    return distance(uv, origin) + n;
  }
`;

function createEmbers() {
  const count = 64;
  const positions = new Float32Array(count * 3), lives = new Float32Array(count);
  const ages = new Float32Array(count), lifetimes = new Float32Array(count);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('aLife', new THREE.BufferAttribute(lives, 1).setUsage(THREE.DynamicDrawUsage));
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    uniforms: { uStrength: { value: 0 } },
    vertexShader: `
      attribute float aLife;
      varying float vLife;
      void main() {
        vLife = aLife;
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * view;
        gl_PointSize = clamp(48.0 * sqrt(max(aLife, 0.0)) / max(0.1, -view.z), 1.0, 16.0);
      }
    `,
    fragmentShader: `
      uniform float uStrength;
      varying float vLife;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float alpha = exp(-r * r * 5.0) * (1.0 - smoothstep(0.65, 1.0, r));
        alpha *= vLife * (1.0 - smoothstep(0.85, 1.0, vLife)) * uStrength * 0.4;
        gl_FragColor = vec4(1.0, 0.28 + vLife * 0.35, 0.035, alpha);
      }
    `,
  });
  const mesh = new THREE.Points(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  let previousTime, emission = 0, sequence = 0;
  return {
    mesh,
    update(time, frame, origin) {
      const dt = previousTime === undefined ? 0 : Math.max(0, Math.min(time - previousTime, 0.1));
      previousTime = time;
      for (let i = 0; i < count; i++) {
        if (!lives[i]) continue;
        ages[i] += dt;
        lives[i] = Math.max(0, 1 - ages[i] / lifetimes[i]);
        positions[i * 3] += Math.sin(i * 2.4 + time * 1.3) * dt * 0.12;
        positions[i * 3 + 1] += dt * (0.45 + (i % 7) * 0.045);
        positions[i * 3 + 2] += Math.cos(i * 1.7 + time) * dt * 0.08;
      }
      emission += dt * 42 * frame.strength;
      while (emission >= 1) {
        emission--;
        const i = sequence++ % count, angle = sequence * 2.399963;
        const x = origin.x + Math.cos(angle) * Math.max(0, frame.radius);
        const y = origin.y + Math.sin(angle) * Math.max(0, frame.radius);
        if (Math.hypot(x - 0.5, y - 0.5) > 0.485) continue;
        positions.set([(x - 0.5) * 2.83, -1.20, (0.5 - y) * 2.83], i * 3);
        ages[i] = 0;
        lifetimes[i] = 0.45 + (i % 9) * 0.055;
        lives[i] = 1;
      }
      material.uniforms.uStrength.value = frame.strength;
      geometry.attributes.position.needsUpdate = geometry.attributes.aLife.needsUpdate = true;
    },
    reset() {
      lives.fill(0);
      geometry.attributes.aLife.needsUpdate = true;
      material.uniforms.uStrength.value = 0;
      previousTime = undefined;
      emission = sequence = 0;
    },
  };
}

// One transparent 3D volume. Camera rays integrate a moving density field, so
// the flame has depth and changes perspective when the cake is rotated.
export function createFire() {
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: THREE.BackSide,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uRadius: { value: 0 },
      uStrength: { value: 0 },
      uIgnition: { value: 0 },
      uCamera: { value: new THREE.Vector3() },
      uOrigin: { value: new THREE.Vector2(0.5, 0.5) },
    },
    vertexShader: `
      varying vec3 vPosition;
      void main() {
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec3 vPosition;
      uniform vec3 uCamera;
      uniform vec2 uOrigin;
      uniform float uTime, uRadius, uStrength, uIgnition;
      ${burnEdgeGLSL}

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      float noise(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
        return mix(
          mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
      }
      float turbulence(vec3 p) {
        return noise(p) * 0.7 + noise(p * 2.03 + 7.3) * 0.3;
      }
      vec2 intersection(vec3 ro, vec3 rd) {
        vec3 a = (vec3(-2.4, -1.25, -2.4) - ro) / rd;
        vec3 b = (vec3(2.4, 0.2, 2.4) - ro) / rd;
        vec3 near = min(a,b), far = max(a,b);
        return vec2(max(max(near.x, near.y), near.z), min(min(far.x, far.y), far.z));
      }
      void main() {
        vec3 direction = normalize(vPosition - uCamera);
        vec2 bounds = intersection(uCamera, direction);
        float start = max(bounds.x, 0.0);
        float stepSize = (bounds.y - start) / 128.0;
        if (stepSize <= 0.0) discard;
        vec3 color = vec3(0.0);
        float opacity = 0.0;
        // A small fixed offset breaks sampling bands without temporal sparkle.
        float jitter = 0.5 + (hash(vec3(gl_FragCoord.xy, 0.5)) - 0.5) * 0.35;
        for (int i = 0; i < 128; i++) {
          vec3 p = uCamera + direction * (start + (float(i) + jitter) * stepSize);
          float height = p.y + 1.25;
          vec2 uv = vec2(p.x, -p.z) / 2.83 + 0.5;
          // Advect a continuous density field upward, narrowing and fading
          // as hot gas rises (the reference's rise / shrink / fade motion).
          vec2 wind = height * vec2(sin(height * 3.2 - uTime * 1.2) * 0.035 - 0.025,
                                    cos(height * 2.6 - uTime * 1.05) * 0.035);
          vec2 source = uv - wind;
          float onCake = 1.0 - smoothstep(0.485, 0.505, length(source - 0.5));
          float distanceToEdge = burnEdgeDistance(source, uOrigin) - max(uRadius, 0.0);
          // Start the ignition column exactly where the pointer hit the face.
          vec2 center = vec2(uOrigin.x - 0.5, 0.5 - uOrigin.y) * 2.83;
          center += wind * vec2(2.83, -2.83);
          float torchTaper = max(0.0, 1.0 - height / 1.35);
          float torchRadius = 0.025 + 0.19 * torchTaper;
          float torch = max(0.0, 1.0 - length(p.xz - center) / torchRadius);
          torch *= uIgnition * torchTaper;
          // Empty space cannot emit light: skip expensive 3D noise there.
          if ((onCake < 0.001 || abs(distanceToEdge) > 0.055) && torch < 0.001) continue;
          vec3 flow = vec3(p.x * 5.0, height * 4.5 - uTime * 1.8, p.z * 5.0);
          float billow = turbulence(flow);
          float plume = noise(vec3(source * 17.0, uTime * 0.65));
          float flameHeight = 0.28 + plume * 1.05;
          float taper = max(0.0, 1.0 - height / flameHeight);
          float width = 0.008 + taper * 0.047;
          float sheet = 1.0 - smoothstep(width * 0.15, width, abs(distanceToEdge));
          sheet *= smoothstep(0.18, 0.72, billow + taper * 0.28) * taper * onCake;
          torch *= 0.55 + billow * 0.7;

          float density = max(sheet * 1.65, torch * 1.9);
          density *= smoothstep(0.0, 0.035, height);
          float core = smoothstep(0.16, 0.9, density) * (1.0 - smoothstep(0.1, 0.8, height));
          vec3 heat = mix(vec3(1.0, 0.16, 0.008), vec3(1.0, 0.70, 0.065), smoothstep(0.04, 0.65, density));
          heat = mix(heat, vec3(1.0, 0.96, 0.65), core * 0.85);
          float alpha = 1.0 - exp(-density * stepSize * 6.0);
          color += (1.0 - opacity) * heat * alpha;
          opacity += (1.0 - opacity) * alpha;
          if (opacity > 0.98) break;
        }
        if (opacity < 0.008) discard;
        gl_FragColor = vec4(color / max(opacity, 0.001), opacity * uStrength);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.5, 4.8), material);
  mesh.position.y = 2.36;
  mesh.renderOrder = 3;
  mesh.visible = false;
  const embers = createEmbers();
  mesh.add(embers.mesh);
  return {
    mesh,
    setOrigin(origin) { material.uniforms.uOrigin.value.set(origin.x, origin.y); },
    update(time, frame, cameraPosition) {
      mesh.visible = frame.strength > 0.001;
      material.uniforms.uTime.value = time;
      material.uniforms.uRadius.value = frame.radius;
      material.uniforms.uStrength.value = frame.strength;
      material.uniforms.uIgnition.value = frame.ignition;
      embers.update(time, frame, material.uniforms.uOrigin.value);
      mesh.updateWorldMatrix(true, false);
      material.uniforms.uCamera.value.copy(cameraPosition);
      mesh.worldToLocal(material.uniforms.uCamera.value);
    },
    reset() { mesh.visible = false; material.uniforms.uStrength.value = 0; embers.reset(); },
  };
}
