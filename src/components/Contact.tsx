import { useState } from "react";
import { TbArrowUpRight, TbCheck, TbCopy } from "react-icons/tb";
import { PROFILE } from "../data";
import "../styles/Contact.css";

const Contact = () => {
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <section className="section contact" id="contact">
      <div className="container">
        <div className="contact-panel card" data-reveal>
          <p className="contact-kicker mono">
            <span>05</span> $ ./start-conversation.sh
          </p>
          <h2>
            Got an idea worth <em>shipping?</em>
          </h2>
          <a href={`mailto:${PROFILE.email}`} className="contact-email">
            {PROFILE.email}
            <TbArrowUpRight />
          </a>

          <div className="contact-grid">
            <div>
              <h4 className="mono">elsewhere</h4>
              <a href={PROFILE.github} target="_blank" rel="noreferrer" className="contact-link">
                GitHub <TbArrowUpRight />
              </a>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="contact-link">
                LinkedIn <TbArrowUpRight />
              </a>
              <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="contact-link">
                Resume <TbArrowUpRight />
              </a>
            </div>
            <div>
              <h4 className="mono">location</h4>
              <p>{PROFILE.location}, open to relocation</p>
            </div>
            <div>
              <h4 className="mono">status</h4>
              <p className="contact-status">
                <i className="pulse-dot"></i>Open to new opportunities
              </p>
              <button className="contact-copy mono" onClick={copyEmail}>
                {copied ? (
                  <>
                    copied <TbCheck />
                  </>
                ) : (
                  <>
                    copy email <TbCopy />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
