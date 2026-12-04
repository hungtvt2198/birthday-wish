import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Wide curved strips give the satin bows actual surfaces, folds and shadows.
function ribbon(points, width, material) {
  const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
  const positions = [], indices = [], segments = 64;
  const forward = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= segments; i++) {
    const t = i / segments, center = curve.getPointAt(t);
    const across = curve.getTangentAt(t).cross(forward).normalize();
    // A slight roll catches the light along the satin edge.
    across.applyAxisAngle(curve.getTangentAt(t), Math.sin(t * Math.PI * 2) * .45);
    for (const side of [-1, 1]) {
      const point = center.clone().addScaledVector(across, width * side / 2);
      positions.push(point.x, point.y, point.z);
    }
    if (i < segments) { const a = i * 2; indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function decorateCake(cake, { cream }) {
  const satin = new THREE.MeshPhysicalMaterial({
    color: 0xf0a5c7, side: THREE.DoubleSide, roughness: .32,
    metalness: .05, sheen: 1, sheenColor: new THREE.Color(0xffd4e9),
    sheenRoughness: .35, clearcoat: .2,
  });
  const bow = new THREE.Group();
  for (const direction of [-1, 1]) {
    bow.add(ribbon([
      [0, .02, .06], [direction * .22, .22, .01], [direction * .43, .26, .12],
      [direction * .41, .07, .24], [direction * .19, -.005, .15], [0, .02, .06],
    ], .095, satin));
    bow.add(ribbon([
      [direction * .035, 0, .08], [direction * .14, -.18, .22],
      [direction * .22, -.45, .21], [direction * .18, -.72, .34],
      [direction * .30, -1.05, .31],
    ], .105, satin));
  }
  const knot = new THREE.Mesh(new RoundedBoxGeometry(.18, .12, .13, 3, .035), satin);
  knot.position.set(0, .015, .1);
  knot.rotation.z = -.15;
  knot.castShadow = true;
  bow.add(knot);
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI / 2;
    const ornament = bow.clone();
    // Keep the satin on the outside of the piped border, including at the back.
    ornament.position.set(Math.sin(angle) * 1.7, 1.28, Math.cos(angle) * 1.7);
    ornament.rotation.y = angle;
    cake.add(ornament);
  }

  // Two fine festoons between each piped side rosette.
  for (let level = 0; level < 2; level++) {
    const points = Array.from({ length: 33 }, (_, i) => {
      const t = i / 32, angle = (t - .5) * Math.PI / 4;
      return new THREE.Vector3(Math.sin(angle) * 1.625,
        .97 - level * .12 - Math.sin(t * Math.PI) * .29, Math.cos(angle) * 1.625);
    });
    const geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 40, .012, 7, false);
    for (let i = 0; i < 8; i++) {
      const mesh = new THREE.Mesh(geometry, cream);
      mesh.rotation.y = i * Math.PI / 4;
      mesh.castShadow = true;
      cake.add(mesh);
    }
  }
  const pearlGeometry = new THREE.SphereGeometry(.045, 14, 10);
  const positions = [], indices = [], rings = 24, sides = 40;
  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    for (let j = 0; j <= sides; j++) {
      const angle = j / sides * Math.PI * 2;
      const radius = .16 * Math.pow(Math.sin(t * Math.PI), .7) * (1 - t * .4) * (1 + .16 * Math.cos(angle * 8));
      positions.push(Math.cos(angle) * radius, t * .43, Math.sin(angle) * radius * .55);
      if (i < rings && j < sides) {
        const a = i * (sides + 1) + j, b = a + sides + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  const dropGeometry = new THREE.BufferGeometry();
  dropGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  dropGeometry.setIndex(indices);
  dropGeometry.computeVertexNormals();
  for (let i = 0; i < 8; i++) {
    const angle = (i + .5) * Math.PI / 4;
    const rosette = new THREE.Mesh(dropGeometry, cream);
    rosette.position.set(Math.sin(angle) * 1.61, .54, Math.cos(angle) * 1.61);
    rosette.rotation.y = angle;
    rosette.castShadow = true;
    cake.add(rosette);
    const pearl = new THREE.Mesh(pearlGeometry, cream);
    pearl.position.set(Math.sin(angle) * 1.64, .99, Math.cos(angle) * 1.64);
    cake.add(pearl);
    const drop = new THREE.Mesh(dropGeometry, cream);
    drop.position.set(Math.sin(angle - Math.PI / 8) * 1.62, .33, Math.cos(angle - Math.PI / 8) * 1.62);
    drop.rotation.y = angle - Math.PI / 8;
    drop.scale.setScalar(.38);
    drop.castShadow = true;
    cake.add(drop);
  }
}
