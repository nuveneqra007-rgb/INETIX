import { ArrowUpRight } from 'lucide-react';
import type { CatalogFilter } from '../types/store';
import { ProductVisual } from './ProductVisual';
import { Reveal } from './Reveal';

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
    tag: 'FUERZA Y MASA',
    title: 'Creatina Monohidratada',
    sub: 'ON · MuscleTech · Creapure®',
    filter: 'Creatina',
    image: '/images/real/on-creatine.png',
  },
  {
    num: '02',
    tag: 'ENERGÍA Y FOCO',
    title: 'Pre-entreno Explosivo',
    sub: 'Ghost Legend V4 · C4 · ON Pre',
    filter: 'Pre-entreno',
    image: '/images/real/ghost-legend.webp',
  },
  {
    num: '03',
    tag: 'HIDRATACIÓN',
    title: 'Agua con Electrolitos',
    sub: 'Electrolit 625 ml · Recuperación',
    filter: 'Recuperación',
    image: '/images/real/electrolit-bottle.png',
  },
  {
    num: '04',
    tag: 'DESCANSO Y SUEÑO',
    title: 'Bisglicinato de Magnesio',
    sub: 'NOW Magnesio · ZMA · Omega-3',
    filter: 'Recuperación',
    image: '/images/real/now-magnesium-glycinate.png',
  },
];

export function ObjectivesSection({ onSelectGoal }: ObjectivesSectionProps) {
  return (
    <section id="objetivos" className="border-b border-[#DFE2E8] bg-[#F1F2F4] py-14 sm:py-18">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2">
              <span className="h-[3px] w-4 rounded-full bg-[#FF441F]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#555B66] uppercase">
                POR OBJETIVO
              </span>
            </div>
            <h2 className="kx-display mt-1.5 text-3xl text-[#0B0D10] sm:text-4xl">
              Elige según lo que entrenas hoy.
            </h2>
          </div>
          <p className="font-mono text-xs font-medium text-[#555B66]">
            Toca una meta para filtrar el catálogo ↓
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OBJECTIVES.map((item, idx) => (
            <Reveal key={item.tag} delay={idx * 50}>
              <button
                type="button"
                onClick={() => onSelectGoal(item.filter)}
                className="kx-lift group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#DFE2E8] bg-[#FFFFFF] p-3.5 text-left active:scale-[0.98]"
              >
                {/* Concrete Product Stage with Oversized Urban Index */}
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F4F5F7] p-4">
                  <span
                    aria-hidden="true"
                    className="kx-display pointer-events-none absolute top-2.5 left-3 text-4xl text-[#0B0D10]/[0.07] transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[#0B0D10]/20"
                  >
                    {item.num}
                  </span>
                  <ProductVisual
                    src={item.image}
                    alt={item.title}
                    label={item.tag}
                    className="h-full w-full bg-transparent"
                    imageClassName="group-hover:scale-[1.1] group-hover:-translate-y-1.5"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between px-1 pt-3.5 pb-1">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex rounded bg-[#0B0D10] px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] text-[#C8FF00] uppercase">
                        {item.tag}
                      </span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F1F2F4] text-[#0B0D10] transition-all duration-150 group-hover:rotate-12 group-hover:bg-[#C8FF00]">
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold tracking-[-0.015em] text-[#0B0D10]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[#555B66]">{item.sub}</p>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
