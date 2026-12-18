/** One honest page for leadership: a sample weekly status report, with made-up figures. */
export default function SampleReport() {
  return (
    <article className="rep" aria-label="Sample weekly status report">
      <header className="rep__top">
        <p className="rep__kind">
          Weekly status<span>Sample project, week 50</span>
        </p>
        <p className="rag rag--amber">
          <i aria-hidden="true" />
          At risk, recoverable
        </p>
      </header>
      <p className="rep__sum">
        Acceptance testing slips three days after a staging outage. The go-live date holds if a second test server is approved
        this week.
      </p>
      <div className="rep__grid">
        <section>
          <h4>Milestones</h4>
          <ul className="rep__ms">
            <li>
              <span>Requirements sign-off</span>
              <span>12 Dec, as planned</span>
              <b className="rag rag--green">
                <i aria-hidden="true" />
                Done
              </b>
            </li>
            <li>
              <span>Acceptance testing</span>
              <span>22 Dec, was 19 Dec</span>
              <b className="rag rag--amber">
                <i aria-hidden="true" />
                Late
              </b>
            </li>
            <li>
              <span>Go-live</span>
              <span>15 Jan</span>
              <b className="rag rag--green">
                <i aria-hidden="true" />
                On track
              </b>
            </li>
          </ul>
        </section>
        <section>
          <h4>Team load</h4>
          <ul className="rep__load">
            <li>
              <span>Support</span>
              <i style={{ '--v': '82%' }} />
              <b>82%</b>
            </li>
            <li className="is-hot">
              <span>Implementation</span>
              <i style={{ '--v': '96%' }} />
              <b>96%</b>
            </li>
            <li>
              <span>QA</span>
              <i style={{ '--v': '70%' }} />
              <b>70%</b>
            </li>
          </ul>
        </section>
        <section>
          <h4>Quality</h4>
          <p className="rep__q">
            <b>31 of 36</b> bugs fixed this week. Two releases, no rollbacks.
          </p>
        </section>
        <section>
          <h4>Decision needed</h4>
          <p className="rep__q">Approve a second staging server by Thursday.</p>
        </section>
      </div>
    </article>
  );
}
