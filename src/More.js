import { useRef, useState } from "react";
import "./css/More.scss";
import honorsData from "./data/honors.json";
import projectsData from "./data/fulldata.json";
import teachingData from "./data/teaching.json";
import { Marker, useSeen } from "./shared";

const projectUrl = Object.fromEntries(projectsData.map((p) => [p.hed, p.url]));

// A work an honor was given for. "project" is the exact hed of a work in
// fulldata.json; "url" links a work that isn't there; "story" overrides the
// label. An honor for several works lists them in "works".
const WorkLink = ({ work }) => {
  const label = work.story || work.project;
  const url = work.url || projectUrl[work.project];
  return url ? (
    <a href={url} target="_blank" rel="noreferrer">
      {label}
    </a>
  ) : (
    label
  );
};

const AwardWork = ({ honor }) => {
  const works = (honor.works || [honor]).filter((w) => w.story || w.project);
  if (!works.length) return null;
  return (
    <div className="award-work">
      {works.map((work, i) => (
        <span key={i}>
          {i > 0 && ", "}
          <WorkLink work={work} />
        </span>
      ))}
    </div>
  );
};

const VISIBLE_YEARS = 2;

// Gold awards get a marker highlight; set "highlight": true or false on an
// honor to override.
const isHighlight = (h) => h.highlight ?? /^gold\b/i.test(h.award);

const groupByYear = (items) => {
  const groups = [];
  items.forEach((item) => {
    const year = item.date.split(".")[1];
    let group = groups.find((g) => g.year === year);
    if (!group) {
      group = { year, items: [] };
      groups.push(group);
    }
    group.items.push(item);
  });
  return groups.sort((a, b) => b.year - a.year);
};

const Awards = () => {
  const [showAll, setShowAll] = useState(false);
  const groups = groupByYear(honorsData);
  const visible = showAll ? groups : groups.slice(0, VISIBLE_YEARS);
  const listRef = useRef(null);
  const seen = useSeen(listRef);

  return (
    <section className="band" id="awards">
      <div className="container awards">
        <h2 className="section-title">Awards</h2>

        <div className="year-groups" ref={listRef}>
          {visible.map((group) => (
            <div className="year-group" key={group.year}>
              <div className="year">{group.year}</div>
              <ul className="award-rows">
                {group.items.map((h, i) => (
                  <li className="award-row" key={group.year + i}>
                    <div className="award-main">
                      {isHighlight(h) ? (
                        <Marker show={seen}>
                          <strong>{h.award}</strong>
                        </Marker>
                      ) : (
                        <strong>{h.award}</strong>
                      )}
                      <span className="award-org">
                        {" "}
                        · {h.org}
                        {h.desc ? ` · ${h.desc}` : ""}
                      </span>
                    </div>
                    <AwardWork honor={h} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {groups.length > VISIBLE_YEARS && (
          <button
            type="button"
            className="text-link toggle"
            aria-expanded={showAll}
            onClick={() => setShowAll((s) => !s)}
          >
            {showAll ? "Show fewer years" : "Show all years"}
          </button>
        )}
      </div>
    </section>
  );
};

// Rows whose school name gets a marker highlight: every Harvard row, and the
// NYU row for the adjunct professorship.
const isHighlightRow = (t) =>
  t.school === "Harvard University" ||
  (t.school === "New York University" && t.desc.includes("Adjunct Professor"));

// Drawn when its row scrolls into view, since the lists are long.
const School = ({ item }) => {
  const ref = useRef(null);
  const seen = useSeen(ref);
  if (!isHighlightRow(item)) return <strong>{item.school}</strong>;
  return (
    <strong ref={ref}>
      <Marker show={seen}>{item.school}</Marker>
    </strong>
  );
};

const TalkList = ({ items }) => (
  <ul className="talk-list">
    {items.map((t, i) => (
      <li key={t.date + i}>
        <span className="talk-date">{t.date}</span>
        <div>
          <School item={t} />
          <p>{t.desc}</p>
        </div>
      </li>
    ))}
  </ul>
);

const Talks = () => (
  <section className="band band-grey" id="talks">
    <div className="container talks">
      <h2 className="section-title">Talks and teaching</h2>
      <div className="talk-columns">
        <div>
          <h3 className="side-title">Teaching</h3>
          <TalkList items={teachingData.filter((t) => t.type === "teaching")} />
        </div>
        <div>
          <h3 className="side-title">Talks</h3>
          <TalkList items={teachingData.filter((t) => t.type === "talk")} />
        </div>
      </div>
    </div>
  </section>
);

const More = () => (
  <>
    <Awards />
    <Talks />
  </>
);

export default More;
