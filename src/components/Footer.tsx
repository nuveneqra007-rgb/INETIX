import { ArrowUpRight, Clock, MapPin, Phone, ShieldCheck } from 'lucide-react';
import type { MouseEvent } from 'react';
import { LEGAL_DOCUMENTS, LEGAL_DOC_ORDER, type LegalDocId } from '../data/legal';
import { WHATSAPP_PHONE } from '../utils/format';
import { KxMark } from './Navbar';

interface FooterProps {
  onOpenLegal?: (doc: LegalDocId) => void;
}

const BUY_LINKS = [
  { href: '#catalogo', label: 'Todos los productos' },
  { href: '#objetivos', label: 'Por objetivo' },
  { href: '#stack', label: 'Combos listos (−15%)' },
  { href: '#stack', label: 'Armar combo a medida' },
] as const;

const HELP_LINKS: Array<
  | { href: string; label: string; legalDoc?: undefined }
  | { href: string; label: string; legalDoc: LegalDocId }
> = [
  { href: '#faq', label: 'Preguntas frecuentes' },
  { href: '#faq', label: 'Envíos y entregas' },
  { href: '#devoluciones', label: 'Devoluciones y garantía', legalDoc: 'devoluciones' },
];

const RD_COVERAGE_ZONES = [
  {
    region: 'Gran Santo Domingo',
    detail: 'Entrega en 24 h · Pago contra entrega',
  },
  {
    region: 'Santiago & Cibao',
    detail: '24–48 h · MetroPac / Caribe Tours',
  },
  {
    region: 'Punta Cana & Este',
    detail: '24–48 h · Envío asegurado',
  },
  {
    region: 'Todo el país',
    detail: 'Envío gratis desde RD$3,500',
  },
] as const;

const PAYMENT_METHODS = ['Contra entrega', 'Popular', 'BHD', 'Banreservas'] as const;

export function Footer({ onOpenLegal }: FooterProps) {
  const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
    'Hola KINETIX, quiero asesoría para mi pedido de suplementos.'
  )}`;

  const handleLegalClick = (event: MouseEvent<HTMLAnchorElement>, doc: LegalDocId) => {
    if (!onOpenLegal) return;
    event.preventDefault();
    onOpenLegal(doc);
  };

  return (
    <footer className="relative overflow-hidden border-t border-[#1E232E] bg-[#080A0D] pt-18 text-[#9AA2B1]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Structured 4-Column Architectural Grid (Universal Fitness clarity in KINETIX Obsidian) */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Col 1: Brand & Direct Contact */}
          <div className="lg:col-span-4">
            <a
              href="#inicio"
              className="group inline-flex items-center gap-2.5 text-[#F4F5F7]"
              aria-label="KINETIX — volver arriba"
            >
              <KxMark
                variant="dark"
                className="h-8 w-8 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
              />
              <span className="text-[17px] font-extrabold tracking-[0.14em] uppercase">KINETIX</span>
            </a>

            <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-[#8D94A2]">
              Suplementación deportiva multi-marca 100% original y sellada de fábrica en República
              Dominicana.
            </p>

            <ul className="mt-5 space-y-2.5 text-[13px] text-[#B6BCC8]">
              <li className="flex items-center gap-2.5">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#636B7B]" aria-hidden="true" />
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tabular-nums transition-colors hover:text-[#F4F5F7]"
                >
                  +1 (809) 631-4386
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#636B7B]" aria-hidden="true" />
                <span>Santo Domingo, Distrito Nacional, RD</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#636B7B]" aria-hidden="true" />
                <span>Lun – Sáb · 8:30 a.m. – 6:00 p.m. AST</span>
              </li>
            </ul>
          </div>

          {/* Col 2: Comprar */}
          <div className="lg:col-span-2">
            <p className="text-xs font-bold tracking-[0.06em] text-[#F4F5F7]">Comprar</p>
            <ul className="mt-4 space-y-2.5 text-[13.5px]">
              {BUY_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-[#8D94A2] transition-colors duration-150 hover:text-[#F4F5F7]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Ayuda */}
          <div className="lg:col-span-2">
            <p className="text-xs font-bold tracking-[0.06em] text-[#F4F5F7]">Ayuda</p>
            <ul className="mt-4 space-y-2.5 text-[13.5px]">
              {HELP_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={
                      link.legalDoc
                        ? (event) => handleLegalClick(event, link.legalDoc)
                        : undefined
                    }
                    className="text-[#8D94A2] transition-colors duration-150 hover:text-[#F4F5F7]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#8D94A2] transition-colors duration-150 hover:text-[#F4F5F7]"
                >
                  <span>Contacto WhatsApp</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Cobertura y Despacho RD (relocated cleanly from FAQ banner) */}
          <div className="lg:col-span-4">
            <p className="text-xs font-bold tracking-[0.06em] text-[#F4F5F7]">
              Cobertura y despacho en RD
            </p>
            <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
              {RD_COVERAGE_ZONES.map((zone) => (
                <div key={zone.region}>
                  <p className="text-[13px] font-semibold text-[#E6E9EF]">{zone.region}</p>
                  <p className="mt-0.5 text-xs leading-snug text-[#8D94A2] tabular-nums">
                    {zone.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-[3px] border border-[#2C3342] bg-[#0E1117] px-4 text-xs font-semibold text-[#F4F5F7] transition-colors duration-150 hover:border-[#F4F5F7] hover:bg-[#F4F5F7] hover:text-[#080A0D] active:scale-[0.97]"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-[1px] bg-[#C8FF00]"
                />
                <span>Atención directa por WhatsApp</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal, Nutritional Notice & Accepted Payments Strip */}
        <div className="mt-14 border-t border-[#1E232E] pt-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2.5 text-xs text-[#6E7584]">
              <p className="tabular-nums text-[#8D94A2]">
                © {new Date().getFullYear()} KINETIX RD · Todos los derechos reservados.
              </p>
              <nav aria-label="Enlaces legales" className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                {LEGAL_DOC_ORDER.map((docId) => {
                  const legalDoc = LEGAL_DOCUMENTS[docId];
                  return (
                    <a
                      key={docId}
                      href={legalDoc.hash}
                      onClick={(event) => handleLegalClick(event, docId)}
                      className="text-xs font-medium text-[#9AA2B1] transition-colors duration-150 hover:text-[#F4F5F7]"
                    >
                      {legalDoc.shortLabel}
                    </a>
                  );
                })}
              </nav>
              <p className="max-w-[70ch] text-[11.5px] leading-relaxed text-[#636B7B]">
                Aviso nutricional: suplementos deportivos formulados para adultos sanos. No
                sustituyen una alimentación balanceada ni tratamiento médico.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-medium text-[#6E7584]">Aceptamos:</span>
              {PAYMENT_METHODS.map((method) => (
                <span
                  key={method}
                  className="rounded-[2px] border border-[#1E232E] bg-[#0E1117] px-2.5 py-1 text-[11px] font-semibold text-[#C8CDD6]"
                >
                  {method}
                </span>
              ))}
              <span className="inline-flex items-center gap-1 rounded-[2px] border border-[#1E232E] bg-[#0E1117] px-2.5 py-1 text-[11px] font-semibold text-[#9AA2B1]">
                <ShieldCheck className="h-3 w-3 text-[#C8FF00]" aria-hidden="true" />
                <span>Originales</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Monumental Bottom-Bleed KINETIX Architectural Watermark (preserved original subtle backdrop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none mt-8 overflow-hidden select-none text-center"
      >
        <span className="block -mb-[0.16em] bg-gradient-to-b from-white/[0.09] to-white/[0.015] bg-clip-text font-sans text-[clamp(4.5rem,17vw,14.5rem)] font-black tracking-[0.06em] whitespace-nowrap text-transparent leading-none">
          KINETIX
        </span>
      </div>
    </footer>
  );
}
