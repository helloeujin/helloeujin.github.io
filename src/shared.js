import { useEffect, useState } from "react";
import { RoughNotation } from "react-rough-notation";

export const EMAIL = "hello@visual-plot.com";

// $highlight-color in css/Consts.scss, and the same at 25% on white for the
// marker.
export const HIGHLIGHT_COLOR = "#6463eb";
export const MARKER_COLOR = "#d8d8fa";

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// True once the element has scrolled into view.
export const useSeen = (ref) => {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -20% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, seen]);
  return seen;
};

// A hand-drawn marker highlight behind its text, drawn when show turns true.
export const Marker = ({ show, children }) => (
  <RoughNotation
    type="highlight"
    show={show}
    color={MARKER_COLOR}
    animate={!prefersReducedMotion()}
    animationDuration={700}
    iterations={2}
    multiline
  >
    <span className="marker-text">{children}</span>
  </RoughNotation>
);
