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
  imageClassName?: string;
}[] = [
  {
    tag: 'Fuerza & Masa',
    title: 'Potencia y volumen muscular',
    sub: 'Creatina 200 Mesh · Pro Reserve',
    filter: 'Creatina',
    image: '/images/editorial/athlete.jpg',
  },
  {
    tag: 'Energía & Foco',
    title: 'Rendimiento sin caída',
    sub: 'Pre-Kinetic · 6g L-Citrulina',
    filter: 'Pre-entreno',
    image: '/images/pre-kinetic-clinical.webp',
    imageClassName: '!object-contain p-3',
  },
  {
    tag: 'Hidratación RD',
    title: 'Electrolitos para clima tropical',
    sub: '1,000mg Sodio · Cero azúcar',
    filter: 'Recuperación',
    image: '/images/editorial/hydration.jpg',
  },
  {
    tag: 'Descanso & Sueño',
    title: 'Recuperación nocturna real',
    sub: 'Magnesio Glicinato 400mg',
    filter: 'Recuperación',
    image: '/images/editorial/recovery-night.jpg',
  },
];

export function ObjectivesSection({ onSelectGoal }: ObjectivesSectionProps) {
  const handlePick = (filter: CatalogFilter) => {
    onSelectGoal(filter);
    const el = document.getElementById('catalogo');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="objetivos" className="bg-[#F5F2EB] py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#B85A34] uppercase">
              01 / Protocolo por Objetivo
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-[#161513] sm:text-3xl">
              Elige según lo que buscas entrenar hoy
            </h2>
          </div>
          <p className="text-xs font-medium text-[#57534E]">
            Haz clic en tu objetivo para filtrar el catálogo al instante
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {OBJECTIVES.map((obj, index) => (
            <Reveal key={obj.tag} delay={index * 55}>
              <button
                type="button"
                onClick={() => handlePick(obj.filter)}
                className="kx-lift group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#E4DFD4] bg-[#FFFFFF] p-3.5 text-left transition-transform duration-150 active:scale-[0.98]"
              >
                <ProductVisual
                  src={obj.image}
                  alt={obj.title}
                  label={obj.tag}
                  className="aspect-[16/11] w-full rounded-xl bg-[#F5F2EB]"
                  imageClassName={`transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] ${
                    obj.imageClassName ?? ''
                  }`}
                />
                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] font-semibold tracking-[0.1em] text-[#B85A34] uppercase">
                    {obj.tag}
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-[#78716C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#161513]"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-1 text-[15.5px] font-semibold leading-snug text-[#161513]">
                  {obj.title}
                </h3>
                <p className="mt-1 text-xs text-[#57534E]">{obj.sub}</p>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
