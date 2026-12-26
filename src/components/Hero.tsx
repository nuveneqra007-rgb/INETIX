import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { Product, ProductVariant } from '../types/store';
import { formatDop } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface HeroProps {
  flagshipProduct: Product;
  onAddToCart: (product: Product, variant: ProductVariant, flavor: string) => void;
}

const METRICS = [
  { value: '100%', label: 'Marcas originales' },
  { value: '24–48 h', label: 'Envío nacional RD' },
  { value: '−15%', label: 'Ahorro en combos' },
] as const;

export function Hero({ flagshipProduct, onAddToCart }: HeroProps) {
  const defaultVariant = flagshipProduct.variants[0]!;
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
      className="relative overflow-hidden border-b border-[#E4DFD4] bg-[#F5F2EB] text-[#161513]"
    >
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-6">
            <p
              className="kx-hero-rise inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#B85A34] uppercase"
              style={rise(0)}
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Suplementación 100% Original en República Dominicana
            </p>

            <h1 className="mt-4 text-[clamp(2.4rem,4.8vw,3.95rem)] font-bold leading-[1.04] tracking-[-0.035em] text-[#161513]">
              <span className="kx-word-mask mr-[0.22em]">
                <span className="kx-word" style={wordDelay(1)}>
                  Creatina
                </span>
              </span>
              <span className="kx-word-mask">
                <span className="kx-word" style={wordDelay(2)}>
                  real,
                </span>
              </span>
              <br />
              <span className="kx-word-mask mr-[0.2em]">
                <span className="kx-word kx-serif font-normal text-[#B85A34]" style={wordDelay(3)}>
                  resultados
                </span>
              </span>
              <span className="kx-word-mask">
                <span className="kx-word kx-serif font-normal text-[#B85A34]" style={wordDelay(4)}>
                  reales.
                </span>
              </span>
            </h1>

            <p
              className="kx-hero-rise mt-5 max-w-[46ch] text-[15.5px] leading-[1.6] text-[#57534E] sm:text-[16.5px]"
              style={rise(200)}
            >
              Las mejores marcas del mundo en creatinas monohidratadas, proteínas, pre-entrenos y
              recuperación rápida. Sellados de fábrica con pago contra entrega en RD.
            </p>

            <div
              className="kx-hero-rise mt-7 flex flex-wrap items-center gap-3"
              style={rise(280)}
            >
              <a
                href="#catalogo"
                className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#B85A34] px-7 text-sm font-semibold whitespace-nowrap text-white transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#9E4A28] active:scale-[0.97]"
              >
                <span>Ver catálogo</span>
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
                    : 'border-[#161513] bg-[#FFFFFF] text-[#161513] hover:bg-[#161513] hover:text-[#F5F2EB]'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Añadida a tu bolsa</span>
                  </>
                ) : (
                  <span>
                    + ON Creatine {defaultVariant.sizeLabel} · {formatDop(defaultVariant.priceDop)}
                  </span>
                )}
              </button>
            </div>

            <dl
              className="kx-hero-rise mt-9 grid max-w-[440px] grid-cols-3 gap-5 border-t border-[#DDD7CB] pt-5"
              style={rise(360)}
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

          {/* Right Real Creatine Product Showcase */}
          <div className="lg:col-span-6">
            <div className="kx-settle relative overflow-hidden rounded-3xl border border-[#DDD7CB] bg-[#EAE5DA] p-6 sm:p-10">
              <div className="flex items-center justify-between font-mono text-[11px] text-[#57534E]">
                <span className="rounded-full bg-[#FFFFFF]/90 px-3 py-1 font-semibold text-[#161513]">
                  MÁS VENDIDA EN RD
                </span>
                <span className="uppercase">5 g · 100% Micronizada</span>
              </div>

              <div className="my-4 flex items-center justify-center">
                <ProductVisual
                  src={flagshipProduct.image}
                  alt="Optimum Nutrition Micronized Creatine Monohydrate"
                  label={flagshipProduct.name}
                  priority
                  className="aspect-square w-full max-w-[390px] bg-transparent p-2"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDD7CB] bg-[#FFFFFF]/95 px-4 py-3.5 backdrop-blur-xs">
                <div>
                  <p className="text-sm font-semibold text-[#161513]">{flagshipProduct.name}</p>
                  <p className="font-mono text-xs text-[#57534E]">
                    {defaultVariant.sizeLabel} ({defaultVariant.servings} servicios) · Sin Sabor
                  </p>
                </div>
                <span className="font-mono text-lg font-bold tabular-nums text-[#B85A34]">
                  {formatDop(defaultVariant.priceDop)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
