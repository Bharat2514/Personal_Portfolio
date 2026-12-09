import { EXPERIENCE } from "../data";
import "../styles/Experience.css";

const Experience = () => (
  <section className="section" id="experience">
    <div className="container">
      <div className="section-head" data-reveal>
        <span className="mono">02</span>
        <h2>
          Experience &amp; <em>Education</em>
        </h2>
      </div>

      <div className="gitlog card" data-reveal>
        <div className="gitlog-bar mono">
          <span className="gitlog-prompt">~/career</span> $ git log --graph --oneline
        </div>
        <ol className="gitlog-list">
          {EXPERIENCE.map((entry, index) => (
            <li
              key={entry.hash}
              className={`commit ${entry.head ? "commit-head" : ""}`}
              data-reveal
              style={{ "--delay": `${0.15 + index * 0.12}s` } as React.CSSProperties}
            >
              <div className="commit-graph" aria-hidden="true">
                <span className="commit-node"></span>
              </div>
              <div className="commit-body">
                <p className="commit-meta mono">
                  <span className="commit-hash">{entry.hash}</span>
                  {entry.head && <span className="commit-ref">HEAD → main</span>}
                  <span className="commit-when">{entry.when}</span>
                </p>
                <h3>
                  {entry.title} <span>@ {entry.org}</span>
                </h3>
                <p className="commit-text">{entry.body}</p>
              </div>
            </li>
          ))}
          <li className="commit commit-root" aria-hidden="true">
            <div className="commit-graph">
              <span className="commit-node"></span>
            </div>
            <p className="commit-meta mono">
              <span className="commit-hash">0000000</span> initial commit: hello, world
            </p>
          </li>
        </ol>
      </div>
    </div>
  </section>
);

export default Experience;
