import { ArrowUpRight } from 'lucide-react';
import { WHATSAPP_PHONE } from '../utils/format';
import { KxMark } from './Navbar';

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#161513] pt-16 pb-10 text-[#A8A298]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a
              href="#inicio"
              className="inline-flex items-center gap-2.5 text-[#F5F2EB]"
              aria-label="KINETIX — volver arriba"
            >
              <KxMark variant="light" className="h-8 w-8" />
              <span className="text-[16px] font-bold tracking-[0.2em]">KINETIX</span>
            </a>
            <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-[#B5B0A6]">
              Nutrición deportiva de pureza verificada por lote (ISO/IEC 17025). Formulado y
              despachado directamente en República Dominicana.
            </p>
            <p className="mt-4 font-mono text-[11px] tracking-[0.06em] text-[#E07A52]">
              Santo Domingo, DN · Despacho 24–48 h a todo el país
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#F5F2EB] uppercase">
              Tienda
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="#objetivos" className="transition-colors hover:text-[#F5F2EB]">
                  Objetivos
                </a>
              </li>
              <li>
                <a href="#catalogo" className="transition-colors hover:text-[#F5F2EB]">
                  Catálogo
                </a>
              </li>
              <li>
                <a href="#stack" className="transition-colors hover:text-[#F5F2EB]">
                  Combos (−15%)
                </a>
              </li>
              <li>
                <a href="#calculadora" className="transition-colors hover:text-[#F5F2EB]">
                  Calculadora de dosis
                </a>
              </li>
              <li>
                <a href="#ciencia" className="transition-colors hover:text-[#F5F2EB]">
                  Verificador de lote (COA)
                </a>
              </li>
            </ul>
          </div>

          {/* Direct Support Column */}
          <div className="md:col-span-4">
            <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#F5F2EB] uppercase">
              Despacho &amp; Soporte RD
            </p>
            <div className="mt-4 space-y-3 text-xs leading-relaxed">
              <a
                href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
                  'Hola KINETIX, tengo una consulta sobre los suplementos.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-full border border-[#E07A52]/40 bg-[#E07A52]/12 px-4 py-2 font-mono text-xs font-medium tabular-nums text-[#E07A52] transition-colors hover:bg-[#B85A34] hover:text-[#F5F2EB]"
              >
                <span>WhatsApp RD · +1 (809) 631-4386</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
              <p>
                <span className="text-[#F5F2EB]">Pagos:</span> Contra entrega en Gran Santo Domingo
                y transferencias (Popular, BHD, Banreservas).
              </p>
              <p>
                <span className="text-[#F5F2EB]">Horario:</span> Lunes a Sábado, 8:30 a.m. – 6:00
                p.m. AST.
              </p>
            </div>
          </div>
        </div>

        {/* Responsible Nutritional Disclaimer */}
        <div className="mt-12 border-t border-white/[0.08] pt-6 text-xs leading-relaxed text-[#8C877E]">
          <p>
            <strong className="font-medium text-[#B5B0A6]">Aviso nutricional responsable:</strong>{' '}
            Los productos KINETIX son suplementos alimenticios para adultos sanos. No sustituyen una
            alimentación balanceada ni diagnostican, tratan o previenen enfermedades. Consulta a tu
            médico en caso de condición preexistente, embarazo o lactancia.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums text-[#6E6A63]">
            <span>© {new Date().getFullYear()} KINETIX RD. Todos los derechos reservados.</span>
            <span>ISO/IEC 17025 VERIFIED BATCHES</span>
          </div>
        </div>

        {/* Subtle Monumental Watermark */}
        <div
          aria-hidden="true"
          className="mt-8 overflow-hidden border-t border-white/[0.06] pt-4 text-center font-sans text-[clamp(3.2rem,13vw,10.5rem)] font-bold tracking-[0.16em] whitespace-nowrap text-white/[0.035] select-none leading-none"
        >
          KINETIX
        </div>
      </div>
    </footer>
  );
}
