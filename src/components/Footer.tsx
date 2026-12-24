import { WHATSAPP_PHONE } from '../utils/format';

export function Footer() {
  return (
    <footer className="border-t border-[#E4E4DF] bg-[#F6F6F3] py-14 text-[#52555A]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a
              href="#inicio"
              className="text-base font-bold tracking-[0.14em] text-[#111214]"
            >
              KINETIX LABS
            </a>
            <p className="mt-3 max-w-[40ch] text-sm leading-relaxed text-[#52555A]">
              Suplementación deportiva de precisión con pureza analítica verificada por lote.
              Distribución oficial en Santo Domingo y toda República Dominicana.
            </p>
            <p className="mt-4 font-mono text-xs tabular-nums text-[#52555A]">
              Santo Domingo, DN · Despacho nacional 24–48h
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-[#111214]">Secciones</p>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <a href="#catalogo" className="transition-colors hover:text-[#111214]">
                  Catálogo clínico
                </a>
              </li>
              <li>
                <a href="#calculadora" className="transition-colors hover:text-[#111214]">
                  Calculadora de dosis
                </a>
              </li>
              <li>
                <a href="#stack" className="transition-colors hover:text-[#111214]">
                  Armador de Stack
                </a>
              </li>
              <li>
                <a href="#ciencia" className="transition-colors hover:text-[#111214]">
                  Certificados de lote (COA)
                </a>
              </li>
              <li>
                <a href="#faq" className="transition-colors hover:text-[#111214]">
                  Preguntas frecuentes
                </a>
              </li>
            </ul>
          </div>

          {/* Direct Support Column */}
          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-[#111214]">Atención y Pedidos RD</p>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <a
                  href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
                    'Hola KINETIX LABS, tengo una consulta sobre los suplementos.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs tabular-nums text-[#0F766E] underline decoration-[#0F766E]/40 underline-offset-4 hover:text-[#0C625B]"
                >
                  WhatsApp Directo: +1 (809) 631-4386
                </a>
              </li>
              <li className="text-xs">
                Pagos aceptados: Contra entrega, Banco Popular, BHD y Banreservas.
              </li>
              <li className="text-xs">
                Horario de despacho: Lunes a Sábado, 8:30 a.m. – 6:00 p.m.
              </li>
            </ul>
          </div>
        </div>

        {/* Responsible Nutritional Disclaimer */}
        <div className="mt-12 border-t border-[#E4E4DF] pt-6 text-xs leading-relaxed text-[#52555A]">
          <p>
            <strong className="font-semibold text-[#111214]">
              Aviso nutricional responsable:
            </strong>{' '}
            Los productos KINETIX LABS son suplementos alimenticios diseñados para complementar
            planes de nutrición y entrenamiento en adultos sanos. No sustituyen una dieta
            equilibrada ni están destinados a diagnosticar, tratar, curar o prevenir ninguna
            enfermedad. Si presentas alguna condición renal, cardiovascular o estás en período de
            gestación o lactancia, consulta a tu médico antes de iniciar su consumo.
          </p>
          <p className="mt-4 font-mono text-[11px] tabular-nums text-[#52555A]">
            © {new Date().getFullYear()} KINETIX LABS RD. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
