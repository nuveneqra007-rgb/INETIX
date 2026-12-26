import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { WHATSAPP_PHONE } from '../utils/format';
import { useMagnetic } from '../utils/motion';
import { KxMark } from './Navbar';

const PAYMENT_CHIPS = ['Contra entrega', 'Popular', 'BHD', 'Banreservas'] as const;

const FOOTER_LINKS = [
  { href: '#objetivos', label: 'Entrena por objetivo' },
  { href: '#catalogo', label: 'Catálogo multi-marca' },
  { href: '#stack', label: 'Combos (−15%)' },
  { href: '#faq', label: 'Envíos y preguntas' },
] as const;

export function Footer() {
  const whatsappMagnetic = useMagnetic<HTMLAnchorElement>(4);

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#080A0D] pt-20 text-[#9BA2B0]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a
              href="#inicio"
              className="group inline-flex items-center gap-2.5 text-[#F4F5F7]"
              aria-label="KINETIX — volver arriba"
            >
              <KxMark
                variant="dark"
                className="h-8 w-8 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
              />
              <span className="text-[17px] font-extrabold tracking-[0.14em] uppercase">KINETIX</span>
            </a>

            <p className="mt-5 max-w-[38ch] text-sm leading-[1.65] text-[#8D94A2]">
              Suplementación deportiva multi-marca 100% original en República Dominicana. Combina
              creatina, proteína y pre-entreno con hasta 15% de ahorro directo.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.06em] text-[#C8CDD6] uppercase">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C8FF00] shadow-[0_0_8px_rgba(200,255,0,0.65)]"
              />
              <span>Santo Domingo, DN · Despacho 24–48 h a todo RD</span>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#D5D9E2] uppercase">
              Explorar
            </p>
            <ul className="mt-5 space-y-3 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="group relative inline-flex items-center text-[#8D94A2] transition-colors duration-150 hover:text-[#F4F5F7]"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-3 h-1 w-1 rounded-full bg-[#C8FF00] opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                    />
                    <span className="transition-transform duration-150 group-hover:translate-x-0.5">
                      {link.label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Support & Payment Chips Column */}
          <div className="md:col-span-4">
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#D5D9E2] uppercase">
              Pedidos &amp; Soporte RD
            </p>

            <div className="mt-5">
              <a
                ref={whatsappMagnetic.ref}
                onMouseMove={whatsappMagnetic.onMouseMove}
                onMouseLeave={whatsappMagnetic.onMouseLeave}
                href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
                  'Hola KINETIX, quiero asesoría para armar mi combo de suplementos.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="kx-sheen group inline-flex h-11 items-center gap-2 rounded-full bg-[#C8FF00] px-5 font-mono text-xs font-bold tabular-nums text-[#0B0D10] hover:bg-[#D8FF42] active:scale-[0.96]"
              >
                <span>WhatsApp RD · +1 (809) 631-4386</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>

              <div className="mt-5">
                <p className="text-xs font-semibold text-[#D5D9E2]">Pagos</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PAYMENT_CHIPS.map((method) => (
                    <span
                      key={method}
                      className="rounded-md border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-[#A6ACB8]"
                    >
                      {method}
                    </span>
                  ))}
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#8D94A2]">
                <span className="font-semibold text-[#D5D9E2]">Horario:</span> Lunes a Sábado, 8:30
                a.m. – 6:00 p.m. AST.
              </p>
            </div>
          </div>
        </div>

        {/* Responsible Nutritional Disclaimer + Verified Seal */}
        <div className="mt-14 border-t border-white/[0.08] pt-6 text-xs leading-relaxed text-[#6E7584]">
          <p>
            <strong className="font-medium text-[#9BA2B0]">Aviso nutricional:</strong> Los
            suplementos deportivos están formulados para adultos sanos y no sustituyen una
            alimentación balanceada. Consulta a tu médico en caso de condición preexistente,
            embarazo o lactancia.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] tabular-nums text-[#636A78]">
            <span>© {new Date().getFullYear()} KINETIX RD. Todos los derechos reservados.</span>
            <span className="inline-flex items-center gap-1.5 tracking-[0.06em] text-[#8D94A2] uppercase">
              <ShieldCheck className="h-3.5 w-3.5 text-[#8D94A2]" aria-hidden="true" />
              100% MARCAS ORIGINALES SELLADAS
            </span>
          </div>
        </div>
      </div>

      {/* Monumental Bottom-Bleed KINETIX Architectural Watermark */}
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
