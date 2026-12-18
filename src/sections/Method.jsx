import { memo } from 'react';
import Week from './method/Week';
import Escalation from './method/Escalation';
import SampleReport from './method/SampleReport';

/** How I work: three habits, each shown as something to try. */
function Method() {
  return (
    <section className="method" id="method" aria-labelledby="method-title">
      <div className="wrap">
        <header className="head">
          <h2 id="method-title" className="h2">
            How I keep a project on track.
          </h2>
          <p className="lead">
            Three habits do most of it: a steady week, an escalation path nobody has to guess, and one honest page for
            leadership.
          </p>
        </header>

        <div className="habit">
          <div className="habit__head">
            <h3 className="h3">A steady week</h3>
            <p>
              The same conversations every week, with the right people in the room. Pick a meeting to see what goes in and what
              comes out.
            </p>
            <ul className="week__legend" aria-label="Meeting types">
              <li>
                <i className="k-team" />
                With the team
              </li>
              <li>
                <i className="k-client" />
                With the client
              </li>
              <li>
                <i className="k-quality" />
                Quality and SLA
              </li>
            </ul>
          </div>
          <Week />
          <p className="note">
            A typical week, simplified. Bangladesh works Sunday to Thursday. <span className="week__clock" />
          </p>
        </div>

        <div className="habits">
          <div className="habit">
            <div className="habit__head">
              <h3 className="h3">An escalation path nobody has to guess</h3>
              <p>
                Every ticket has a clock. As it runs down, the ticket moves up, and the next person already knows it’s coming.
                Drag the clock.
              </p>
            </div>
            <Escalation />
            <p className="note">An illustration with example thresholds. The real ones come from each client’s SLA.</p>
          </div>

          <div className="habit">
            <div className="habit__head">
              <h3 className="h3">One honest page for leadership</h3>
              <p>
                Milestones, team load and quality on a single page, with the bad news at the top and the decision I need at the
                bottom.
              </p>
            </div>
            <SampleReport />
            <p className="note">
              A sample with made-up figures. The parts are the ones my reports carry: milestones, team load and quality.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(Method);
