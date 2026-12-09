import { useEffect, useState } from "react";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import About from "./components/About";
import Experience from "./components/Experience";
import Work from "./components/Work";
import Stack from "./components/Stack";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import CommandPalette from "./components/CommandPalette";
import Preloader, { shouldBoot } from "./components/Preloader";

// Fades sections in the first time they scroll into view. Uses an attribute rather
// than a class so React re-rendering an element's className can't un-reveal it.
const useReveal = (ready: boolean) => {
  useEffect(() => {
    if (!ready) return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-revealed", "");
          observer.unobserve(entry.target);
        }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ready]);
};

const App = () => {
  const [paletteOpen, setPaletteOpen] = useState(false);
  // Boot trace on the first visit of a session. The page mounts as the loader slides
  // away so the hero's intro (avatar glow, greeting) plays in view, not underneath it.
  const [booting, setBooting] = useState(shouldBoot);
  const [revealed, setRevealed] = useState(() => !shouldBoot());
  useReveal(revealed);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {revealed && (
        <>
          <Nav onOpenPalette={() => setPaletteOpen(true)} />
          <main>
            <Hero />
            <About />
            <Experience />
            <Work />
            <Stack />
            <Contact />
          </main>
          <Footer />
          <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
        </>
      )}
      {booting && <Preloader onReveal={() => setRevealed(true)} onDone={() => setBooting(false)} />}
    </>
  );
};

export default App;
