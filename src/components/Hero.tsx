import { lazy, Suspense, useEffect, useState } from "react";
import { TbArrowDownRight, TbFileCv } from "react-icons/tb";
import { PROFILE, ROLES } from "../data";
import NeuralField from "./NeuralField";
import "../styles/Hero.css";

// Three.js is heavy; load the avatar after the hero text has painted.
const Avatar = lazy(() => import("./Avatar"));

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const RoleCycler = () => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (reduceMotion()) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % ROLES.length), 2600);
    return () => clearInterval(timer);
  }, []);
  return (
    <span className="role-cycler" aria-live="polite">
      <span key={index}>{ROLES[index]}</span>
    </span>
  );
};

const Hero = () => (
  <section className="hero" id="top">
    <NeuralField />
    <div className="hero-inner container">
      <div className="hero-copy">
        <p className="hero-status mono">
          <i className="pulse-dot"></i> available · {PROFILE.location} · open to relocation
        </p>
        <h1>
          Bharat
          <br />
          <span>Patidar</span>
        </h1>
        <p className="hero-role">
          <RoleCycler />
        </p>
        <p className="hero-lede">
          I build LLM applications and AI agents, then prove they work with
          evaluation pipelines that gate every release.
        </p>
        <div className="hero-cta">
          <a href="#work" className="btn btn-primary">
            See my work <TbArrowDownRight />
          </a>
          <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="btn btn-ghost">
            <TbFileCv /> Resume
          </a>
        </div>
      </div>
      <div className="avatar-slot">
        <Suspense fallback={null}>
          <Avatar />
        </Suspense>
      </div>
    </div>
    <a href="#about" className="hero-scroll mono" aria-label="Scroll to about">
      scroll <span></span>
    </a>
  </section>
);

export default Hero;
