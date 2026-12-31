import { site } from "@/data/site";
import { ReplyTime } from "./ReplyTime";
import { ResumeForm } from "./ResumeForm";

const links = [
  { name: "GitHub", detail: "cyprus09", href: site.github },
  { name: "LinkedIn", detail: site.name, href: site.linkedin },
  { name: "dev.to", detail: "cyprus09", href: site.devto },
];

export const Contact = () => (
  <section className="end" id="hello">
    <div className="wrap two">
      <div>
        <h2>Say hello</h2>
        <p className="lead2">
          I like hearing from people, whether it&apos;s about language models, frontend work or a record I should try.
        </p>
        <a className="more" href={`mailto:${site.email}`}>Email me</a>
        <div className="links">
          {links.map((l) => (
            <a key={l.name} href={l.href}>
              <b>{l.name}</b>
              <span>{l.detail}</span>
            </a>
          ))}
        </div>
        <ResumeForm />
      </div>
      <div className="slot" data-k="end" data-age={0.47} />
    </div>
    <Skyline />
    <footer>
      <div className="wrap">
        <p>{site.name}</p>
        <p>
          <ReplyTime />
        </p>
      </div>
    </footer>
  </section>
);

/** India Gate on a hill, and a dog out for a walk. */
const Skyline = () => (
  <svg className="hill" viewBox="0 0 1440 350" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <g transform="translate(664 38)">
      <path d="M0 130V26h8V14h10V4h64v10h10v12h8v104H68V72a18 18 0 0 0-36 0v58z" />
      <path d="M-4 22h108v6H-4z" />
    </g>
    <g transform="translate(330 14)">
      <path d="M205 172q-22-6-20-28 4-26 26-26 22 2 24 26 0 22-22 28v20h-8zM486 150q-18-6-16-24 4-22 22-22 20 2 20 24 0 18-18 22v20h-8zM540 150q-13-4-12-18 3-16 16-16 14 2 14 17 0 14-12 17v20h-6z" />
    </g>
    <path d="M0 220C200 150 420 130 720 168S1240 250 1440 190V440H0z" />
    <g id="dog">
      <g transform="translate(-45 -56)">
        <path className="tail" d="M9 25Q-6 14-3 1q3-3 5 1 0 11 14 17z" />
        <path className="leg" d="M14 32h8l-2 25h-6z" />
        <path className="leg b" d="M20 32h8l-2 25h-6z" />
        <path className="leg b" d="M56 32h8l-2 25h-6z" />
        <path className="leg" d="M62 32h7l-2 25h-6z" />
        <path d="M8 24q4-7 16-7h30q8-2 12-12l3-9 6 6q9 0 12 6l9 3q2 6-4 8l-12 1q-6 5-8 14-3 8-12 7-20-4-34 0-14 3-18-6-3-6 0-11z" />
      </g>
    </g>
  </svg>
);
