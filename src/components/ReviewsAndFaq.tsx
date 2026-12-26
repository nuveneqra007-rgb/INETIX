import { useLayoutEffect, useRef, useState } from 'react';
import { CheckCircle2, MapPin, Plus, Star } from 'lucide-react';
import type { CatalogFilter, FaqItem, ReviewItem } from '../types/store';
import { Reveal } from './Reveal';

interface ReviewsAndFaqProps {
  reviews: ReviewItem[];
  faqItems: FaqItem[];
}

const REVIEW_FILTERS: CatalogFilter[] = [
  'Todos',
  'Creatina',
  'Proteína',
  'Pre-entreno',
  'Recuperación',
];

const RD_LOGISTICS_ZONES = [
  { zone: 'Gran Santo Domingo', eta: 'Entrega 24h · Pago contra entrega' },
  { zone: 'Santiago & Cibao', eta: '24–48h · MetroPac / Caribe Tours' },
  { zone: 'Punta Cana & Este', eta: '24–48h · Envío asegurado' },
  { zone: 'Todo el país', eta: 'Gratis desde RD$3,500' },
] as const;

export function ReviewsAndFaq({ reviews, faqItems }: ReviewsAndFaqProps) {
  const [selectedFilter, setSelectedFilter] = useState<CatalogFilter>('Todos');
  const [openFaqId, setOpenFaqId] = useState<string>(faqItems[0]?.id ?? '');

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [tabPill, setTabPill] = useState<{ left: number; width: number }>({ left: 4, width: 64 });

  useLayoutEffect(() => {
    const el = tabRefs.current[selectedFilter];
    if (!el) return;
    setTabPill({ left: el.offsetLeft, width: el.offsetWidth });
  }, [selectedFilter]);

  const filteredReviews =
    selectedFilter === 'Todos'
      ? reviews
      : reviews.filter((review) => review.category === selectedFilter);

  return (
    <section id="resenas" className="bg-[#F5F2EB] py-20 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Verified Reviews Header */}
        <div className="flex flex-col gap-6 border-b border-[#E4DFD4] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#B85A34] uppercase">
              06 / Comunidad RD
            </p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.035em] text-[#161513] sm:text-[38px] sm:leading-[1.08]">
              Resultados reales,{' '}
              <span className="kx-serif font-normal text-[#B85A34]">trazados por lote.</span>
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#57534E]">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#161513] px-2.5 py-0.5 font-mono font-semibold tabular-nums text-[#F5F2EB]">
                <Star className="h-3 w-3 fill-[#E07A52] text-[#E07A52]" aria-hidden="true" />
                4.94 / 5.0
              </span>
              <span>Atletas, médicos y preparadores físicos en República Dominicana</span>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filtrar reseñas por producto"
            className="kx-scroller relative inline-flex max-w-full items-center overflow-x-auto rounded-full border border-[#DDD7CB] bg-[#EAE5DA] p-1"
          >
            <span
              aria-hidden="true"
              style={{
                transform: `translateX(${tabPill.left}px)`,
                width: `${tabPill.width}px`,
              }}
              className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-[#161513] shadow-xs transition-[transform,width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            {REVIEW_FILTERS.map((filter) => {
              const active = selectedFilter === filter;
              return (
                <button
                  key={filter}
                  ref={(el) => {
                    tabRefs.current[filter] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedFilter(filter)}
                  className={`relative z-10 h-8 shrink-0 rounded-full px-3.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                    active ? 'text-[#F5F2EB]' : 'text-[#57534E] hover:text-[#161513]'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Balanced 3x2 Reviews Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredReviews.map((review, index) => (
            <Reveal key={review.id} delay={Math.min(index, 5) * 50} className="h-full">
              <article className="kx-lift flex h-full flex-col justify-between rounded-2xl border border-[#E4DFD4] bg-[#FFFFFF] p-6">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div
                      className="flex items-center gap-0.5 text-[#B85A34]"
                      aria-label={`${review.rating} de 5 estrellas`}
                    >
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F2EB] px-2.5 py-0.5 font-mono text-[10.5px] tabular-nums text-[#57534E]">
                      <CheckCircle2 className="h-3 w-3 text-[#B85A34]" aria-hidden="true" />
                      {review.verifiedBatch}
                    </span>
                  </div>

                  <h3 className="mt-3.5 text-[16px] font-semibold leading-snug tracking-[-0.015em] text-[#161513]">
                    “{review.headline}”
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#57534E]">
                    {review.body}
                  </p>
                </div>

                <div className="mt-6 border-t border-[#ECE7DC] pt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-[#161513]">{review.author}</p>
                    <span className="font-mono text-[10.5px] text-[#8C877E]">{review.date}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#57534E]">
                    {review.role} · {review.city}
                  </p>
                  <p className="mt-1.5 font-mono text-[11px] font-medium text-[#B85A34]">
                    {review.productUsed}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* RD Logistics Coverage Strip */}
        <div className="mt-12 grid grid-cols-1 gap-3 rounded-2xl border border-[#DDD7CB] bg-[#EAE5DA] p-4 sm:grid-cols-2 lg:grid-cols-4">
          {RD_LOGISTICS_ZONES.map((item) => (
            <div
              key={item.zone}
              className="flex items-start gap-2.5 rounded-xl bg-[#F5F2EB] px-4 py-3.5"
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B85A34]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#161513]">{item.zone}</p>
                <p className="mt-0.5 font-mono text-[11px] text-[#57534E]">{item.eta}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Smooth Grid-Animated FAQ Accordion */}
        <div
          id="faq"
          className="mt-20 grid grid-cols-1 gap-10 border-t border-[#E4DFD4] pt-16 lg:grid-cols-12"
        >
          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#B85A34] uppercase">
              07 / Logística &amp; Uso
            </p>
            <h2 className="mt-2.5 text-2xl font-semibold tracking-[-0.03em] text-[#161513] sm:text-3xl">
              Preguntas{' '}
              <span className="kx-serif font-normal text-[#B85A34]">frecuentes.</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
              Dudas clave sobre pureza 200 Mesh, envíos 24–48 h y pago contra entrega en República
              Dominicana.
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
