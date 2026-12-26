import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import type { Product, ProductVariant } from '../types/store';
import { formatDop } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface HeroProps {
  flagshipProduct: Product;
  onAddToCart: (product: Product, variant: ProductVariant, flavor: string) => void;
}

const METRICS = [
  { value: '99.94%', label: 'Pureza HPLC' },
  { value: '200 Mesh', label: 'Disolución 74 µm' },
  { value: '24–48 h', label: 'Envío nacional RD' },
] as const;

export function Hero({ flagshipProduct, onAddToCart }: HeroProps) {
  const defaultVariant = flagshipProduct.variants[1] ?? flagshipProduct.variants[0];
  const [justAdded, setJustAdded] = useState(false);

  if (!defaultVariant) return null;

  const handleQuickAdd = () => {
    onAddToCart(flagshipProduct, defaultVariant, flagshipProduct.flavors[0] ?? 'Sin Sabor');
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1500);
  };

  const wordDelay = (idx: number) => ({ animationDelay: `${idx * 55}ms` });
  const rise = (delay: number) => ({ animationDelay: `${delay}ms` });

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-[#EFECE3] text-[#161513]"
    >
      {/* Full-bleed Editorial Photography Stage (desktop background + crisp mobile banner) */}
      <div className="relative mx-auto max-w-[1440px]">
        <div className="hidden lg:block">
          <ProductVisual
            src="/images/editorial/hero.jpg"
            alt="Envase KINETIX Creatine 200 Mesh sobre travertino con scoop metálico de 5 g"
            label={flagshipProduct.name}
            priority
            className="kx-settle h-[680px] w-full bg-[#EAE5DA]"
            imageClassName="object-cover object-right"
          />
          {/* Subtle sunlit warm veil on the left half only for crisp typographic legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-[60%] bg-gradient-to-r from-[#F5F2EB]/96 via-[#F5F2EB]/82 to-transparent"
          />
        </div>

        {/* Mobile/Tablet Hero Photo */}
        <div className="lg:hidden">
          <ProductVisual
            src="/images/editorial/hero.jpg"
            alt="Envase KINETIX Creatine 200 Mesh sobre travertino con scoop metálico de 5 g"
            label={flagshipProduct.name}
            priority
            className="aspect-[16/10] w-full bg-[#EAE5DA]"
            imageClassName="object-cover object-[70%_50%]"
          />
        </div>

        {/* Editorial Content Overlay (desktop) / Stacked Cleanly (mobile) */}
        <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:pointer-events-none lg:absolute lg:inset-0 lg:flex lg:items-center lg:px-8 lg:py-0">
          <div className="max-w-[540px] lg:pointer-events-auto">
            <p
              className="kx-hero-rise font-mono text-[11px] font-semibold tracking-[0.14em] text-[#B85A34] uppercase"
              style={rise(0)}
            >
              Lote activo {flagshipProduct.batchCode} · Grado clínico RD
            </p>

            <h1 className="mt-4 text-[clamp(2.5rem,5vw,4.15rem)] font-bold leading-[1.03] tracking-[-0.035em] text-[#161513]">
              <span className="kx-word-mask mr-[0.22em]">
                <span className="kx-word" style={wordDelay(1)}>
                  Creatina
                </span>
              </span>
              <span className="kx-word-mask">
                <span className="kx-word" style={wordDelay(2)}>
                  pura,
                </span>
              </span>
              <br />
              <span className="kx-word-mask mr-[0.2em]">
                <span className="kx-word kx-serif font-normal text-[#B85A34]" style={wordDelay(3)}>
                  medida
                </span>
              </span>
              <span className="kx-word-mask mr-[0.2em]">
                <span className="kx-word kx-serif font-normal text-[#B85A34]" style={wordDelay(4)}>
                  al
                </span>
              </span>
              <span className="kx-word-mask">
                <span className="kx-word kx-serif font-normal text-[#B85A34]" style={wordDelay(5)}>
                  miligramo.
                </span>
              </span>
            </h1>

            <p
              className="kx-hero-rise mt-5 max-w-[46ch] text-[15.5px] leading-[1.6] text-[#44403C] sm:text-[16.5px]"
              style={rise(220)}
            >
              Monohidrato 200 Mesh auditado por Eurofins. Cero rellenos, garantía de originalidad
              verificable por lote y despacho en 24–48 h en República Dominicana.
            </p>

            <div
              className="kx-hero-rise mt-7 flex flex-wrap items-center gap-3"
              style={rise(300)}
            >
              <a
                href="#catalogo"
                className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#B85A34] px-7 text-sm font-semibold whitespace-nowrap text-white transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#9E4A28] active:scale-[0.97]"
              >
                <span>Explorar fórmulas</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>

              <button
                type="button"
                onClick={handleQuickAdd}
                className={`inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full border px-6 text-sm font-semibold whitespace-nowrap transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] ${
                  justAdded
                    ? 'border-[#161513] bg-[#161513] text-[#F5F2EB]'
                    : 'border-[#161513] bg-[#F5F2EB]/90 text-[#161513] hover:bg-[#161513] hover:text-[#F5F2EB]'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Añadida a la bolsa</span>
                  </>
                ) : (
                  <span>+ Creatina 500g · {formatDop(defaultVariant.priceDop)}</span>
                )}
              </button>
            </div>

            {/* Clean 1-line Proof Row */}
            <dl
              className="kx-hero-rise mt-10 grid max-w-[440px] grid-cols-3 gap-6 border-t border-[#161513]/15 pt-5"
              style={rise(380)}
            >
              {METRICS.map((metric) => (
                <div key={metric.label}>
                  <dt className="sr-only">{metric.label}</dt>
                  <dd className="font-mono text-lg font-bold tabular-nums whitespace-nowrap text-[#161513] sm:text-xl">
                    {metric.value}
                  </dd>
                  <p className="mt-0.5 text-[11.5px] text-[#57534E] whitespace-nowrap">
                    {metric.label}
                  </p>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
