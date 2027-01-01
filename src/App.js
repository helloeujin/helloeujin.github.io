import About from "./About";
import "./css/App.scss";
import Footer from "./Footer";
import More from "./More";
import Portfolio from "./Portfolio";
import ReactGA from "react-ga";
import { useEffect, useRef, useState } from "react";
import { RoughNotation } from "react-rough-notation";
import { HIGHLIGHT_COLOR, MARKER_COLOR, prefersReducedMotion } from "./shared";

// On narrow screens the links and Contact fold into a menu behind a
// hamburger button; on wider screens the button is hidden and the menu
// is always shown in the bar.
const Nav = () => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    // Leaving the mobile layout with the menu open would leave it stuck open.
    const wide = window.matchMedia("(min-width: 601px)");
    const onWide = (e) => e.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <header className={open ? "nav is-open" : "nav"}>
      <div className="nav-inner">
        <a className="nav-name" href="#top" onClick={close}>
          Youjin Shin
        </a>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="nav-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>
        <div className="nav-menu" id="nav-menu">
          <nav className="nav-links" aria-label="Sections">
            <a href="#work" onClick={close}>Work</a>
            <a href="#about" onClick={close}>About</a>
            <a href="#awards" onClick={close}>Awards</a>
            <a href="#talks" onClick={close}>Talks</a>
          </nav>
          <a
            className="btn btn-light btn-small"
            href="#contact"
            onClick={close}
          >
            Contact
          </a>
        </div>
      </div>
    </header>
  );
};

// A hand-drawn circle goes around "tell stories" shortly after the page
// loads. Wait for web fonts first so it is drawn around the final word shape.
const Hero = () => {
  // The headline's font size in px once fonts have loaded; null until then.
  const [fontSize, setFontSize] = useState(null);
  const headingRef = useRef(null);

  useEffect(() => {
    let timer;
    const start = () => {
      timer = setTimeout(() => {
        if (!headingRef.current) return;
        setFontSize(parseFloat(getComputedStyle(headingRef.current).fontSize));
      }, 500);
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(start);
    } else {
      start();
    }
    return () => clearTimeout(timer);
  }, []);

  // Sizes are fractions of the font size, which scales with the screen.
  // Padding is [top, right, bottom, left]; the headline's tight leading
  // leaves little room above and below before the next line.
  const f = fontSize || 0;

  return (
    <section className="hero container" id="top">
      <h1 ref={headingRef}>
        I design, code and{" "}
        <RoughNotation
          type="circle"
          show={fontSize !== null}
          color={HIGHLIGHT_COLOR}
          strokeWidth={Math.max(2, f * 0.036)}
          padding={[-0.06 * f, 0.05 * f, -0.03 * f, 0.05 * f]}
          iterations={2}
          animationDuration={900}
          animate={!prefersReducedMotion()}
        >
          <span className="hero-word">tell stories</span>
        </RoughNotation>{" "}
        with {/* Marker on "data", drawn once the circle is done. */}
        <RoughNotation
          type="highlight"
          className="hero-marker"
          show={fontSize !== null}
          color={MARKER_COLOR}
          iterations={2}
          animationDelay={900}
          animationDuration={700}
          animate={!prefersReducedMotion()}
        >
          <span className="hero-marker-text">data</span>
        </RoughNotation>
      </h1>
      <p className="hero-greeting">
        Hello, I’m Youjin Shin. Nice to meet you :)
      </p>
    </section>
  );
};

function App() {
  const TRACKING_ID = process.env.REACT_APP_TRACKING_ID;
  ReactGA.initialize(TRACKING_ID);

  useEffect(() => {
    ReactGA.pageview(window.location.pathname);
  }, []);

  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Portfolio />
        <About />
        <More />
      </main>
      <Footer />
    </>
  );
}

export default App;
