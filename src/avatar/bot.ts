import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { voiceState } from "./narrator";

const CYAN = new THREE.Color("#38e8ff");
const AMBER = new THREE.Color("#ffb547");

export type Bot = {
  root: THREE.Group;
  head: THREE.Group;
  halo: THREE.Group;
  particles: THREE.Points;
  power: { value: number };
  update: (elapsed: number, delta: number, mouse: { x: number; y: number }) => void;
  excite: () => void;
  dispose: () => void;
};

// Soft radial sprite used for all the glows, so we get "bloom" without a post-processing pass.
function createGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.25, "rgba(255,255,255,0.45)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

export function createBot(): Bot {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T) => {
    disposables.push(item);
    return item;
  };

  const glowTexture = track(createGlowTexture());
  const makeGlow = (color: THREE.Color, size: number, opacity = 0.8) => {
    const material = track(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const sprite = new THREE.Sprite(material);
    sprite.scale.setScalar(size);
    return sprite;
  };

  const shell = track(
    new THREE.MeshPhysicalMaterial({
      color: "#1b2433",
      metalness: 0.55,
      roughness: 0.32,
      clearcoat: 1,
      clearcoatRoughness: 0.18,
    })
  );
  const trim = track(
    new THREE.MeshStandardMaterial({ color: "#0c121c", metalness: 0.8, roughness: 0.4 })
  );
  const visorMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: "#02050a",
      metalness: 0.3,
      roughness: 0.08,
      clearcoat: 1,
    })
  );
  const cyanLight = track(new THREE.MeshBasicMaterial({ color: CYAN.clone() }));
  const amberLight = track(new THREE.MeshBasicMaterial({ color: AMBER.clone() }));

  const root = new THREE.Group();
  const float = new THREE.Group();
  const head = new THREE.Group();
  const body = new THREE.Group();
  root.add(float);
  float.add(head, body);

  // Head
  const skull = new THREE.Mesh(track(new RoundedBoxGeometry(2.4, 2, 2, 6, 0.5)), shell);
  head.add(skull);

  const visor = new THREE.Mesh(track(new RoundedBoxGeometry(2, 1.25, 0.24, 4, 0.12)), visorMaterial);
  visor.position.set(0, 0, 0.96);
  head.add(visor);

  const eyeGeometry = track(new THREE.CapsuleGeometry(0.13, 0.22, 4, 12));
  const eyes = [-0.45, 0.45].map((x) => {
    const eye = new THREE.Mesh(eyeGeometry, cyanLight);
    eye.position.set(x, 0.1, 1.1);
    const glow = makeGlow(CYAN, 1.3, 0.55);
    glow.position.set(x, 0.1, 1.15);
    head.add(eye, glow);
    return { eye, glow };
  });

  const barGeometry = track(new THREE.BoxGeometry(0.07, 0.12, 0.02));
  const mouthBars = [...Array(5)].map((_, i) => {
    const bar = new THREE.Mesh(barGeometry, cyanLight);
    bar.position.set((i - 2) * 0.13, -0.36, 1.09);
    head.add(bar);
    return bar;
  });

  const earGeometry = track(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 32));
  const earRingGeometry = track(new THREE.TorusGeometry(0.25, 0.045, 12, 40));
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(earGeometry, trim);
    ear.rotation.z = Math.PI / 2;
    ear.position.x = side * 1.25;
    const ring = new THREE.Mesh(earRingGeometry, amberLight);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = side * 1.39;
    head.add(ear, ring);
  });

  const antenna = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.05, 0.6, 12)), trim);
  antenna.position.y = 1.28;
  const beacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.12, 20, 20)), amberLight);
  beacon.position.y = 1.64;
  const beaconGlow = makeGlow(AMBER, 1, 0.7);
  beaconGlow.position.y = 1.64;
  head.add(antenna, beacon, beaconGlow);

  // Body
  const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.34, 0.42, 0.4, 24)), trim);
  neck.position.y = -1.18;
  const torso = new THREE.Mesh(track(new RoundedBoxGeometry(2.3, 1.7, 1.5, 6, 0.55)), shell);
  torso.position.y = -2.25;
  const core = new THREE.Mesh(track(new THREE.TorusGeometry(0.28, 0.05, 12, 48)), cyanLight);
  core.position.set(0, -2.15, 0.76);
  const coreDot = new THREE.Mesh(track(new THREE.SphereGeometry(0.09, 16, 16)), cyanLight);
  coreDot.position.copy(core.position);
  const coreGlow = makeGlow(CYAN, 1.4, 0.5);
  coreGlow.position.set(0, -2.15, 0.85);
  body.add(neck, torso, core, coreDot, coreGlow);

  // Halo: two orbit rings with "tool call" satellites
  const halo = new THREE.Group();
  halo.position.y = -0.2;
  const ringSpecs = [
    { radius: 1.75, color: CYAN, tilt: [1.3, 0, 0.25], opacity: 0.55 },
    { radius: 2, color: AMBER, tilt: [1.42, 0, -0.4], opacity: 0.35 },
  ];
  const satellites: { mesh: THREE.Object3D; radius: number; speed: number; offset: number }[] = [];
  ringSpecs.forEach((spec, index) => {
    const ringGroup = new THREE.Group();
    ringGroup.rotation.set(spec.tilt[0], spec.tilt[1], spec.tilt[2]);
    const ringMaterial = track(
      new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: spec.opacity,
      })
    );
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(spec.radius, 0.012, 6, 180)), ringMaterial);
    ringGroup.add(ring);
    for (let i = 0; i < 2 + index; i++) {
      const satellite = new THREE.Group();
      satellite.add(
        new THREE.Mesh(
          track(new THREE.SphereGeometry(0.07, 12, 12)),
          index ? amberLight : cyanLight
        ),
        makeGlow(spec.color, 0.6, 0.6)
      );
      ringGroup.add(satellite);
      satellites.push({
        mesh: satellite,
        radius: spec.radius,
        speed: index ? -0.35 : 0.5,
        offset: (i / (2 + index)) * Math.PI * 2,
      });
    }
    halo.add(ringGroup);
  });
  float.add(halo);

  // Background starfield
  const count = 500;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 6 + Math.random() * 10;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi) - 6;
  }
  const particleGeometry = track(new THREE.BufferGeometry());
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particleMaterial = track(
    new THREE.PointsMaterial({
      color: "#8fefff",
      size: 0.05,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  const particles = new THREE.Points(particleGeometry, particleMaterial);

  // Power drives the "boot up": lights fade in from 0 to 1 on intro.
  const power = { value: 0 };
  let nextBlink = 2;
  let blinkStart = -1;
  let doubleBlink = false;
  let excitedUntil = 0;
  let elapsedNow = 0;
  // Excitement eases in fast and out slowly instead of switching on/off.
  let excitement = 0;
  // Small hop when poked, driven by a spring.
  let hop = 0;
  let hopVel = 0;
  // Accumulated phases, so speed changes never make parts jump.
  let satPhase = 0;
  let mouthPhase = 0;

  const smoothstep = (t: number) => t * t * (3 - 2 * t);
  // 0 = open, 1 = closed: 60ms to close, 100ms to open.
  const blinkAmount = (t: number) =>
    t < 0.06 ? smoothstep(t / 0.06) : t < 0.16 ? 1 - smoothstep((t - 0.06) / 0.1) : 0;

  const update = (elapsed: number, delta: number, mouse: { x: number; y: number }) => {
    elapsedNow = elapsed;
    const p = power.value;

    const target = elapsed < excitedUntil ? 1 : 0;
    const rate = target > excitement ? 1e-6 : 0.02;
    excitement += (target - excitement) * (1 - Math.pow(rate, delta));
    const e = smoothstep(Math.min(Math.max(excitement, 0), 1));

    hopVel += (-120 * hop - 9 * hopVel) * delta;
    hop += hopVel * delta;
    const squash = Math.max(-0.04, Math.min(0.04, hopVel * 0.015));

    float.position.y = Math.sin(elapsed * 1.3) * 0.08 + hop;
    float.rotation.z = Math.sin(elapsed * 0.9) * 0.02;
    float.scale.set(1 - squash * 0.5, 1 + squash, 1 - squash * 0.5);

    const damping = 1 - Math.pow(0.001, delta);
    head.rotation.y += (mouse.x * 0.55 - head.rotation.y) * damping;
    head.rotation.x += (-mouse.y * 0.3 - head.rotation.x) * damping;
    body.rotation.y += (mouse.x * 0.15 - body.rotation.y) * damping;

    // Eased blink every few seconds, occasionally a double blink.
    if (blinkStart < 0 && elapsed > nextBlink) blinkStart = elapsed;
    let closed = 0;
    if (blinkStart >= 0) {
      const t = elapsed - blinkStart;
      closed = blinkAmount(t);
      if (t > 0.16) {
        blinkStart = -1;
        if (!doubleBlink && Math.random() < 0.2) {
          doubleBlink = true;
          nextBlink = elapsed + 0.12;
        } else {
          doubleBlink = false;
          nextBlink = elapsed + 2.5 + Math.random() * 3;
        }
      }
    }
    const eyeOpen = 1 - 0.88 * closed;
    eyes.forEach(({ eye, glow }) => {
      eye.scale.set(1 + 0.25 * e, THREE.MathUtils.lerp(eyeOpen, 0.4, e), 1);
      glow.material.opacity = 0.55 * p;
    });
    cyanLight.color.copy(CYAN).multiplyScalar(0.15 + 0.85 * p);
    amberLight.color.copy(AMBER).multiplyScalar(0.15 + 0.85 * p);

    const talking = voiceState.speaking;
    // Each spoken word kicks the mouth open, then it relaxes.
    const wordKick = Math.max(0, 1 - (performance.now() / 1000 - voiceState.lastWordAt) * 5);
    mouthPhase += delta * THREE.MathUtils.lerp(talking ? 11 : 4, 14, e);
    const amplitude = THREE.MathUtils.lerp(talking ? 1.6 + wordKick * 1.6 : 1.2, 2.6, e);
    mouthBars.forEach((bar, i) => {
      const wave = Math.abs(Math.sin(mouthPhase + i * 1.3));
      bar.scale.y = 0.4 + wave * amplitude * p;
    });
    if (talking) head.rotation.x += Math.sin(elapsed * 5) * 0.004;

    const pulse = 0.6 + Math.sin(elapsed * 3) * 0.3;
    beaconGlow.material.opacity = pulse * p;
    coreGlow.material.opacity = (0.35 + pulse * 0.3) * p;

    halo.rotation.y += delta * (0.25 + 1.35 * e);
    satPhase += delta * (1 + 2 * e);
    satellites.forEach((s) => {
      const angle = satPhase * s.speed + s.offset;
      s.mesh.position.set(Math.cos(angle) * s.radius, Math.sin(angle) * s.radius, 0);
    });

    particles.rotation.y += delta * 0.02;
    particleMaterial.opacity = 0.7 * p;
  };

  const excite = () => {
    excitedUntil = elapsedNow + 1;
    hopVel = Math.max(hopVel, 3);
  };

  const dispose = () => disposables.forEach((item) => item.dispose());

  return { root, head, halo, particles, power, update, excite, dispose };
}
