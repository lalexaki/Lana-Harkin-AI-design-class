import * as T from './vendor/three.module.min.js';

export const discoveries = {
  whale: { title: 'The tide wakes', detail: 'Turquoise ripples spread across the pool as the whale rises into the sky.' },
  rock: { title: 'The pebble parade', detail: 'Little stone companions hop out and a trail of amber stepping stones lights up.' },
  flower: { title: 'The meadow blooms', detail: 'Oversized pink and lilac flowers spring up around the meadow.' },
  star: { title: 'A path to the moon', detail: 'A golden constellation traces the path to the moon door.' },
  hidden: { title: 'The aurora comes home', detail: 'A mint and violet aurora crowns the island and the dream tree glows.' }
};

export function createRefinements({ planet, universe, stations, pond, grass, pathMat, sunlight, budMat, flower, star }) {
  const layers = Object.fromEntries(Object.keys(discoveries).map(id => {
    const group = new T.Group();
    group.name = id + '-reward';
    group.visible = false;
    (id === 'hidden' ? universe : planet).add(group);
    return [id, group];
  }));
  const glow = color => new T.MeshBasicMaterial({ color, toneMapped: false });
  function place(group, geometry, material, x, y, z) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  }

  const rippleInk = new T.MeshBasicMaterial({ color: 0x93ffef, transparent: true, opacity: .7, toneMapped: false });
  const ripples = [0, 1, 2].map(i => {
    const ring = place(layers.whale, new T.TorusGeometry(1, .045, 5, 44), rippleInk.clone(), -6, .67 + i / 200, -2);
    ring.rotation.x = -Math.PI / 2;
    return ring;
  });
  for (let i = 0; i < 5; i++) {
    const angle = .45 + i * .52;
    flower(layers.whale, -6 + 2.8 * Math.cos(angle), -2 + 2.1 * Math.sin(angle), i % 2 ? 0xd7b7f6 : 0xf8a9cd, .8);
  }

  const stone = new T.MeshStandardMaterial({ color: 0xe9bd90, flatShading: true });
  const pebbles = Array.from({ length: 7 }, (_, i) => {
    const pebble = new T.Group();
    layers.rock.add(pebble);
    const angle = i * 2.4;
    pebble.position.set(5 + Math.cos(angle) * (1.8 + i * .2), .62, -4 + Math.sin(angle) * (1.8 + i * .2));
    place(pebble, new T.DodecahedronGeometry(.42), stone, 0, .43, 0);
    const feet = glow(0xf5b971);
    for (const x of [-.19, .19]) place(pebble, new T.SphereGeometry(.12, 7, 5), feet, x, .12, .12);
    return pebble;
  });

  const flowers = Array.from({ length: 19 }, (_, i) => {
    const angle = i * 2.39996, radius = 7.6 + i % 3 * 1.1;
    return flower(layers.flower, Math.cos(angle) * radius, Math.sin(angle) * radius,
      [0xff87c8, 0xc897ff, 0xffb3bc][i % 3], 1);
  });

  const beads = Array.from({ length: 13 }, (_, i) => {
    const progress = i / 12;
    return new T.Vector3(-4 + progress * 4 + Math.sin(progress * Math.PI) * 2, 1.4 + Math.sin(progress * Math.PI) * .7, 5 - progress * 13);
  });
  const trail = glow(0xffdf94);
  layers.star.add(new T.Line(new T.BufferGeometry().setFromPoints(beads), new T.LineBasicMaterial({ color: 0xffdc92, toneMapped: false })));
  beads.forEach(({ x, y, z }, i) => {
    if (i % 3 === 0) star(layers.star, x, y, z, .75, 0xffdb84);
    else place(layers.star, new T.SphereGeometry(.11, 8, 6), trail, x, y, z);
  });

  const ribbons = Array.from({ length: 4 }, (_, band) => {
    const vertices = [], indices = [];
    for (let i = 0; i <= 64; i++) {
      const x = -26 + i * .82, y = 10 + Math.sin(i * .14 + band * .42) * 1.65 + band * 1.12;
      const z = -14 + Math.sin(i * .08) * 3;
      vertices.push(x, y, z, x, y + .7 + band * .16, z);
      if (i < 64) {
        const j = i * 2;
        indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    const material = new T.MeshBasicMaterial({ color: [0x76fbd5, 0x72c9ff, 0xc385ff, 0xffaee9][band], transparent: true, opacity: .27, depthWrite: false, side: T.DoubleSide, toneMapped: false });
    return place(layers.hidden, geometry, material, 0, 0, 0);
  });

  const collectedAt = new Map();
  return function update(state, clock, reduced) {
    for (const [id, layer] of Object.entries(layers)) {
      layer.visible = state.collected.includes(id);
      if (layer.visible && !collectedAt.has(id)) collectedAt.set(id, clock);
      if (!layer.visible) collectedAt.delete(id);
    }
    const timeSince = id => Math.max(0, clock - (collectedAt.get(id) ?? clock));
    const whaleTime = timeSince('whale');
    if (layers.whale.visible) {
      pond.material.color.set(0x42d9dd);
      const whale = stations.whale.creature;
      whale.position.x = reduced ? .5 : Math.sin(whaleTime * .48) * 1.4;
      whale.position.y = reduced ? 4.4 : 2.6 + 1.8 * Math.min(1, whaleTime * 1.7) + Math.sin(whaleTime * 1.4) * .38;
      whale.scale.setScalar(1.24);
      ripples.forEach((ripple, i) => {
        const progress = reduced ? .24 + i * .25 : (whaleTime * .65 + i / 3) % 1;
        const scale = .65 + progress * 2.05;
        ripple.scale.set(scale, scale * .65, 1);
        ripple.material.opacity = .85 - progress * .56;
      });
    } else {
      pond.material.color.set(0x6383c4);
      stations.whale.creature.position.x = 0;
      stations.whale.creature.scale.setScalar(1);
    }
    pathMat.color.set(layers.rock.visible ? 0xffcd79 : layers.whale.visible ? 0xe0cf9e : 0xb6b38c);
    pathMat.emissive.setHex(0xd38d2f);
    pathMat.emissiveIntensity = layers.rock.visible ? .48 : layers.whale.visible ? .20 : 0;
    if (layers.rock.visible) pebbles.forEach((pebble, i) => {
      pebble.position.y = .62 + (reduced ? 0 : Math.abs(Math.sin(timeSince('rock') * 4 - i * .7)) * .65);
    });
    if (layers.flower.visible) {
      grass.color.lerp(new T.Color(0xd578d0), .42);
      flowers.forEach((bloom, i) => {
        const growth = reduced ? 1 : T.MathUtils.clamp(timeSince('flower') * 2.2 - i * .07, .02, 1);
        bloom.scale.setScalar(growth * (1.45 + i % 4 * .29));
      });
    }
    if (layers.hidden.visible) {
      sunlight.intensity += .5;
      budMat.emissiveIntensity = 1.65;
      ribbons.forEach((ribbon, i) => { ribbon.position.y = reduced ? 0 : Math.sin(timeSince('hidden') * 1.15 + i * .6) * .48; });
    } else budMat.emissiveIntensity = .75;
  };
}
