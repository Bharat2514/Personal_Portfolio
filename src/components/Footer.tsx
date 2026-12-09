import { useEffect, useRef, useState } from "react";
import { TbArrowUp } from "react-icons/tb";
import { PROFILE } from "../data";
import "../styles/Footer.css";

const COMMAND = 'echo "thanks for scrolling this far"';
const OUTPUT = "thanks for scrolling this far";

const getIstTime = () =>
  new Date().toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

const Footer = () => {
  const footerRef = useRef<HTMLElement>(null);
  const [time, setTime] = useState(getIstTime);
  const [typed, setTyped] = useState("");

  useEffect(() => {
    const interval = window.setInterval(() => setTime(getIstTime()), 15000);
    return () => clearInterval(interval);
  }, []);

  // Types the prompt command once the footer scrolls into view.
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    let typeTimer: number | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setTyped(COMMAND);
          return;
        }
        let i = 0;
        typeTimer = window.setInterval(() => {
          i++;
          setTyped(COMMAND.slice(0, i));
          if (i >= COMMAND.length) clearInterval(typeTimer);
        }, 45);
      },
      { threshold: 0.4 }
    );
    observer.observe(footer);
    return () => {
      observer.disconnect();
      clearInterval(typeTimer);
    };
  }, []);

  return (
    <footer className="footer" ref={footerRef}>
      <div className="footer-inner container">
        <div className="footer-terminal mono">
          <div className="footer-terminal-bar">
            <div className="window-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <p>bharat@portfolio: ~</p>
          </div>
          <p className="footer-line">
            <span className="footer-prompt">bharat@portfolio:~$</span> {typed}
            <i className="footer-caret"></i>
          </p>
          {typed === COMMAND && <p className="footer-output">{OUTPUT}</p>}
        </div>

        <div className="footer-status mono">
          <span className="footer-status-item">
            <i className="pulse-dot"></i>
            {PROFILE.location.split(",")[0]} · {time} IST
          </span>
          <span className="footer-status-item">© 2026 {PROFILE.name}</span>
          <span className="footer-status-item">designed &amp; built by me</span>
          <a href="#top" className="footer-top" aria-label="Back to top">
            cd ~ <TbArrowUp />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
