import { ArrowUpRight } from 'lucide-react';
import type { CatalogFilter } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface ObjectivesSectionProps {
  onSelectGoal: (filter: CatalogFilter) => void;
}

const OBJECTIVES: {
  num: string;
  tag: string;
  title: string;
  sub: string;
  filter: CatalogFilter;
  image: string;
}[] = [
  {
    num: '01',
    tag: 'Fuerza y masa',
    title: 'Creatina Monohidratada',
    sub: 'ON · MuscleTech · Creapure®',
    filter: 'Creatina',
    image: '/images/real/on-creatine.png',
  },
  {
    num: '02',
    tag: 'Energía y foco',
    title: 'Pre-entreno Explosivo',
    sub: 'Ghost Legend V4 · C4 · ON Pre',
    filter: 'Pre-entreno',
    image: '/images/real/ghost-legend.webp',
  },
  {
    num: '03',
    tag: 'Hidratación',
    title: 'Agua con Electrolitos',
    sub: 'Electrolit 625 ml · Recuperación',
    filter: 'Recuperación',
    image: '/images/real/electrolit-bottle.png',
  },
  {
    num: '04',
    tag: 'Descanso y sueño',
    title: 'Bisglicinato de Magnesio',
    sub: 'NOW Magnesio · ZMA · Omega-3',
    filter: 'Recuperación',
    image: '/images/real/now-magnesium-glycinate.png',
  },
];

export function ObjectivesSection({ onSelectGoal }: ObjectivesSectionProps) {
  return (
    <section
      id="objetivos"
      className="kx-mineral-root border-b border-[#E0DFD9] bg-[#F6F6F3] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2.5">
              <span className="h-[2px] w-4 bg-[#0B0D10]" aria-hidden="true" />
              <span className="text-[11px] font-semibold tracking-[0.12em] text-[#585D66] uppercase">
                Selección por objetivo
              </span>
            </div>
            <h2 className="kx-display mt-2 text-2xl text-[#0B0D10] sm:text-[32px]">
              Elige según lo que entrenas hoy.
            </h2>
          </div>
          <p className="text-xs font-medium text-[#585D66]">
            Selecciona una meta para filtrar el catálogo ↓
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-px overflow-hidden rounded-[3px] border border-[#E0DFD9] bg-[#E0DFD9] sm:grid-cols-2 lg:grid-cols-4">
          {OBJECTIVES.map((item) => (
            <button
              key={item.num}
              type="button"
              onClick={() => onSelectGoal(item.filter)}
              className="group relative flex h-full w-full flex-col bg-[#FFFFFF] text-left transition-colors duration-150 focus-visible:z-10 active:bg-[#FAF9F6]"
            >
              {/* Flicker-free 2px black hairline reveal */}
              <span
                aria-hidden="true"
                className="kx-top-rule pointer-events-none absolute top-0 right-0 left-0 z-20 h-[2px] bg-[#0B0D10]"
              />

              {/* Compact Mineral Cyclorama Stage */}
              <div className="kx-mineral-stage relative aspect-[16/10] w-full overflow-hidden border-b border-[#E0DFD9] px-5 pt-4 pb-5">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 left-3.5 text-[11px] font-semibold tracking-[0.08em] text-[#8A8F99] tabular-nums"
                >
                  {item.num}
                </span>

                {/* Subtle horizon line */}
                <div
                  aria-hidden="true"
                  className="kx-stage-horizon pointer-events-none absolute inset-x-0 bottom-[16%] h-px"
                />

                {/* Grounded contact shadow */}
                <div
                  aria-hidden="true"
                  className="kx-contact-shadow pointer-events-none absolute bottom-[9.5%] left-1/2 h-3 w-24 -translate-x-1/2"
                />

                <div className="relative h-full w-full pb-1">
                  <ProductVisual
                    src={item.image}
                    alt={item.title}
                    label={item.tag}
                    className="h-full w-full bg-transparent"
                    imageClassName="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                  />
                </div>
              </div>

              {/* Clean Architectural Footer */}
              <div className="flex flex-1 flex-col justify-between px-4 py-3.5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-semibold tracking-[0.1em] text-[#585D66] uppercase">
                      {item.tag}
                    </span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-[#8A8F99] transition-colors duration-150 group-hover:text-[#0B0D10]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-1 text-[15px] font-extrabold tracking-[-0.02em] text-[#0B0D10]">
                    {item.title}
                  </h3>
                </div>
                <p className="mt-1.5 text-[11.5px] font-medium text-[#585D66]">{item.sub}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
