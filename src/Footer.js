import { useEffect, useRef, useState } from "react";
import Matter from "matter-js";
import { RoughNotation } from "react-rough-notation";
import data from "./data/data.json";
import {
  EMAIL,
  HIGHLIGHT_COLOR,
  prefersReducedMotion,
  useSeen,
} from "./shared";

// Copies the address instead of opening a mail app. Both labels share one
// grid cell so the button keeps the email's width while "Copied" shows.
const CopyEmailButton = () => {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      // No clipboard access (old browser or blocked): fall back to mail app.
      window.location.href = `mailto:${EMAIL}`;
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      className="btn btn-primary copy-email"
      onClick={copy}
      aria-label={`Copy email address ${EMAIL}`}
    >
      <span className={copied ? "is-hidden" : undefined}>{EMAIL}</span>
      <span className={copied ? undefined : "is-hidden"} aria-hidden="true">
        Copied to clipboard
      </span>
      <span className="visually-hidden" role="status">
        {copied ? "Email address copied" : ""}
      </span>
    </button>
  );
};

// Padding around "Let’s talk." as [top, right, bottom, left], from the title's
// font size. The ellipse is only as wide as the text at its middle, so it needs
// extra room on the right to clear the period in the bottom corner.
const circlePadding = (f) => [0.1 * f, 0.43 * f, 0.1 * f, 0.17 * f];

const Footer = () => {
  const keywordsRef = useRef(null);
  const topRef = useRef(null);
  const topSeen = useSeen(topRef);
  const titleRef = useRef(null);
  // The title's font size in px once it is in view; null until then. The
  // circle's padding scales with it.
  const [titleSize, setTitleSize] = useState(null);

  useEffect(() => {
    if (!topSeen || !titleRef.current) return;
    setTitleSize(parseFloat(getComputedStyle(titleRef.current).fontSize));
  }, [topSeen]);

  useEffect(() => {
    const container = keywordsRef.current;
    if (!container) return undefined;

    const { Engine, Runner, Bodies, Composite, Events } = Matter;
    let stopPhysics;

    const startPhysics = () => {
      const engine = Engine.create();
      const runner = Runner.create();
      const width = container.clientWidth;
      const height = container.clientHeight;
      const tagElements = [...container.querySelectorAll(".keyword-tag")];

      const walls = [
        Bodies.rectangle(width / 2, height + 22, width, 50, {
          isStatic: true,
        }),
        Bodies.rectangle(-22, height / 2, 50, height * 2, {
          isStatic: true,
        }),
        Bodies.rectangle(width + 22, height / 2, 50, height * 2, {
          isStatic: true,
        }),
      ];

      const tagBodies = tagElements.map((element, index) => {
        const tagWidth = element.offsetWidth;
        const tagHeight = element.offsetHeight;
        const columns = Math.max(1, Math.floor(width / 180));
        const column = index % columns;
        const x = ((column + 0.5) * width) / columns;
        const y = -tagHeight - Math.floor(index / columns) * 55;

        element.style.opacity = 1;

        return Bodies.rectangle(x, y, tagWidth, tagHeight, {
          chamfer: { radius: tagHeight / 2 },
          restitution: 0.45,
          friction: 0.3,
        });
      });

      Composite.add(engine.world, [...walls, ...tagBodies]);

      const syncTags = () => {
        tagBodies.forEach((body, index) => {
          const element = tagElements[index];
          element.style.transform = `translate(${body.position.x}px, ${body.position.y}px) translate(-50%, -50%) rotate(${body.angle}rad)`;
        });
      };

      Events.on(engine, "afterUpdate", syncTags);
      Runner.run(runner, engine);

      stopPhysics = () => {
        Events.off(engine, "afterUpdate", syncTags);
        Runner.stop(runner);
        Composite.clear(engine.world, false);
        Engine.clear(engine);
      };
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          startPhysics();
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
      if (stopPhysics) stopPhysics();
    };
  }, []);

  return (
    <footer className="footer">
      <div className="container footer-top" id="contact" ref={topRef}>
        <h2 className="footer-title" ref={titleRef}>
          Have a story? <br className="footer-break" />
          {/* Hand-drawn circle, like the one in the hero. */}
          <RoughNotation
            type="circle"
            show={titleSize !== null}
            color={HIGHLIGHT_COLOR}
            strokeWidth={3}
            padding={circlePadding(titleSize || 0)}
            iterations={2}
            animationDuration={800}
            animate={!prefersReducedMotion()}
          >
            <span className="footer-talk">Let’s talk.</span>
          </RoughNotation>
        </h2>
        <CopyEmailButton />
      </div>

      <div className="footer-keywords" ref={keywordsRef}>
        {data.map((project) => (
          <a
            className="keyword-tag"
            href={project.url}
            target="_blank"
            rel="noreferrer"
            key={project.hed}
          >
            {project.keyword}
          </a>
        ))}
      </div>

      <div className="container footer-bottom">
        <span>© 2026 Youjin Shin</span>
        <nav className="footer-links" aria-label="Social">
          <a href="https://observablehq.com/@helloeujin" target="_blank" rel="noreferrer">
            Observable
          </a>
          <a href="https://www.linkedin.com/in/youjins/" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href="https://x.com/helloeujin" target="_blank" rel="noreferrer">
            X
          </a>
          <a href="https://www.instagram.com/youjin.info" target="_blank" rel="noreferrer">
            Instagram
          </a>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
