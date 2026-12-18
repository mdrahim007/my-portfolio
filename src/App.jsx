import { useCallback, useEffect, useState } from 'react';
import { ScrollTrigger, startLenis, useAnchorScroll } from './lib/site';
import { sectionId } from './lib/hash';
import Bar from './sections/Bar';
import Hero from './sections/Hero';
import Job from './sections/Job';
import Record from './sections/Record';
import Method from './sections/Method';
import Work from './sections/Work';
import About from './sections/About';
import Kickoff from './sections/Kickoff';
import Footer from './sections/Footer';
import Brief from './components/Brief';
import { CVModal } from './components/CVModal';

export default function App() {
  const [cvOpen, setCvOpen] = useState(false);
  const openCV = useCallback(() => setCvOpen(true), []);
  const closeCV = useCallback(() => setCvOpen(false), []);

  useEffect(() => startLenis(), []);
  useAnchorScroll();

  // Pictures and the headline's font change heights as they load: measure the scroll positions
  // again once both have. A shared link such as /#kickoff then lands on its section, now that
  // the page has its final height (the browser's own jump happened before it did).
  useEffect(() => {
    let alive = true;
    const loaded = new Promise((done) => {
      if (document.readyState === 'complete') done();
      else window.addEventListener('load', done, { once: true });
    });
    Promise.all([loaded, document.fonts?.ready]).then(() =>
      requestAnimationFrame(() => {
        if (!alive) return;
        ScrollTrigger.refresh();
        const id = sectionId(window.location.hash);
        const target = id && document.getElementById(id);
        if (target) {
          // A link from the old site shows the new section's address.
          if (`#${id}` !== window.location.hash) window.history.replaceState(null, '', `#${id}`);
          // The page's scroll-padding keeps the section clear of the bar; Lenis follows native scrolls.
          target.scrollIntoView();
        }
      }),
    );
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Bar onOpenCV={openCV} />
      <main id="main">
        <Hero />
        <Job />
        <Record />
        <Method />
        <Work />
        <About />
        <Kickoff onOpenCV={openCV} />
      </main>
      <Footer />
      <Brief onOpenCV={openCV} />
      <CVModal open={cvOpen} onClose={closeCV} />
    </>
  );
}
