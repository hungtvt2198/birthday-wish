import * as THREE from 'three';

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

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      float noise(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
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
        vec3 b = (vec3(2.4, 1.25, 2.4) - ro) / rd;
        vec3 near = min(a,b), far = max(a,b);
        return vec2(max(max(near.x, near.y), near.z), min(min(far.x, far.y), far.z));
      }
      void main() {
        vec3 direction = normalize(vPosition - uCamera);
        vec2 bounds = intersection(uCamera, direction);
        float start = max(bounds.x, 0.0);
        float stepSize = (bounds.y - start) / 36.0;
        if (stepSize <= 0.0) discard;
        vec3 color = vec3(0.0);
        float opacity = 0.0;
        float jitter = hash(vec3(gl_FragCoord.xy, fract(uTime * 0.83)));
        for (int i = 0; i < 36; i++) {
          vec3 p = uCamera + direction * (start + (float(i) + jitter) * stepSize);
          float height = p.y + 1.25;
          vec2 uv = vec2(p.x, -p.z) / 2.83 + 0.5;
          float onCake = 1.0 - smoothstep(0.48, 0.52, length(uv - 0.5));

          // The paper edge is nearly still at its base. Rising hot air bends
          // and stretches it into connected, irregular yellow flame tongues.
          vec3 flow = vec3(p.x * 3.3, height * 2.6 - uTime * 2.2, p.z * 3.3);
          float billow = turbulence(flow);
          vec2 wind = vec2(-0.14 * height + sin(height * 3.0 - uTime * 2.0) * height * 0.065,
                           cos(height * 2.3 - uTime * 1.7) * height * 0.05);
          float distanceToEdge = length(uv - wind - uOrigin) - max(uRadius, 0.0);
          float flameHeight = 0.65 + billow * 1.25;
          float taper = max(0.0, 1.0 - height / flameHeight);
          float width = 0.025 + taper * 0.105;
          float sheet = max(0.0, 1.0 - abs(distanceToEdge) / width);
          sheet *= smoothstep(0.14, 0.66, billow) * taper * onCake;

          // Start the ignition column exactly where the pointer hit the face.
          vec2 center = vec2(uOrigin.x - 0.5, 0.5 - uOrigin.y) * 2.83;
          center.x -= height * 0.38;
          center += vec2(sin(height * 3.0 - uTime * 2.8), cos(height * 2.0 - uTime * 1.8)) * height * 0.08;
          float torchTaper = max(0.0, 1.0 - height / 2.25);
          float torchRadius = 0.06 + 0.27 * torchTaper;
          float torch = max(0.0, 1.0 - length(p.xz - center) / torchRadius);
          torch *= uIgnition * torchTaper * (0.55 + billow * 0.7);

          float density = max(sheet * 1.8, torch * 2.1);
          density *= smoothstep(0.0, 0.055, height);
          vec3 heat = mix(vec3(1.0, 0.20, 0.012), vec3(1.0, 0.84, 0.12), smoothstep(0.04, 0.55, density));
          heat = mix(heat, vec3(1.0, 0.99, 0.85), smoothstep(0.20, 0.8, density));
          float alpha = 1.0 - exp(-density * stepSize * 7.0);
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
  return {
    mesh,
    setOrigin(origin) { material.uniforms.uOrigin.value.set(origin.x, origin.y); },
    update(time, frame, cameraPosition) {
      mesh.visible = frame.strength > 0.001;
      material.uniforms.uTime.value = time;
      material.uniforms.uRadius.value = frame.radius;
      material.uniforms.uStrength.value = frame.strength;
      material.uniforms.uIgnition.value = frame.ignition;
      mesh.updateWorldMatrix(true, false);
      material.uniforms.uCamera.value.copy(cameraPosition);
      mesh.worldToLocal(material.uniforms.uCamera.value);
    },
    reset() { mesh.visible = false; material.uniforms.uStrength.value = 0; },
  };
}
