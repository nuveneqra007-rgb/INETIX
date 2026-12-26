import { useState } from 'react';
import { MapPin, Plus } from 'lucide-react';
import type { FaqItem } from '../types/store';

interface ReviewsAndFaqProps {
  faqItems: FaqItem[];
}

const RD_LOGISTICS_ZONES = [
  { zone: 'Gran Santo Domingo', eta: 'Entrega 24h · Pago contra entrega' },
  { zone: 'Santiago & Cibao', eta: '24–48h · MetroPac / Caribe Tours' },
  { zone: 'Punta Cana & Este', eta: '24–48h · Envío asegurado' },
  { zone: 'Todo el país', eta: 'Envío gratis desde RD$3,500' },
] as const;

export function ReviewsAndFaq({ faqItems }: ReviewsAndFaqProps) {
  const [openFaqId, setOpenFaqId] = useState<string>(faqItems[0]?.id ?? '');

  return (
    <section id="faq" className="border-t border-[#E4DFD4] bg-[#F5F2EB] py-16 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* RD Logistics Coverage Strip */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#DDD7CB] bg-[#EAE5DA] p-4 sm:grid-cols-2 lg:grid-cols-4">
          {RD_LOGISTICS_ZONES.map((item) => (
            <div
              key={item.zone}
              className="flex items-start gap-2.5 rounded-xl bg-[#FFFFFF] px-4 py-3.5"
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B85A34]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#161513]">{item.zone}</p>
                <p className="mt-0.5 font-mono text-[11px] text-[#57534E]">{item.eta}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Clean Practical Shopping FAQ */}
        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#B85A34] uppercase">
              04 / Envíos &amp; Preguntas
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-[#161513] sm:text-3xl">
              Preguntas{' '}
              <span className="kx-serif font-normal text-[#B85A34]">frecuentes.</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
              Todo lo que necesitas saber sobre envíos, pago contra entrega y autenticidad antes de
              hacer tu pedido.
            </p>
          </div>

          <div className="divide-y divide-[#E4DFD4] overflow-hidden rounded-2xl border border-[#E4DFD4] bg-[#FFFFFF] lg:col-span-8">
            {faqItems.map((item, idx) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    className="group flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors duration-150 hover:bg-[#F5F2EB]/65 sm:px-6"
                  >
                    <div className="flex items-baseline gap-3.5">
                      <span className="font-mono text-xs tabular-nums text-[#B85A34]">
                        0{idx + 1}
                      </span>
                      <span className="text-sm font-semibold tracking-[-0.01em] text-[#161513] sm:text-[15.5px]">
                        {item.question}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,border-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen
                          ? 'rotate-45 border-[#161513] bg-[#161513] text-[#F5F2EB]'
                          : 'border-[#DDD7CB] text-[#57534E] group-hover:border-[#161513] group-hover:text-[#161513]'
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </button>

                  <div className="kx-collapse" data-open={isOpen}>
                    <div>
                      <div className="pr-8 pb-5 pl-12 text-sm leading-relaxed text-[#57534E] sm:pr-12 sm:pl-14">
                        {item.answer}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
