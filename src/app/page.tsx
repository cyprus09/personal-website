import Image from "next/image";
import Link from "next/link";
import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { PostList } from "@/components/PostList";
import { Projects } from "@/components/Projects";
import { RecordPlayer } from "@/components/RecordPlayer";
import { books } from "@/data/shelf";
import { tools } from "@/data/tools";
import { jobs } from "@/data/work";
import { getPosts, toMeta } from "@/lib/posts";

export default async function Home() {
  const posts = await getPosts();

  return (
    <main className="view">
      <Hero />

      <section className="sec wrap two about" id="about">
        <div>
          <h2>
            Named
            <br />
            for it
          </h2>
          <p>
            Mayank is a Sanskrit name for the moon, so I keep one here. The one at the top shows tonight&apos;s phase.
          </p>
          <p>
            Before Sprinklr, I studied Electrical and Electronic Engineering at{" "}
            <a href="https://www.ntu.edu.sg/">NTU Singapore</a>, with a specialisation in Computer Engineering.
          </p>
          <p>
            Outside work, I take professional tennis coaching on the weekends. I&apos;ve also been brushing up on my
            Spanish lately, which I first picked up through my university electives.
          </p>
        </div>
        <div className="halo">
          <div className="slot" data-k="about" data-age={0.8} />
          <Image
            src="/images/mayank.webp"
            alt="Mayank smiling with arms crossed on a narrow street of shops and balconies"
            width={900}
            height={900}
            sizes="(max-width: 640px) 80vw, 450px"
          />
        </div>
      </section>

      <section className="sec wrap" id="work">
        <h2>Work</h2>
        <p>The moon is full at today&apos;s job. Scroll back in time and it thins to where I started.</p>
        <div className="two">
          <div>
            {jobs.map((job) => (
              <article className="job" key={job.when} data-age={job.age}>
                <div className="slot" data-k="job" data-age={job.age} />
                <p className="when">{job.when}</p>
                <h3>{job.role}</h3>
                <p>{job.company}</p>
                {job.award && <p className="award">{job.award}</p>}
                <p className="uses">{job.stack}</p>
                <p className="figt">{job.summary}</p>
                <ul>
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <div className="slot stick" data-k="work" />
        </div>
      </section>

      <Projects />

      <section className="sec wrap" id="writing">
        <h2>Writing</h2>
        <PostList posts={posts.slice(0, 3).map(toMeta)} after={<Link className="more" href="/writing">All posts</Link>} />
      </section>

      <section className="tools sec">
        <div className="wrap">
          <h2>Tools</h2>
          <div className="cols">
            {tools.map(({ group, items }) => (
              <div key={group}>
                <h3>{group}</h3>
                <ul>
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec wrap" id="after">
        <h2>After dark</h2>
        <RecordPlayer />
        <div className="books">
          <div>
            <h3>My readlist</h3>
            <p>A few novels from it.</p>
          </div>
          <div className="shelf">
            {books.map((book) => (
              <figure key={book.title}>
                <Image src={book.cover} alt={`Cover of ${book.title}`} width={480} height={720} sizes="(max-width: 640px) 30vw, 260px" />
                <figcaption>
                  <b>{book.title}</b>
                  <span>{book.author}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <Contact />
    </main>
  );
}
