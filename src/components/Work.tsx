import { TbArrowUpRight, TbBrandGithub, TbLock } from "react-icons/tb";
import { PROJECTS } from "../data";
import "../styles/Work.css";

const Work = () => (
  <section className="section" id="work">
    <div className="container">
      <div className="section-head" data-reveal>
        <span className="mono">03</span>
        <h2>
          My <em>work</em>
        </h2>
      </div>

      <ul className="projects">
        {PROJECTS.map((project, index) => (
          <li
            key={project.name}
            className="project"
            data-reveal
            style={{ "--delay": `${index * 0.07}s` } as React.CSSProperties}
          >
            <span className="project-index mono">/{String(index + 1).padStart(2, "0")}</span>
            <div className="project-main">
              <h3>{project.name}</h3>
              <p className="project-category mono">{project.category}</p>
              {project.repo && (
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="project-link mono"
                  aria-label={`${project.name} source code on GitHub`}
                >
                  <TbBrandGithub /> view code <TbArrowUpRight />
                </a>
              )}
              {project.nda && (
                <span className="project-nda mono" title="Built at Ethara.AI; code and data are under NDA">
                  <TbLock /> under NDA
                </span>
              )}
            </div>
            <div className="project-detail">
              <p>{project.detail}</p>
              <div className="project-tools">
                {project.tools.map((tool) => (
                  <span className="tag" key={tool}>
                    {tool}
                  </span>
                ))}
              </div>
            </div>
            <div className="project-thumb">
              <img src={project.image} alt={`${project.name} preview`} loading="lazy" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default Work;
