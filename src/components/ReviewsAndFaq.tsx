import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { FaqItem } from '../types/store';

interface ReviewsAndFaqProps {
  faqItems: FaqItem[];
}

export function ReviewsAndFaq({ faqItems }: ReviewsAndFaqProps) {
  const [openFaqId, setOpenFaqId] = useState<string>(faqItems[0]?.id ?? '');

  return (
    <section id="faq" className="border-t border-[#DFE2E8] bg-[#F1F2F4] py-16 sm:py-22">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-2">
              <span className="h-[3px] w-4 rounded-full bg-[#FF441F]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#555B66] uppercase">
                ENVÍOS RD &amp; DUDAS
              </span>
            </div>
            <h2 className="kx-display mt-1.5 text-3xl text-[#0B0D10] sm:text-4xl">
              Preguntas <span className="text-[#FF441F]">frecuentes.</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#555B66]">
              Entregas rápidas en todo RD, pago contra entrega en efectivo o transferencia y
              productos 100% sellados de fábrica.
            </p>
          </div>

          <div className="divide-y divide-[#DFE2E8] overflow-hidden rounded-2xl border border-[#DFE2E8] bg-[#FFFFFF] lg:col-span-8">
            {faqItems.map((item, idx) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    className="group flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors duration-150 hover:bg-[#F1F2F4]/70 sm:px-6"
                  >
                    <div className="flex items-baseline gap-3.5">
                      <span className="font-mono text-xs font-bold tabular-nums text-[#FF441F]">
                        0{idx + 1}
                      </span>
                      <span className="text-sm font-bold tracking-[-0.01em] text-[#0B0D10] sm:text-[15.5px]">
                        {item.question}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,border-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen
                          ? 'rotate-45 border-[#0B0D10] bg-[#0B0D10] text-[#C8FF00]'
                          : 'border-[#DFE2E8] text-[#555B66] group-hover:border-[#0B0D10] group-hover:text-[#0B0D10]'
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </button>

                  <div className="kx-collapse" data-open={isOpen}>
                    <div>
                      <div className="pr-8 pb-5 pl-12 text-sm leading-relaxed text-[#555B66] sm:pr-12 sm:pl-14">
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
