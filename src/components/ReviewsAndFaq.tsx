import { useState } from 'react';
import { ChevronDown, Star } from 'lucide-react';
import type { CatalogFilter, FaqItem, ReviewItem } from '../types/store';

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

export function ReviewsAndFaq({ reviews, faqItems }: ReviewsAndFaqProps) {
  const [selectedFilter, setSelectedFilter] = useState<CatalogFilter>('Todos');
  const [openFaqId, setOpenFaqId] = useState<string>(faqItems[0]?.id ?? '');

  const filteredReviews =
    selectedFilter === 'Todos'
      ? reviews
      : reviews.filter((review) => review.category === selectedFilter);

  return (
    <section id="resenas" className="bg-[#F6F6F3] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Verified Reviews Header */}
        <div className="flex flex-col gap-6 border-b border-[#E4E4DF] pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#0F766E]">
              Evidencia en Comunidad · República Dominicana
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#111214] sm:text-3xl">
              Reseñas verificadas por lote en RD
            </h2>
            <p className="mt-2 text-sm text-[#52555A]">
              Calificación promedio{' '}
              <span className="font-mono font-semibold tabular-nums text-[#111214]">4.9 / 5.0</span>{' '}
              basada en atletas, entrenadores y especialistas clínicos locales.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filtrar reseñas por producto"
            className="flex flex-wrap items-center gap-1 rounded-md border border-[#E4E4DF] bg-[#FFFFFF] p-1"
          >
            {REVIEW_FILTERS.map((filter) => {
              const active = selectedFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedFilter(filter)}
                  className={`h-9 rounded px-3 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active
                      ? 'bg-[#111214] text-[#F6F6F3]'
                      : 'text-[#52555A] hover:text-[#111214]'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredReviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col justify-between rounded-lg border border-[#E4E4DF] bg-[#FFFFFF] p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#52555A]">
                  <div
                    className="flex items-center gap-0.5 text-[#0F766E]"
                    aria-label={`${review.rating} de 5 estrellas`}
                  >
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-3.5 w-3.5 fill-current"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span className="font-mono tabular-nums">Lote {review.verifiedBatch}</span>
                </div>

                <h3 className="mt-3 text-base font-semibold leading-snug text-[#111214]">
                  {review.headline}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#52555A]">
                  {review.body}
                </p>
              </div>

              <div className="mt-6 border-t border-[#E4E4DF] pt-4">
                <p className="text-sm font-semibold text-[#111214]">{review.author}</p>
                <p className="text-xs text-[#52555A]">
                  {review.role} · {review.city}
                </p>
                <p className="mt-1.5 font-mono text-[11px] tabular-nums text-[#0F766E]">
                  {review.productUsed} · {review.date}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* FAQ Accordion */}
        <div id="faq" className="mt-20 grid grid-cols-1 gap-8 border-t border-[#E4E4DF] pt-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium text-[#0F766E]">Preguntas Frecuentes</p>
            <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#111214]">
              Protocolo, envíos y garantía analítica
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#52555A]">
              Respuestas directas sobre dosificación, logística nacional en República Dominicana y
              trazabilidad de laboratorio.
            </p>
          </div>

          <div className="divide-y divide-[#E4E4DF] rounded-lg border border-[#E4E4DF] bg-[#FFFFFF] lg:col-span-8">
            {faqItems.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F6F6F3]/60 sm:px-6 sm:py-5"
                  >
                    <span className="text-sm font-semibold text-[#111214] sm:text-base">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#52555A] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'rotate-180 text-[#0F766E]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm leading-relaxed text-[#52555A] sm:px-6">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
