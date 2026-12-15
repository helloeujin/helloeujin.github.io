import "./css/About.scss";

const EXPERIENCE = [
  {
    org: "The Straits Times",
    role: "Data visualization and interactive stories",
    when: "Now",
    url: "https://www.straitstimes.com/authors/youjin-shin",
  },
  {
    org: "VisualPlot",
    role: "Founder",
    when: "Now",
    url: "https://visual-plot.com/",
  },
  {
    org: "The Washington Post",
    role: "Graphics reporter",
    url: "https://www.washingtonpost.com/people/youjin-shin/",
  },
  { org: "The Wall Street Journal", url: "https://www.wsj.com/" },
  {
    org: "MIT Senseable City Lab",
    url: "http://senseable.mit.edu/",
  },
];

const TOOLS = [
  "JavaScript",
  "Svelte",
  "React",
  "D3.js",
  "Three.js",
  "deck.gl",
  "regl",
  "p5.js",
  "CSS / Sass",
  "Python",
  "Figma",
  "Illustrator",
  "React Native",
];

const About = () => (
  <section className="about-band" id="about">
    <div className="container about">
      <div className="about-bio">
        <h2 className="section-title">About</h2>
        <p>
          I create data-driven stories and interactive experiences at{" "}
          <a
            href="https://www.straitstimes.com/authors/youjin-shin"
            target="_blank"
            rel="noreferrer"
          >
            The Straits Times
          </a>
          , and run{" "}
          <a href="https://visual-plot.com/" target="_blank" rel="noreferrer">
            VisualPlot
          </a>
          , a studio specializing in data visualization and visual storytelling.
        </p>
        <p>
          Previously, I was a graphics reporter at{" "}
          <a
            href="https://www.washingtonpost.com/people/youjin-shin/"
            target="_blank"
            rel="noreferrer"
          >
            The Washington Post
          </a>
          , where I built interactive stories, developed coronavirus trackers,
          and contributed to the company’s data visualization and branding
          color system. Before that, I worked at{" "}
          <a href="https://www.wsj.com/" target="_blank" rel="noreferrer">
            The Wall Street Journal
          </a>{" "}
          and the{" "}
          <a href="http://senseable.mit.edu/" target="_blank" rel="noreferrer">
            MIT Senseable City Lab
          </a>
          , creating data visualizations for journalism and urban research.
        </p>
        <p>
          I studied Mechanical Engineering and Robotics Engineering at Korea
          University before earning a master’s degree from NYU’s{" "}
          <a href="http://itp.nyu.edu/itp/" target="_blank" rel="noreferrer">
            Interactive Telecommunications Program (ITP)
          </a>
          .
        </p>
      </div>

      <div className="about-side">
        <h3 className="side-title">Experience</h3>
        <ul className="experience">
          {EXPERIENCE.map((e) => (
            <li key={e.org}>
              <div>
                <a href={e.url} target="_blank" rel="noreferrer">
                  {e.org}
                </a>
                {e.role && <span className="exp-role">{e.role}</span>}
              </div>
              {e.when && <span className="exp-when">{e.when}</span>}
            </li>
          ))}
        </ul>

        <h3 className="side-title">Tools</h3>
        <ul className="tool-pills">
          {TOOLS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default About;
