import { useEffect, useRef } from "react";
import { STACK } from "../data";
import "../styles/Stack.css";

const Stack = () => {
  const stageRef = useRef<HTMLDivElement>(null);

  // Only spin the orbits while they are on screen.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(
      ([entry]) => stage.classList.toggle("orbit-active", entry.isIntersecting),
      { rootMargin: "100px" }
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="section" id="stack">
      <div className="container">
        <div className="section-head" data-reveal>
          <span className="mono">04</span>
          <h2>
            The <em>stack</em>
          </h2>
        </div>

        <div className="orbit" data-reveal>
          <div className="orbit-stage" ref={stageRef}>
            <div className="orbit-core">
              <span>AI / LLM</span>
              <small>Engineer</small>
            </div>
            {STACK.map((ring, ringIndex) => (
              <div
                className={`orbit-ring ${ringIndex % 2 ? "orbit-reverse" : ""}`}
                key={ring.key}
                style={
                  {
                    "--ring-size": ring.size,
                    "--duration": `${ring.duration}s`,
                  } as React.CSSProperties
                }
              >
                {ring.items.map((tech, index) => {
                  const Icon = tech.icon;
                  const angle = (360 / ring.items.length) * index + ringIndex * 25;
                  return (
                    <div
                      className="orbit-slot"
                      key={tech.name}
                      style={{ "--angle": `${angle}deg` } as React.CSSProperties}
                    >
                      <div
                        className="orbit-chip"
                        style={{ "--brand": tech.color } as React.CSSProperties}
                      >
                        <Icon />
                        <span>{tech.name}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="orbit-legend mono">
            {STACK.map((ring, index) => (
              <div key={ring.key}>
                <b>0{index + 1}</b> {ring.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Stack;
