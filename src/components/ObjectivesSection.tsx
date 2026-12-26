import { ArrowUpRight } from 'lucide-react';
import type { CatalogFilter } from '../types/store';
import { ProductVisual } from './ProductVisual';
import { Reveal } from './Reveal';

interface ObjectivesSectionProps {
  onSelectGoal: (filter: CatalogFilter) => void;
}

const OBJECTIVES: {
  tag: string;
  title: string;
  sub: string;
  filter: CatalogFilter;
  image: string;
}[] = [
  {
    tag: 'Fuerza y Masa',
    title: 'Creatina Monohidratada',
    sub: 'Optimum Nutrition · MuscleTech · Creapure®',
    filter: 'Creatina',
    image: '/images/real/on-creatine.png',
  },
  {
    tag: 'Energía y Foco',
    title: 'Pre-entreno de alta calidad',
    sub: 'Ghost Legend V4 · Cellucor C4 · ON Pre',
    filter: 'Pre-entreno',
    image: '/images/real/ghost-legend.webp',
  },
  {
    tag: 'Hidratación',
    title: 'Agua con electrolitos',
    sub: 'Electrolit 625 ml · Rehidratación rápida',
    filter: 'Recuperación',
    image: '/images/real/electrolit-bottle.png',
  },
  {
    tag: 'Descanso y Sueño',
    title: 'Bisglicinato de Magnesio',
    sub: 'NOW Magnesio Quelado · Recuperación nocturna',
    filter: 'Recuperación',
    image: '/images/real/now-magnesium-glycinate.jpg',
  },
];

export function ObjectivesSection({ onSelectGoal }: ObjectivesSectionProps) {
  return (
    <section id="objetivos" className="border-b border-[#E4DFD4] bg-[#F5F2EB] py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#B85A34] uppercase">
              01 / Por Objetivo
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-[-0.03em] text-[#161513] sm:text-3xl">
              Elige según lo que buscas entrenar hoy
            </h2>
          </div>
          <p className="text-xs text-[#57534E]">
            Toca tu objetivo para filtrar el catálogo al instante
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {OBJECTIVES.map((item, idx) => (
            <Reveal key={item.tag} delay={idx * 55}>
              <button
                type="button"
                onClick={() => onSelectGoal(item.filter)}
                className="kx-lift group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#E4DFD4] bg-[#FFFFFF] p-3 text-left transition-colors hover:border-[#B85A34]/45 active:scale-[0.98]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F5F2EB] p-4">
                  <ProductVisual
                    src={item.image}
                    alt={item.title}
                    label={item.tag}
                    className="h-full w-full bg-transparent"
                    imageClassName="group-hover:scale-[1.06]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between px-1.5 pt-3.5 pb-1">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] font-semibold tracking-[0.1em] text-[#B85A34] uppercase">
                        {item.tag}
                      </span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 text-[#8C877E] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#B85A34]"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-1 text-[15px] font-semibold tracking-[-0.015em] text-[#161513]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-1.5 text-xs text-[#57534E]">{item.sub}</p>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
