import { useEffect, useRef, useState } from "react";
import { PROJECTS } from "../data";
import "../styles/Preloader.css";

// Shown once per tab session; repeat visits go straight to the page.
const BOOT_KEY = "bharat.boot-seen";
export const shouldBoot = () => {
  try {
    return !window.sessionStorage.getItem(BOOT_KEY);
  } catch {
    return true;
  }
};
const markBooted = () => {
  try {
    window.sessionStorage.setItem(BOOT_KEY, "1");
  } catch {
    /* private mode: boot again next time, no harm */
  }
};

const MIN_SHOW = 1200; // never flash for less than this
const HARD_CAP = 4000; // never hold the page longer than this
const LINE_GAP = 260; // pacing between lines so the trace reads like a run
const READY_HOLD = 1000; // auto-dismiss after "ready" unless the user does it first

type Kind = "user" | "plan" | "tool" | "eval" | "done";
type Status = "run" | "ok" | "warn";
type Line = { kind: Kind; text: string; status?: Status; ms?: number };

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
// "ok" if the task settles before the cap, "warn" if the cap fires first. Never throws.
const within = (task: Promise<unknown>, cap: number): Promise<Status> =>
  Promise.race([
    task.then<Status, Status>(() => "ok", () => "warn"),
    wait(Math.max(cap, 0)).then<Status>(() => "warn"),
  ]);
const preloadImages = (urls: string[]) =>
  Promise.all(
    urls.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = img.onerror = () => resolve();
          img.src = src;
        })
    )
  );

// Each step prints a tool_call line and resolves against something that is really loading.
const STEPS: { text: string; cap: number; run: () => Promise<unknown> }[] = [
  {
    text: 'tool_call fonts.load("Space Grotesk", "JetBrains Mono")',
    cap: 1500,
    run: () => (document.fonts ? document.fonts.ready : Promise.resolve()),
  },
  {
    // Same chunk Hero lazy-loads, so the avatar mounts instantly once the page shows.
    text: "tool_call avatar.compile(engine=three.js, env=procedural)",
    cap: 2600,
    run: () => import("./Avatar"),
  },
  {
    text: `tool_call cache.warm(projects, n=${Math.min(PROJECTS.length, 3)})`,
    cap: 1200,
    run: () => preloadImages(PROJECTS.slice(0, 3).map((p) => p.image)),
  },
];

type Props = {
  onReveal: () => void; // the page should mount now (loader is sliding away)
  onDone: () => void; // loader can unmount
};

const Preloader = ({ onReveal, onDone }: Props) => {
  const [lines, setLines] = useState<Line[]>([]);
  const [phase, setPhase] = useState<"boot" | "ready" | "exit">("boot");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const exitRef = useRef<() => void>(() => {});
  const reduce = useRef(false);

  // Lock scrolling underneath while the loader owns the screen.
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    reduce.current = reduceMotion();
    const gap = reduce.current ? 0 : LINE_GAP;
    const start = performance.now();
    const deadline = start + HARD_CAP;
    const push = (line: Line) => alive && setLines((prev) => [...prev, line]);
    const settle = (index: number, status: Status, ms: number) =>
      alive &&
      setLines((prev) => prev.map((line, i) => (i === index ? { ...line, status, ms } : line)));

    const exit = () => {
      if (!alive || phaseRef.current === "exit") return;
      alive = false;
      markBooted();
      setPhase("exit");
      onReveal();
      window.setTimeout(onDone, reduce.current ? 320 : 720);
    };
    exitRef.current = exit;

    const run = async () => {
      push({ kind: "user", text: "user: wake up, bharat" });
      await wait(gap * 1.6);
      if (!alive) return;
      push({ kind: "plan", text: "plan → load_fonts · compile_avatar · warm_cache · verify" });
      await wait(gap);

      const results: Status[] = [];
      for (const step of STEPS) {
        if (!alive) return;
        const index = 2 + results.length;
        const t0 = performance.now();
        push({ kind: "tool", text: step.text, status: "run" });
        const cap = Math.min(step.cap, deadline - performance.now());
        // Time the real task only; the pacing gap is cosmetic and must not inflate it.
        let ms = 0;
        const timed = within(step.run(), cap).then((status) => {
          ms = Math.round(performance.now() - t0);
          return status;
        });
        const [status] = await Promise.all([timed, wait(gap)]);
        results.push(status);
        settle(index, status, ms);
      }
      if (!alive) return;

      const mark = (s: Status) => (s === "ok" ? "✓" : "~");
      const boot = ((performance.now() - start) / 1000).toFixed(1);
      await wait(gap);
      push({
        kind: "eval",
        text: `eval fonts ${mark(results[0])} · avatar ${mark(results[1])} · cache ${mark(results[2])} · boot ${boot} s`,
      });
      await wait(Math.max(gap, start + MIN_SHOW - performance.now()));
      if (!alive) return;

      const touch = window.matchMedia("(pointer: coarse)").matches;
      push({ kind: "done", text: `agent READY › ${touch ? "tap" : "press any key"} to continue` });
      setPhase("ready");
      await wait(reduce.current ? 150 : READY_HOLD);
      exit();
    };

    run();
    // Safety net: whatever happens, the page is reachable after the hard cap.
    const cap = window.setTimeout(exit, HARD_CAP + 400);
    return () => {
      alive = false;
      clearTimeout(cap);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Once ready, any key or tap dismisses early.
  useEffect(() => {
    if (phase !== "ready") return;
    const go = () => exitRef.current();
    window.addEventListener("keydown", go);
    window.addEventListener("pointerdown", go);
    return () => {
      window.removeEventListener("keydown", go);
      window.removeEventListener("pointerdown", go);
    };
  }, [phase]);

  const total = STEPS.length + 3;
  const done = lines.filter((l) => l.status !== "run").length;

  return (
    <div
      className={`boot ${phase === "exit" ? "boot-exit" : ""}`}
      role="status"
      aria-live="polite"
      aria-busy={phase === "boot"}
      aria-label="Loading portfolio"
    >
      <div className="boot-term card">
        <div className="boot-bar">
          <div className="window-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <p className="mono">bharat.agent · boot</p>
          <span className={`boot-state mono ${phase !== "boot" ? "pass" : ""}`}>
            {phase === "boot" ? "● booting" : "● ready"}
          </span>
        </div>
        <ol className="boot-body mono">
          {lines.map((line, index) => (
            <li key={index} className={`boot-${line.kind} ${line.status ? `is-${line.status}` : ""}`}>
              {line.text}
              {line.status && line.status !== "run" && (
                <span className="boot-ms">
                  {" "}
                  ↳ {line.status === "ok" ? "ok" : "timeout, continuing"} · {line.ms} ms
                </span>
              )}
            </li>
          ))}
          {phase === "boot" && (
            <li className="boot-caret" aria-hidden="true">
              <i></i>
            </li>
          )}
        </ol>
        <div className="boot-progress">
          <div style={{ transform: `scaleX(${Math.min(done / total, 1)})` }}></div>
        </div>
      </div>
      <button type="button" className="boot-skip mono" onClick={() => exitRef.current()}>
        skip ›
      </button>
    </div>
  );
};

export default Preloader;
