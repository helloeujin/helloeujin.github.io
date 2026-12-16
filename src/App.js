import About from "./About";
import "./css/App.scss";
import Footer from "./Footer";
import More from "./More";
import Portfolio from "./Portfolio";
import ReactGA from "react-ga";
import { useEffect, useRef, useState } from "react";
import { RoughNotation } from "react-rough-notation";
import { HIGHLIGHT_COLOR, MARKER_COLOR, prefersReducedMotion } from "./shared";

const Nav = () => (
  <header className="nav">
    <div className="nav-inner">
      <a className="nav-name" href="#top">
        Youjin Shin
      </a>
      <nav className="nav-links" aria-label="Sections">
        <a href="#work">Work</a>
        <a href="#about">About</a>
        <a href="#awards">Awards</a>
        <a href="#talks">Talks</a>
      </nav>
      <a className="btn btn-light btn-small" href="#contact">
        Contact
      </a>
    </div>
  </header>
);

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
