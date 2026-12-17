import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlignLeft, FileText, Moon, Printer, Sun, X } from 'lucide-react';
import { CVReaderView } from './CVReaderView';
import './CVModal.css';

/** Full-screen CV window: the A4 document (iframe) or a reader view, with print and theme. */
export const CVModal = ({ open, onClose }) => {
  const [isDark, setIsDark] = useState(false);
  const [viewMode, setViewMode] = useState('document');
  const closeBtn = useRef(null);
  const printFrame = useRef(null);
  const isReader = viewMode === 'reader';

  // Lock the page behind the window, keep its scroll position, restore focus on close.
  useEffect(() => {
    if (!open) return undefined;
    const returnFocus = document.activeElement;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    window.__lenis?.stop();
    html.style.overflow = 'hidden';
    closeBtn.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      html.style.overflow = prevOverflow;
      window.__lenis?.start();
      returnFocus?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  useEffect(
    () => () => {
      printFrame.current?.remove();
      printFrame.current = null;
    },
    [],
  );

  if (!open) return null;

  const handlePrint = () => {
    if (!isReader) {
      document.getElementById('cv-frame')?.contentWindow?.print();
      return;
    }
    // Reader view prints the A4 document, always light.
    let frame = printFrame.current;
    if (!frame) {
      frame = document.createElement('iframe');
      frame.className = 'cv-print-frame';
      frame.title = 'CV for printing';
      document.body.appendChild(frame);
      printFrame.current = frame;
    }
    frame.onload = () => {
      try {
        frame.contentDocument.body.classList.remove('dark-mode');
        setTimeout(() => frame.contentWindow.print(), 200);
      } catch {
        /* cross-origin safety */
      }
    };
    frame.src = `/cv/resume.html?theme=light&v=${Date.now()}`;
  };

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    try {
      document.getElementById('cv-frame')?.contentWindow?.toggleTheme?.(next);
    } catch {
      /* cross-frame safety */
    }
  };

  return createPortal(
    <div
      className="cvm"
      role="dialog"
      aria-modal="true"
      aria-label="Curriculum vitae"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="cvm__window">
        <div className="cvm__bar">
          <span className="cvm__title">Curriculum vitae</span>

          <div className="cvm__seg" role="group" aria-label="View">
            <button type="button" aria-label="Document" aria-pressed={!isReader} onClick={() => setViewMode('document')}>
              <FileText aria-hidden="true" />
              <span>Document</span>
            </button>
            <button type="button" aria-label="Reader" aria-pressed={isReader} onClick={() => setViewMode('reader')}>
              <AlignLeft aria-hidden="true" />
              <span>Reader</span>
            </button>
          </div>

          <div className="cvm__actions">
            <button type="button" className="cvm__btn" aria-label="Print or save PDF" onClick={handlePrint}>
              <Printer aria-hidden="true" />
              <span>Print or save PDF</span>
            </button>
            <button
              type="button"
              className="cvm__icon"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch CV to light' : 'Switch CV to dark'}
            >
              {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            </button>
            <button ref={closeBtn} type="button" className="cvm__icon" onClick={onClose} aria-label="Close CV">
              <X aria-hidden="true" />
            </button>
          </div>
        </div>

        {isReader ? (
          <CVReaderView isDark={isDark} />
        ) : (
          <iframe
            id="cv-frame"
            className="cvm__frame"
            src={`/cv/resume.html?theme=${isDark ? 'dark' : 'light'}`}
            title="Md. Abdur Rahim, curriculum vitae"
          />
        )}
      </div>
    </div>,
    document.body,
  );
};
