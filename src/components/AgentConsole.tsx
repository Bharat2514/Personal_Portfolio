import { useEffect, useState } from "react";
import { TRACE } from "../data";
import "../styles/AgentConsole.css";

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Replays a mock agent run line by line, pauses on the result, then loops.
const AgentConsole = () => {
  const [shown, setShown] = useState(() => (reduceMotion() ? TRACE.length : 0));
  const [run, setRun] = useState(1);

  useEffect(() => {
    if (reduceMotion()) return;
    const done = shown >= TRACE.length;
    const timer = window.setTimeout(
      () => {
        if (done) {
          setShown(0);
          setRun((r) => r + 1);
        } else setShown((s) => s + 1);
      },
      done ? 4200 : shown === 0 ? 700 : 620
    );
    return () => clearTimeout(timer);
  }, [shown]);

  const finished = shown >= TRACE.length;

  return (
    <div className="console card" aria-label="Example agent run">
      <div className="console-bar">
        <div className="window-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <p className="mono">agent-run #{String(run).padStart(3, "0")}</p>
        <span className={`console-state mono ${finished ? "pass" : ""}`}>
          {finished ? "● passed" : "● running"}
        </span>
      </div>
      <ol className="console-body mono">
        {TRACE.slice(0, shown).map((line, index) => (
          <li key={`${run}-${index}`} className={`trace-${line.kind}`}>
            {line.text}
          </li>
        ))}
        {!finished && (
          <li className="console-caret">
            <i></i>
          </li>
        )}
      </ol>
      <div className="console-progress">
        <div style={{ transform: `scaleX(${shown / TRACE.length})` }}></div>
      </div>
    </div>
  );
};

export default AgentConsole;
