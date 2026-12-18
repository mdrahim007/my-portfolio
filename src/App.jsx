import { useCallback, useEffect, useState } from 'react';
import { ScrollTrigger, startLenis, useAnchorScroll } from './lib/site';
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

  // Pictures change heights as they load: measure the scroll positions again once they have.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    if (document.readyState === 'complete') refresh();
    else window.addEventListener('load', refresh, { once: true });
    return () => window.removeEventListener('load', refresh);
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
