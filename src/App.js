import About from "./About";
import "./css/App.scss";
import Footer from "./Footer";
import More from "./More";
import Portfolio from "./Portfolio";
import ReactGA from "react-ga";
import { useEffect, useRef } from "react";
import Matter from "matter-js";
import data from "./data/data.json";
import { EMAIL, MedalIcon } from "./shared";

/*
 * A keyword pill falls from the top of the screen, lands on the name in the
 * hero, bounces onto the "View work" button and then flies out of the
 * viewport, so it never rests on top of the name.
 */
const IntroKeywordAnimation = () => {
  const tagRef = useRef(null);

  useEffect(() => {
    const tag = tagRef.current;
    const name = document.querySelector(".hero .name");
    const target = document.querySelector(".hero .btn-primary");

    if (!tag || !name || !target) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tag.style.display = "none";
      return undefined;
    }

    const startAnimation = () => {
      const { Engine, Runner, Bodies, Body, Composite, Events } = Matter;
      // Page coordinates, so the pill stays in the hero if the reader scrolls.
      const toPage = (r) => ({
        left: r.left + window.scrollX,
        top: r.top + window.scrollY,
        width: r.width,
        height: r.height,
      });
      const nameRect = toPage(name.getBoundingClientRect());
      const targetRect = toPage(target.getBoundingClientRect());
      const tagRect = tag.getBoundingClientRect();
      const nameX = nameRect.left + nameRect.width * 0.6;
      const targetX = targetRect.left + targetRect.width / 2;
      const pageBottom = document.documentElement.scrollHeight;
      const engine = Engine.create();
      const runner = Runner.create();

      engine.gravity.y = 0.65;

      const tagBody = Bodies.rectangle(
        nameX,
        window.scrollY - tagRect.height,
        tagRect.width,
        tagRect.height,
        {
          label: "intro-keyword",
          chamfer: { radius: tagRect.height / 2 },
          restitution: 0.5,
          friction: 0.2,
          frictionAir: 0.012,
        }
      );
      const namePlatform = Bodies.rectangle(
        nameX,
        nameRect.top + 2,
        Math.max(nameRect.width, 120),
        8,
        { isStatic: true, label: "name-platform" }
      );
      const targetPlatform = Bodies.rectangle(
        targetX,
        targetRect.top + 2,
        targetRect.width + 40,
        8,
        { isStatic: true, label: "target-platform" }
      );

      tag.style.visibility = "visible";
      Composite.add(engine.world, [tagBody, namePlatform, targetPlatform]);

      let phase = 0;
      const timers = [];
      const flash = (el) => {
        el.classList.add("impact-highlight");
        timers.push(
          setTimeout(() => el.classList.remove("impact-highlight"), 700)
        );
      };

      const handleCollision = (event) => {
        event.pairs.forEach(({ bodyA, bodyB }) => {
          const labels = [bodyA.label, bodyB.label];
          if (!labels.includes("intro-keyword")) return;

          if (phase === 0 && labels.includes("name-platform")) {
            phase = 1;
            Composite.remove(engine.world, namePlatform);
            flash(name);
            Body.setVelocity(tagBody, {
              x: (targetX - tagBody.position.x) / 60,
              y: -6.5,
            });
            Body.setAngularVelocity(tagBody, 0.025);
          } else if (phase === 1 && labels.includes("target-platform")) {
            phase = 2;
            Composite.remove(engine.world, targetPlatform);
            flash(target);
            Body.setVelocity(tagBody, { x: -11, y: -6.5 });
            Body.setAngularVelocity(tagBody, -0.05);
          }
        });
      };

      const syncTag = () => {
        tag.style.transform = `translate(${tagBody.position.x}px, ${tagBody.position.y}px) translate(-50%, -50%) rotate(${tagBody.angle}rad)`;

        const offscreen =
          tagBody.position.x < -tagRect.width ||
          tagBody.position.y > pageBottom;
        if (offscreen) {
          tag.style.visibility = "hidden";
          Runner.stop(runner);
        }
      };

      Events.on(engine, "collisionStart", handleCollision);
      Events.on(engine, "afterUpdate", syncTag);
      Runner.run(runner, engine);

      return () => {
        timers.forEach(clearTimeout);
        name.classList.remove("impact-highlight");
        target.classList.remove("impact-highlight");
        Events.off(engine, "collisionStart", handleCollision);
        Events.off(engine, "afterUpdate", syncTag);
        Runner.stop(runner);
        Composite.clear(engine.world, false);
        Engine.clear(engine);
      };
    };

    let stopAnimation;
    let frame;
    const begin = () => {
      frame = requestAnimationFrame(() => {
        stopAnimation = startAnimation();
      });
    };
    // Wait for web fonts so the measured positions are final.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(begin);
    } else {
      begin();
    }

    return () => {
      cancelAnimationFrame(frame);
      if (stopAnimation) stopAnimation();
    };
  }, []);

  return (
    <div className="intro-keyword-tag" ref={tagRef} aria-hidden="true">
      {data[0].keyword}
    </div>
  );
};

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
      <a className="btn btn-primary btn-small" href={`mailto:${EMAIL}`}>
        Email me
      </a>
    </div>
  </header>
);

const Hero = () => (
  <section className="hero container" id="top">
    <p className="eyebrow">
      <span className="name">Youjin Shin</span> · Visual journalist and
      developer
    </p>
    <h1>I design, code and tell stories with data.</h1>
    <p className="hero-sub">
      Data visualization and interactive stories at The Straits Times, and
      founder of VisualPlot, a data visualization studio. Previously at The
      Washington Post, The Wall Street Journal and MIT Senseable City Lab.
    </p>
    <div className="badge badge-gold hero-badge">
      <MedalIcon />
      2026 Society for News Design Gold · Art Direction Portfolio
    </div>
    <div className="hero-actions">
      <a className="btn btn-primary" href="#work">
        View work
      </a>
      <a className="btn btn-light" href={`mailto:${EMAIL}`}>
        Get in touch
      </a>
    </div>
  </section>
);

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
        <IntroKeywordAnimation />
        <Portfolio />
        <About />
        <More />
      </main>
      <Footer />
    </>
  );
}

export default App;
