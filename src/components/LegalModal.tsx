import { ArrowUpRight, CheckCircle2, FileText, RotateCcw, ShieldCheck, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LEGAL_DOCUMENTS, LEGAL_DOC_ORDER, type LegalDocId } from '../data/legal';
import { WHATSAPP_PHONE } from '../utils/format';

interface LegalModalProps {
  activeDoc: LegalDocId | null;
  onSelectDoc: (doc: LegalDocId) => void;
  onClose: () => void;
}

const DOC_ICONS: Record<LegalDocId, typeof FileText> = {
  terminos: FileText,
  privacidad: ShieldCheck,
  devoluciones: RotateCcw,
};

const MOBILE_TAB_LABELS: Record<LegalDocId, string> = {
  terminos: 'Términos',
  privacidad: 'Privacidad',
  devoluciones: 'Devoluciones',
};

export function LegalModal({ activeDoc, onSelectDoc, onClose }: LegalModalProps) {
  const [renderedDoc, setRenderedDoc] = useState<LegalDocId | null>(activeDoc);
  const [isClosing, setIsClosing] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeDoc) {
      setRenderedDoc(activeDoc);
      setIsClosing(false);
    } else if (renderedDoc) {
      setIsClosing(true);
      const timer = window.setTimeout(() => {
        setRenderedDoc(null);
        setIsClosing(false);
      }, 190);
      return () => window.clearTimeout(timer);
    }
  }, [activeDoc, renderedDoc]);

  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [activeDoc]);

  useEffect(() => {
    if (!activeDoc) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeDoc, onClose]);

  if (!renderedDoc) return null;

  const doc = LEGAL_DOCUMENTS[renderedDoc];
  const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
    `Hola KINETIX, tengo una consulta sobre ${doc.shortLabel}.`
  )}`;

  return (
    <div
      className="kx-dossier-shell fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kx-legal-title"
    >
      {/* Obsidian Backdrop */}
      <button
        type="button"
        aria-label="Cerrar documento legal"
        onClick={onClose}
        className={`fixed inset-0 bg-[#080A0D]/72 backdrop-blur-[3px] ${
          isClosing ? 'kx-dossier-backdrop-exit' : 'kx-dossier-backdrop-enter'
        }`}
      />

      {/* Editorial Legal Dossier Panel (Mineral Gallery Sheet) */}
      <div
        className={`relative z-10 flex h-full w-full max-w-[700px] flex-col border-l border-[#DEDED8] bg-[#F6F6F3] text-[#0B0D10] shadow-[-24px_0_70px_rgba(0,0,0,0.4)] ${
          isClosing ? 'kx-dossier-exit' : 'kx-dossier-enter'
        }`}
      >
        {/* Sticky Obsidian Document Header + Clean Tab Switcher */}
        <div className="shrink-0 border-b border-[#1E232E] bg-[#0B0D10] px-5 pt-5 pb-4 text-[#F4F5F7] sm:px-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10.5px] font-semibold tracking-[0.14em] text-[#9AA2B1] uppercase">
                Documentación Legal · KINETIX RD
              </p>
              <h2
                id="kx-legal-title"
                className="mt-1.5 text-lg font-bold tracking-[-0.025em] text-[#F4F5F7] sm:text-xl"
              >
                {doc.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#D5D9E2] transition-colors duration-150 hover:border-white/40 hover:bg-white/10 hover:text-white active:scale-[0.95]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* 3-Document Segmented Switcher */}
          <div
            role="tablist"
            aria-label="Documentos legales de KINETIX RD"
            className="mt-4 flex flex-wrap gap-1.5"
          >
            {LEGAL_DOC_ORDER.map((docId) => {
              const item = LEGAL_DOCUMENTS[docId];
              const Icon = DOC_ICONS[docId];
              const isSelected = docId === doc.id;
              return (
                <button
                  key={docId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectDoc(docId)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 active:scale-[0.97] sm:px-3.5 ${
                    isSelected
                      ? 'border-[#C8FF00] bg-[#C8FF00] text-[#0B0D10]'
                      : 'border-white/14 bg-white/[0.04] text-[#B6BCC8] hover:border-white/30 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sm:hidden">{MOBILE_TAB_LABELS[docId]}</span>
                  <span className="hidden sm:inline">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Editorial Body */}
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto px-5 py-6 sm:px-7 sm:py-7"
        >
          {/* Metadata & Subtitle */}
          <div className="border-b border-[#E2E2DC] pb-5">
            <p className="text-sm leading-relaxed text-[#454A54]">{doc.subtitle}</p>
            <div className="mt-3.5 flex flex-col gap-1 font-mono text-[11px] text-[#666C78] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3">
              <span>Vigencia: {doc.updatedAt}</span>
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <span>{doc.jurisdiction}</span>
            </div>
          </div>

          {/* Plain-Language Summary Card ("En resumen") */}
          <div className="mt-5 rounded-[6px] border border-[#E2E2DC] bg-white p-4 sm:p-5">
            <p className="font-mono text-[10.5px] font-bold tracking-[0.12em] text-[#0B0D10] uppercase">
              En resumen
            </p>
            <ul className="mt-3 space-y-2.5">
              {doc.summaryPoints.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-[13.5px] leading-snug text-[#272B33]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0B0D10]"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Numbered Legal Clauses */}
          <div className="mt-7 space-y-6">
            {doc.sections.map((section) => (
              <article
                key={section.number}
                className="border-b border-[#E6E6E0] pb-6 last:border-b-0 last:pb-2"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs font-bold tracking-[0.06em] text-[#6E7584] tabular-nums">
                    {section.number}
                  </span>
                  <h3 className="text-[15.5px] font-bold tracking-[-0.015em] text-[#0B0D10]">
                    {section.heading}
                  </h3>
                </div>
                <div className="mt-2.5 space-y-2.5 pl-7 text-[13.5px] leading-[1.68] text-[#424752]">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Sticky Footer Action Bar */}
        <div
          style={{ paddingBottom: 'calc(0.875rem + env(safe-area-inset-bottom, 0px))' }}
          className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#E2E2DC] bg-white px-5 pt-3.5 sm:px-7"
        >
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B0D10] underline decoration-[#C5C7CE] underline-offset-4 transition-colors hover:decoration-[#0B0D10]"
          >
            <span>¿Dudas legales o de pedido? Escríbenos</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center justify-center rounded-full bg-[#0B0D10] px-5 text-xs font-bold text-[#F4F5F7] transition-colors duration-150 hover:bg-[#1E222B] active:scale-[0.96]"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
