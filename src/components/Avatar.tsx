import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { HiSpeakerWave, HiSpeakerXMark } from "react-icons/hi2";
import { createBot } from "../avatar/bot";
import {
  getCaption,
  isSpeechSupported,
  isVoiceEnabled,
  setVoiceEnabled,
  speak,
  subscribe,
} from "../avatar/narrator";
import "../styles/Avatar.css";

const easeOutBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

// The talking 3D bot. Lives in the hero, then docks to the bottom-right corner
// once the hero scrolls away so it can keep narrating the page.
const Avatar = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const [docked, setDocked] = useState(false);
  const dockedRef = useRef(false);
  dockedRef.current = docked;
  // Where the avatar was on screen just before it docked/undocked (for the FLIP animation).
  const fromRect = useRef<DOMRect | null>(null);
  // The caption hides while the avatar flies, and only switches position once hidden.
  const [captionMoving, setCaptionMoving] = useState(false);
  const [captionDocked, setCaptionDocked] = useState(false);

  const caption = useSyncExternalStore(subscribe, getCaption);
  const voiceOn = useSyncExternalStore(subscribe, isVoiceEnabled);
  const sentence = caption?.sentences[caption.active];

  // Dock once most of the hero slot has scrolled out of view. Two thresholds
  // (hysteresis) so stopping near the boundary can't make it flicker.
  useEffect(() => {
    const slot = rootRef.current?.parentElement;
    if (!slot) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const ratio = entry.intersectionRatio;
        const next = dockedRef.current ? ratio < 0.7 : ratio < 0.45;
        if (next === dockedRef.current) return;
        if (rootRef.current) fromRect.current = rootRef.current.getBoundingClientRect();
        dockedRef.current = next;
        setDocked(next);
      },
      { threshold: [0, 0.45, 0.7, 1] }
    );
    observer.observe(slot);
    return () => observer.disconnect();
  }, []);

  // FLIP: after the layout switches, animate from the old box to the new one.
  useLayoutEffect(() => {
    const el = rootRef.current;
    const from = fromRect.current;
    fromRect.current = null;
    if (!el || !from) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = el.getBoundingClientRect();
    if (!to.width || !to.height) return;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    // Uniform scale so the canvas never stretches.
    const scale = Math.min(from.width / to.width, from.height / to.height);
    el.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
        { transform: "none" },
      ],
      { duration: 650, easing: "cubic-bezier(0.2, 0.8, 0.2, 1.1)" }
    );
  }, [docked]);

  // Hide the caption, move it while it's invisible, then let it come back.
  useEffect(() => {
    if (docked === captionDocked) return;
    setCaptionMoving(true);
    const swap = window.setTimeout(() => setCaptionDocked(docked), 220);
    const done = window.setTimeout(() => setCaptionMoving(false), 700);
    return () => {
      clearTimeout(swap);
      clearTimeout(done);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docked]);

  // Narrate sections as they come into view, the same beats as before.
  useEffect(() => {
    const greet = window.setTimeout(() => speak("greeting"), 2300);
    const triggers: [string, "about" | "whatIDo"][] = [
      ["#about .section-head", "about"],
      ["#about .bento-skill", "whatIDo"],
    ];
    const observers = triggers.map(([selector, line]) => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          speak(line);
        },
        { rootMargin: "0px 0px -35% 0px" }
      );
      const el = document.querySelector(selector);
      if (el) observer.observe(el);
      return observer;
    });
    return () => {
      clearTimeout(greet);
      observers.forEach((o) => o.disconnect());
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    camera.position.set(0, 0.2, 16);

    // Procedural studio reflections, generated once on the GPU (no HDR download).
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    scene.environment = envTexture;
    scene.environmentIntensity = 0.15;
    const key = new THREE.DirectionalLight("#ffffff", 0);
    key.position.set(3, 5, 6);
    const rim = new THREE.DirectionalLight("#38e8ff", 0);
    rim.position.set(-5, 2, -4);
    const warm = new THREE.PointLight("#ffb547", 0, 12, 2);
    warm.position.set(2.5, 2, 2);
    scene.add(key, rim, warm);

    const bot = createBot();
    bot.root.position.y = 0.4;
    scene.add(bot.root, bot.particles);

    // Full body in the hero; a head-and-shoulders close-up when docked.
    let heroZ = 16;
    const resize = () => {
      // clientWidth/Height ignore transforms, so the dock-in scale animation can't shrink the canvas.
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      // Keep the whole bot in frame when the stage is narrower than it is tall.
      heroZ = camera.aspect < 0.8 ? 16 / Math.max(camera.aspect / 0.8, 0.6) : 16;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    resize();

    // Head follows the cursor relative to wherever the bot is on screen.
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.4;
      pointer.x = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth / 2)));
      pointer.y = Math.max(-1, Math.min(1, -(e.clientY - cy) / (window.innerHeight / 2)));
    };
    window.addEventListener("pointermove", onPointerMove);

    const onPoke = () => bot.excite();
    stage.addEventListener("pointerenter", onPoke);
    stage.addEventListener("click", onPoke);

    let visible = true;
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    visibilityObserver.observe(stage);

    const antenna = new THREE.Vector3();
    const clock = new THREE.Clock();
    const bootAt = 0.9; // seconds before the lights come up
    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.elapsedTime;
      if (!visible) return;

      // Boot-up: power the lights and pop the bot into place.
      const boot = Math.min(Math.max((elapsed - bootAt) / 1.6, 0), 1);
      const ease = 1 - Math.pow(1 - boot, 3);
      bot.power.value = ease;
      scene.environmentIntensity = 0.15 + 0.75 * ease;
      key.intensity = 1.4 * ease;
      rim.intensity = 4 * ease;
      warm.intensity = 6 * ease;
      bot.root.scale.setScalar(0.85 + 0.15 * (boot > 0 ? easeOutBack(boot) : 0));

      const docked = dockedRef.current;
      const follow = 1 - Math.pow(0.0005, delta);
      camera.position.z += ((docked ? 9.5 : heroZ) - camera.position.z) * follow;
      camera.position.y += ((docked ? -0.2 : 0.2) - camera.position.y) * follow;

      bot.update(elapsed, delta, pointer);
      renderer.render(scene, camera);

      // Anchor the speech bubble just above the antenna while in the hero.
      const captionEl = captionRef.current;
      if (captionEl && !dockedRef.current && window.innerWidth > 980) {
        bot.head.localToWorld(antenna.set(0, 1.9, 0));
        antenna.project(camera);
        const bounds = renderer.domElement.getBoundingClientRect();
        const x = bounds.left + ((antenna.x + 1) / 2) * bounds.width;
        const y = bounds.top + ((1 - antenna.y) / 2) * bounds.height;
        captionEl.style.setProperty("--caption-x", `${Math.min(Math.max(x, 190), window.innerWidth - 190)}px`);
        captionEl.style.setProperty("--caption-y", `${Math.max(y, 190)}px`);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerenter", onPoke);
      stage.removeEventListener("click", onPoke);
      bot.dispose();
      envTexture.dispose();
      renderer.dispose();
      stage.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div ref={rootRef} className={`avatar ${docked ? "avatar-docked" : ""}`}>
      <div className="avatar-glow" aria-hidden="true"></div>
      <div
        ref={stageRef}
        className="avatar-stage"
        role="img"
        aria-label="3D robot avatar of Bharat"
      ></div>
      {isSpeechSupported() && (
        <button
          className={`voice-toggle mono ${voiceOn ? "voice-on" : ""}`}
          onClick={() => setVoiceEnabled(!voiceOn)}
          aria-pressed={voiceOn}
          aria-label={voiceOn ? "Mute voice" : "Unmute voice"}
        >
          {voiceOn ? <HiSpeakerWave /> : <HiSpeakerXMark />}
          <span>{voiceOn ? "voice on" : "voice off"}</span>
        </button>
      )}
      <div
        ref={captionRef}
        className={`avatar-caption ${sentence && !captionMoving ? "show" : ""} ${
          captionMoving ? "caption-moving" : ""
        } ${captionDocked ? "caption-docked" : ""}`}
        aria-live="polite"
      >
        <span className="avatar-caption-name mono">
          <i></i> bharat
        </span>
        <p key={sentence}>{sentence}</p>
      </div>
    </div>
  );
};

export default Avatar;
