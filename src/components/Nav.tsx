import { useEffect, useState } from "react";
import { TbBrandGithub, TbCommand, TbFileCv } from "react-icons/tb";
import { PROFILE, SECTIONS } from "../data";
import "../styles/Nav.css";

type Props = { onOpenPalette: () => void };

const Nav = ({ onOpenPalette }: Props) => {
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Highlight the section occupying the middle band of the viewport.
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <header className={`nav ${scrolled ? "nav-scrolled" : ""}`}>
      <div className="nav-inner container">
        <a href="#top" className="nav-logo mono" aria-label="Back to top">
          BP<span>_</span>
        </a>
        <nav className="nav-links mono" aria-label="Sections">
          {SECTIONS.map(({ id, label }, index) => (
            <a key={id} href={`#${id}`} className={active === id ? "active" : ""}>
              <span>0{index + 1}</span>
              {label}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="nav-resume mono"
            aria-label="GitHub profile"
          >
            <TbBrandGithub /> <span className="nav-label">github</span>
          </a>
          <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="nav-resume mono">
            <TbFileCv /> resume
          </a>
          <button className="nav-palette mono" onClick={onOpenPalette} aria-label="Open command menu">
            <TbCommand className="nav-palette-icon" />
            <kbd>{isMac ? "⌘" : "Ctrl"} K</kbd>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Nav;
