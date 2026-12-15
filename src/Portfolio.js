import React, { useEffect, useRef, useState } from "react";
import "./css/Portfolio.scss";
import data from "./data/data.json";

const ALL = "All";

// The first project in data.json is featured at the top; the rest fill the grid.
const [featured, ...gridProjects] = data;

// Filters come from the projects' tags, most common first. A project with
// several tags appears under each of them.
const tagCounts = {};
gridProjects.forEach((p) =>
  (p.tags || []).forEach((tag) => {
    tagCounts[tag] = (tagCounts[tag] || 0) + 1;
  })
);
const FILTERS = [
  ALL,
  ...Object.keys(tagCounts).sort((a, b) => tagCounts[b] - tagCounts[a]),
];

const imgSrc = (img) => `${process.env.PUBLIC_URL}/${img}`;

// Silent clip for the featured project. It plays once and stops on its last
// frame. Readers who ask for reduced motion get the poster frame instead.
const FeaturedVideo = ({ project }) => {
  const videoRef = useRef(null);
  const [reduceMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // Set muted as a property too; some browsers only autoplay muted video.
    video.muted = true;
    video.play().catch(() => {});
  }, []);

  if (reduceMotion) {
    return <img src={imgSrc(project.poster || project.img)} alt="" />;
  }
  return (
    <video
      ref={videoRef}
      src={imgSrc(project.video)}
      poster={project.poster ? imgSrc(project.poster) : undefined}
      autoPlay
      muted
      playsInline
      preload="auto"
      aria-hidden="true"
    />
  );
};

const Featured = ({ project }) => (
  <a
    className="featured"
    href={project.url}
    target="_blank"
    rel="noreferrer"
  >
    <div
      className={
        project.video ? "media featured-media is-video" : "media featured-media"
      }
    >
      {project.video ? (
        <FeaturedVideo project={project} />
      ) : (
        <img src={imgSrc(project.img)} alt="" />
      )}
    </div>
    <div className="featured-body">
      <p className="meta">
        Featured · {project.outlet} · {project.year}
      </p>
      <h2 className="featured-title">{project.hed}</h2>
      <p className="featured-desc">{project.desc}</p>
    </div>
  </a>
);

const Card = ({ project }) => (
  <a className="card" href={project.url} target="_blank" rel="noreferrer">
    <div className="media card-media">
      <img src={imgSrc(project.img)} alt="" loading="lazy" />
    </div>
    <p className="meta">
      {[project.outlet, project.year].filter(Boolean).join(" · ")}
    </p>
    <h3 className="card-title">{project.hed}</h3>
    <p className="card-desc">{project.desc}</p>
  </a>
);

const Portfolio = () => {
  const [filter, setFilter] = useState(ALL);
  const projects =
    filter === ALL
      ? gridProjects
      : gridProjects.filter((p) => (p.tags || []).includes(filter));

  return (
    <section className="work container" id="work">
      {featured && <Featured project={featured} />}

      <div className="work-head">
        <h2 className="section-title">Selected work</h2>
        <div className="chips" role="group" aria-label="Filter by type">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={f === filter ? "chip active" : "chip"}
              aria-pressed={f === filter}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid">
        {projects.map((project) => (
          <Card project={project} key={project.hed} />
        ))}
      </div>
    </section>
  );
};

export default Portfolio;
