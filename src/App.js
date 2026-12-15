import About from "./About";
import "./css/App.scss";
import Footer from "./Footer";
import More from "./More";
import Portfolio from "./Portfolio";
import ReactGA from "react-ga";
import { useEffect, useRef } from "react";
import Matter from "matter-js";
import data from "./data/data.json";

/*
 * A keyword pill falls from the top of the screen, lands on "design" in the
 * hero headline, bounces onto the top of the featured project's media and then
 * flies out of the viewport, so it never comes to rest on the page.
 */
const IntroKeywordAnimation = () => {
  const tagRef = useRef(null);

  useEffect(() => {
    const tag = tagRef.current;
    const name = document.querySelector(".hero .hero-key");
    const target = document.querySelector(".featured-media");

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

      // Launch speed that lands the pill on the target platform: step Matter's
      // integrator (gravity plus air friction) until the arc comes back down
      // to the platform, then spread the horizontal distance over that time.
      const launchTowardTarget = (vy0) => {
        const g = engine.gravity.y * engine.gravity.scale * (1000 / 60) ** 2;
        const damp = 1 - tagBody.frictionAir;
        const landingY = targetRect.top - 2 - tagRect.height / 2;
        let y = tagBody.position.y;
        let vy = vy0;
        let keep = 1;
        let reach = 0;
        for (let step = 0; step < 600; step += 1) {
          vy = vy * damp + g;
          y += vy;
          keep *= damp;
          reach += keep;
          if (vy > 0 && y >= landingY) break;
        }
        return { x: (targetX - tagBody.position.x) / reach, y: vy0 };
      };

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
            Body.setVelocity(tagBody, launchTowardTarget(-6.5));
            Body.setAngularVelocity(tagBody, 0.025);
          } else if (phase === 1 && labels.includes("target-platform")) {
            phase = 2;
            Composite.remove(engine.world, targetPlatform);
            flash(target);
            // Carry on the way it was travelling, fast enough to clear the
            // screen before it can drop across the featured media.
            const dir = tagBody.velocity.x >= 0 ? 1 : -1;
            Body.setVelocity(tagBody, { x: 16 * dir, y: -9 });
            Body.setAngularVelocity(tagBody, 0.05 * dir);
          }
        });
      };

      const syncTag = () => {
        tag.style.transform = `translate(${tagBody.position.x}px, ${tagBody.position.y}px) translate(-50%, -50%) rotate(${tagBody.angle}rad)`;

        const offscreen =
          tagBody.position.x < -tagRect.width ||
          tagBody.position.x >
            document.documentElement.clientWidth + tagRect.width ||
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
      <a className="btn btn-light btn-small" href="#contact">
        Contact
      </a>
    </div>
  </header>
);

const Hero = () => (
  <section className="hero container" id="top">
    <h1>
      I <span className="hero-key">design</span>, code and tell stories with
      data.
    </h1>
    <p className="hero-greeting">Hello, I’m Youjin Shin. Nice to meet you :)</p>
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
