import { ArrowUpRight } from 'lucide-react';
import { WHATSAPP_PHONE } from '../utils/format';
import { KxMark } from './Navbar';

export function Footer() {
  return (
    <footer className="kx-urban-grid relative overflow-hidden border-t border-white/10 bg-[#0B0D10] pt-16 pb-10 text-[#9BA2B0]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a
              href="#inicio"
              className="inline-flex items-center gap-2.5 text-[#F4F5F7]"
              aria-label="KINETIX — volver arriba"
            >
              <KxMark variant="dark" className="h-9 w-9" />
              <span className="text-[17px] font-extrabold tracking-[0.14em] uppercase">KINETIX</span>
            </a>
            <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-[#A6ACB8]">
              Suplementación deportiva multi-marca 100% original en República Dominicana. Combina
              creatina, proteína y pre-entreno con hasta 15% de ahorro directo.
            </p>
            <p className="mt-4 font-mono text-[11px] font-bold tracking-[0.06em] text-[#C8FF00] uppercase">
              Santo Domingo, DN · Despacho 24–48 h a todo RD
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#F4F5F7] uppercase">
              Explorar
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="#objetivos" className="transition-colors hover:text-[#C8FF00]">
                  Entrena por objetivo
                </a>
              </li>
              <li>
                <a href="#catalogo" className="transition-colors hover:text-[#C8FF00]">
                  Catálogo multi-marca
                </a>
              </li>
              <li>
                <a href="#stack" className="transition-colors hover:text-[#C8FF00]">
                  Arena de Combos (−15%)
                </a>
              </li>
              <li>
                <a href="#faq" className="transition-colors hover:text-[#C8FF00]">
                  Envíos y preguntas
                </a>
              </li>
            </ul>
          </div>

          {/* Direct Support Column */}
          <div className="md:col-span-4">
            <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#F4F5F7] uppercase">
              Pedidos &amp; Soporte RD
            </p>
            <div className="mt-4 space-y-3 text-xs leading-relaxed">
              <a
                href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
                  'Hola KINETIX, quiero asesoría para armar mi combo de suplementos.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-full bg-[#C8FF00] px-4 py-2.5 font-mono text-xs font-bold tabular-nums text-[#0B0D10] transition-colors hover:bg-[#D8FF42]"
              >
                <span>WhatsApp RD · +1 (809) 631-4386</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
              <p>
                <span className="font-semibold text-[#F4F5F7]">Pagos:</span> Contra entrega en Gran
                Santo Domingo y transferencias (Popular, BHD, Banreservas).
              </p>
              <p>
                <span className="font-semibold text-[#F4F5F7]">Horario:</span> Lunes a Sábado, 8:30
                a.m. – 6:00 p.m. AST.
              </p>
            </div>
          </div>
        </div>

        {/* Responsible Nutritional Disclaimer */}
        <div className="mt-12 border-t border-white/10 pt-6 text-xs leading-relaxed text-[#7D8494]">
          <p>
            <strong className="font-semibold text-[#A6ACB8]">Aviso nutricional:</strong> Los
            suplementos deportivos están formulados para adultos sanos y no sustituyen una
            alimentación balanceada. Consulta a tu médico en caso de condición preexistente,
            embarazo o lactancia.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums text-[#636A78]">
            <span>© {new Date().getFullYear()} KINETIX RD. Todos los derechos reservados.</span>
            <span className="text-[#C8FF00]/80">100% MARCAS ORIGINALES SELLADAS</span>
          </div>
        </div>

        {/* Monumental Urban Athletic Watermark */}
        <div
          aria-hidden="true"
          className="kx-display mt-8 overflow-hidden border-t border-white/[0.06] pt-4 text-center text-[clamp(4rem,16vw,13rem)] tracking-[0.08em] whitespace-nowrap text-white/[0.04] select-none"
        >
          KINETIX
        </div>
      </div>
    </footer>
  );
}
