import { useEffect, useMemo, useRef, useState } from "react";
import type { IconType } from "react-icons";
import {
  TbArrowRight,
  TbBrandGithub,
  TbBrandLinkedin,
  TbCopy,
  TbFileCv,
  TbHash,
  TbMail,
} from "react-icons/tb";
import { PROFILE, SECTIONS } from "../data";
import "../styles/CommandPalette.css";

type Command = { id: string; label: string; hint: string; icon: IconType; run: () => void };
type Props = { open: boolean; onClose: () => void };

const goTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

const CommandPalette = ({ open, onClose }: Props) => {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [toast, setToast] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const commands = useMemo<Command[]>(
    () => [
      ...SECTIONS.map(({ id, label }) => ({
        id,
        label: `Go to ${label}`,
        hint: "navigate",
        icon: TbHash,
        run: () => goTo(id),
      })),
      {
        id: "copy-email",
        label: "Copy email address",
        hint: PROFILE.email,
        icon: TbCopy,
        run: () => {
          navigator.clipboard?.writeText(PROFILE.email);
          setToast("email copied");
        },
      },
      {
        id: "mail",
        label: "Send an email",
        hint: "mailto",
        icon: TbMail,
        run: () => (window.location.href = `mailto:${PROFILE.email}`),
      },
      {
        id: "github",
        label: "Open GitHub",
        hint: "external",
        icon: TbBrandGithub,
        run: () => window.open(PROFILE.github, "_blank", "noopener"),
      },
      {
        id: "linkedin",
        label: "Open LinkedIn",
        hint: "external",
        icon: TbBrandLinkedin,
        run: () => window.open(PROFILE.linkedin, "_blank", "noopener"),
      },
      {
        id: "resume",
        label: "Open resume",
        hint: "pdf",
        icon: TbFileCv,
        run: () => window.open(PROFILE.resume, "_blank", "noopener"),
      },
    ],
    []
  );

  const results = commands.filter((c) =>
    `${c.label} ${c.hint}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setSelected(0);
    requestAnimationFrame(() => inputRef.current?.focus());
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 1800);
    return () => clearTimeout(timer);
  }, [toast]);

  const execute = (command: Command | undefined) => {
    if (!command) return;
    onClose();
    command.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelected((s) => (s + 1) % Math.max(results.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelected((s) => (s - 1 + results.length) % Math.max(results.length, 1));
    } else if (e.key === "Enter") execute(results[selected]);
  };

  return (
    <>
      {open && (
        <div className="palette-backdrop" onMouseDown={onClose}>
          <div
            className="palette"
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            onMouseDown={(e) => e.stopPropagation()}
            onKeyDown={onKeyDown}
          >
            <div className="palette-input mono">
              <span>~$</span>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelected(0);
                }}
                placeholder="type a command or search…"
                aria-label="Search commands"
              />
              <kbd>esc</kbd>
            </div>
            <ul className="palette-list" role="listbox">
              {results.length === 0 && <li className="palette-empty mono">command not found</li>}
              {results.map((command, index) => {
                const Icon = command.icon;
                return (
                  <li
                    key={command.id}
                    role="option"
                    aria-selected={index === selected}
                    className={index === selected ? "selected" : ""}
                    onMouseEnter={() => setSelected(index)}
                    onClick={() => execute(command)}
                  >
                    <Icon className="palette-icon" />
                    <span>{command.label}</span>
                    <small className="mono">{command.hint}</small>
                    <TbArrowRight className="palette-go" />
                  </li>
                );
              })}
            </ul>
            <div className="palette-foot mono">
              <span>↑↓ move</span>
              <span>↵ run</span>
              <span>esc close</span>
            </div>
          </div>
        </div>
      )}
      <div className={`palette-toast mono ${toast ? "show" : ""}`} role="status">
        ✓ {toast}
      </div>
    </>
  );
};

export default CommandPalette;
