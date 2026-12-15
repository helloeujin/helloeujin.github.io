import { useState } from "react";
import "./css/More.scss";
import honorsData from "./data/honors.json";
import teachingData from "./data/teaching.json";

const VISIBLE_YEARS = 2;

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

const isHighlight = (h) =>
  h.date.endsWith("2026") && /^gold/i.test(h.award);

const Awards = () => {
  const [showAll, setShowAll] = useState(false);
  const groups = groupByYear(honorsData);
  const visible = showAll ? groups : groups.slice(0, VISIBLE_YEARS);

  return (
    <section className="container awards" id="awards">
      <h2 className="section-title">Awards</h2>

      <div className="year-groups">
        {visible.map((group) => (
          <div className="year-group" key={group.year}>
            <div className="year">{group.year}</div>
            <ul className="award-rows">
              {group.items.map((h, i) => (
                <li
                  className={isHighlight(h) ? "award-row gold" : "award-row"}
                  key={group.year + i}
                >
                  <div className="award-main">
                    <strong>{h.award}</strong>
                    <span className="award-org">
                      {" "}
                      · {h.org}
                      {h.desc ? ` · ${h.desc}` : ""}
                    </span>
                  </div>
                  {h.story && <div className="award-work">{h.story}</div>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {groups.length > VISIBLE_YEARS && (
        <button
          type="button"
          className="btn btn-light toggle"
          aria-expanded={showAll}
          onClick={() => setShowAll((s) => !s)}
        >
          {showAll ? "Show fewer years" : "Show all years"}
        </button>
      )}
    </section>
  );
};

const TalkList = ({ items }) => (
  <ul className="talk-list">
    {items.map((t, i) => (
      <li key={t.date + i}>
        <span className="talk-date">{t.date}</span>
        <div>
          <strong>{t.school}</strong>
          <p>{t.desc}</p>
        </div>
      </li>
    ))}
  </ul>
);

const Talks = () => (
  <section className="container talks" id="talks">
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
  </section>
);

const More = () => (
  <>
    <Awards />
    <Talks />
  </>
);

export default More;
