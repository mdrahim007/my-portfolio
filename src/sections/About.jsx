import { memo } from 'react';
import { about, education, person, tools } from '../data/profile';

function About() {
  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <div className="wrap about__grid">
        <div className="about__pics">
          <img
            className="about__p1"
            src="/about.webp"
            width="1100"
            height="1277"
            alt={`${person.name} working at a laptop`}
            loading="lazy"
            decoding="async"
          />
          <img
            className="about__p2"
            src="/about-speaking.webp"
            width="1100"
            height="1327"
            alt={`${person.name} giving a presentation with a microphone`}
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="about__text">
          <h2 id="about-title" className="h2">
            A ground-level view of delivery.
          </h2>
          <div className="about__paras">
            {about.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <dl className="facts">
            <div>
              <dt>Based in</dt>
              <dd>{person.location}</dd>
            </div>
            <div>
              <dt>Education</dt>
              <dd>
                {education[0].degree}, {education[0].school}
              </dd>
            </div>
            <div>
              <dt>Strengths</dt>
              <dd>{person.strengths.join(', ')}</dd>
            </div>
            <div>
              <dt>Tools</dt>
              <dd>{tools.filter((t) => !/^National/.test(t)).join(', ')}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

export default memo(About);
