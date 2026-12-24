import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import type { Product, ProductVariant } from '../types/store';
import { formatDop } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface HeroProps {
  flagshipProduct: Product;
  onAddToCart: (product: Product, variant: ProductVariant, flavor: string) => void;
}

export function Hero({ flagshipProduct, onAddToCart }: HeroProps) {
  const defaultVariant = flagshipProduct.variants[1] ?? flagshipProduct.variants[0];
  const [justAdded, setJustAdded] = useState(false);

  if (!defaultVariant) {
    return null;
  }

  const handleQuickAdd = () => {
    onAddToCart(flagshipProduct, defaultVariant, flagshipProduct.flavors[0] ?? 'Sin Sabor');
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <section id="inicio" className="bg-[#F6F6F3] pt-10 pb-12 sm:pt-14 lg:pt-16 lg:pb-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
          {/* Editorial Left Column */}
          <div className="flex flex-col justify-between lg:col-span-7 lg:py-4">
            <div>
              <p className="text-xs font-medium text-[#52555A]">
                Suplementación clínica · República Dominicana · Lote activo{' '}
                <span className="font-mono tabular-nums text-[#0F766E]">
                  {flagshipProduct.batchCode}
                </span>
              </p>

              <h1 className="mt-4 max-w-[16ch] text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#111214]">
                Creatina pura medida al miligramo.
              </h1>

              <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#52555A] sm:text-[17px]">
                Monohidrato micronizado 200 Mesh con pureza HPLC 99.94% verificada por laboratorio
                externo. Cero rellenos, cero mezclas ocultas y despacho directo en toda República
                Dominicana.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#catalogo"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-[#0F766E] px-6 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#0C625B] active:scale-[0.98]"
                >
                  <span>Comprar ahora</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <a
                  href="#stack"
                  className="inline-flex h-12 items-center justify-center rounded-md border border-[#111214] bg-transparent px-6 text-sm font-semibold text-[#111214] whitespace-nowrap shrink-0 transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#111214] hover:text-[#F6F6F3] active:scale-[0.98]"
                >
                  Armar mi Stack (-15%)
                </a>
              </div>
            </div>

            {/* Quiet Quantitative Proof Row */}
            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-[#E4E4DF] pt-6">
              <div>
                <p className="font-mono text-xl font-semibold tabular-nums text-[#111214] sm:text-2xl">
                  99.94%
                </p>
                <p className="mt-1 text-xs text-[#52555A]">Pureza analítica HPLC</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold tabular-nums text-[#111214] sm:text-2xl">
                  200 Mesh
                </p>
                <p className="mt-1 text-xs text-[#52555A]">Partícula de 74 micras</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold tabular-nums text-[#111214] sm:text-2xl">
                  24–48h
                </p>
                <p className="mt-1 text-xs text-[#52555A]">Despacho nacional RD</p>
              </div>
            </div>
          </div>

          {/* Protagonist Product Right Column */}
          <div className="lg:col-span-5">
            <article className="flex h-full flex-col overflow-hidden rounded-lg border border-[#E4E4DF] bg-[#FFFFFF]">
              <ProductVisual
                src={defaultVariant.image ?? flagshipProduct.image}
                alt={`${flagshipProduct.name} ${defaultVariant.sizeLabel}`}
                label={flagshipProduct.name}
                sizeLabel={defaultVariant.sizeLabel}
                priority
                className="aspect-[4/3] w-full flex-1"
              />

              <div className="flex flex-col gap-4 border-t border-[#E4E4DF] p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#52555A]">
                      Fórmula protagonista ·{' '}
                      <span className="font-mono tabular-nums">{defaultVariant.sizeLabel}</span>
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-[#111214]">
                      {flagshipProduct.name}
                    </h2>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-lg font-semibold tabular-nums text-[#111214]">
                      {formatDop(defaultVariant.priceDop)}
                    </p>
                    <p className="font-mono text-xs tabular-nums text-[#52555A]">
                      {defaultVariant.servings} dosis · 5 g
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <a
                    href="#calculadora"
                    className="text-xs font-medium text-[#0F766E] underline decoration-[#0F766E]/40 underline-offset-4 transition-colors hover:text-[#0C625B]"
                  >
                    Calcular mi dosis diaria
                  </a>

                  <button
                    type="button"
                    onClick={handleQuickAdd}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#111214] px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#0F766E] active:scale-[0.98]"
                  >
                    {justAdded ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Añadido al carrito</span>
                      </>
                    ) : (
                      <span>Añadir {defaultVariant.sizeLabel}</span>
                    )}
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>

        {/* Full-Width Clinical Trust Bar */}
        <div className="mt-10 border-y border-[#E4E4DF] py-4">
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-xs font-medium text-[#52555A] sm:text-sm">
            <span>Pureza 99.9% verificada por lote</span>
            <span className="hidden text-[#C8C8C0] sm:inline" aria-hidden="true">
              /
            </span>
            <span>Envío a todo RD (gratis desde RD$3,500)</span>
            <span className="hidden text-[#C8C8C0] sm:inline" aria-hidden="true">
              /
            </span>
            <span>Pago contra entrega o transferencia bancaria</span>
            <span className="hidden text-[#C8C8C0] sm:inline" aria-hidden="true">
              /
            </span>
            <span>Soporte directo vía WhatsApp</span>
          </div>
        </div>
      </div>
    </section>
  );
}
