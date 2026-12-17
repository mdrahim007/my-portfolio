import { useCallback, useState } from 'react';
import { useButtonFill, useLenis } from './lib/motion';
import Nav from './sections/Nav';
import Atlas from './sections/Atlas';
import Numbers from './sections/Numbers';
import Work from './sections/Work';
import Method from './sections/Method';
import Toolkit from './sections/Toolkit';
import Quote from './sections/Quote';
import About from './sections/About';
import Contact from './sections/Contact';
import Footer from './sections/Footer';
import Cursor from './components/Cursor';
import { CVModal } from './components/CVModal';
import { WhatsAppButton } from './components/BackToTop';

export default function App() {
  useLenis();
  useButtonFill();
  const [cvOpen, setCvOpen] = useState(false);
  const openCV = useCallback(() => setCvOpen(true), []);
  const closeCV = useCallback(() => setCvOpen(false), []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav onOpenCV={openCV} />
      <main id="main">
        <Atlas onOpenCV={openCV} />
        <Numbers />
        <Work />
        <Method />
        <Toolkit />
        <Quote />
        <About />
        <Contact />
      </main>
      <Footer />
      <CVModal open={cvOpen} onClose={closeCV} />
      <WhatsAppButton />
      <Cursor />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
