import React, { useState } from "react";
import "./css/Portfolio.scss";
import data from "./data/data.json";
import { MedalIcon } from "./shared";

const FEATURED_HED = "Drowning in plastic";

const FILTERS = [
  { label: "All", match: () => true },
  { label: "The Straits Times", match: (p) => p.outlet === "The Straits Times" },
  {
    label: "The Washington Post",
    match: (p) => p.outlet === "The Washington Post",
  },
  {
    label: "More",
    match: (p) =>
      p.outlet !== "The Straits Times" && p.outlet !== "The Washington Post",
  },
];

const imgSrc = (img) => `${process.env.PUBLIC_URL}/${img}`;
const isGold = (award) => /gold/i.test(award);

const AwardPills = ({ awards }) =>
  awards && awards.length ? (
    <ul className="award-pills">
      {awards.map((award) => (
        <li
          key={award}
          className={isGold(award) ? "badge badge-gold" : "badge"}
        >
          {isGold(award) && <MedalIcon />}
          {award}
        </li>
      ))}
    </ul>
  ) : null;

const Featured = ({ project }) => (
  <a
    className="featured"
    href={project.url}
    target="_blank"
    rel="noreferrer"
  >
    <div className="media featured-media">
      <img src={imgSrc(project.img)} alt="" />
    </div>
    <div className="featured-body">
      <p className="meta">
        Featured · {project.outlet} · {project.year}
      </p>
      <h2 className="featured-title">
        {project.hed} <span className="arrow">→</span>
      </h2>
      <p className="featured-desc">{project.desc}</p>
      <AwardPills awards={project.awards} />
    </div>
  </a>
);

const Card = ({ project }) => (
  <a className="card" href={project.url} target="_blank" rel="noreferrer">
    <div className="media card-media">
      <img src={imgSrc(project.img)} alt="" loading="lazy" />
    </div>
    <p className="meta">
      {[project.outlet, project.year, project.tag].filter(Boolean).join(" · ")}
    </p>
    <h3 className="card-title">
      {project.hed} <span className="arrow">→</span>
    </h3>
    <p className="card-desc">{project.desc}</p>
    <AwardPills awards={project.awards} />
  </a>
);

const Portfolio = () => {
  const [filter, setFilter] = useState(0);
  const featured = data.find((p) => p.hed === FEATURED_HED);
  const projects = data
    .filter((p) => p !== featured)
    .filter(FILTERS[filter].match);

  return (
    <section className="work container" id="work">
      {featured && <Featured project={featured} />}

      <div className="work-head">
        <h2 className="section-title">Selected work</h2>
        <div className="chips" role="group" aria-label="Filter by outlet">
          {FILTERS.map((f, i) => (
            <button
              key={f.label}
              type="button"
              className={i === filter ? "chip active" : "chip"}
              aria-pressed={i === filter}
              onClick={() => setFilter(i)}
            >
              {f.label}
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
