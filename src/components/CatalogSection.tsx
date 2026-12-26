import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Plus, RefreshCw, SlidersHorizontal, X } from 'lucide-react';
import type { CatalogFilter, Product, ProductVariant } from '../types/store';
import { formatDop } from '../utils/format';
import { ProductVisual } from './ProductVisual';
import { Reveal } from './Reveal';

interface CatalogSectionProps {
  products: Product[];
  activeFilter: CatalogFilter;
  onFilterChange: (filter: CatalogFilter) => void;
  onAddToCart: (
    product: Product,
    variant: ProductVariant,
    flavor: string,
    isSubscription?: boolean
  ) => void;
}

const FILTERS: CatalogFilter[] = [
  'Todos',
  'Creatina',
  'Proteína',
  'Pre-entreno',
  'Recuperación',
];

interface SelectionState {
  variantId: string;
  flavor: string;
}

export function CatalogSection({
  products,
  activeFilter,
  onFilterChange,
  onAddToCart,
}: CatalogSectionProps) {
  const [isSubscription, setIsSubscription] = useState(false);
  const [selections, setSelections] = useState<Record<string, SelectionState>>(() => {
    const initial: Record<string, SelectionState> = {};
    for (const product of products) {
      const preferred =
        product.variants.find((v) => v.sizeLabel === '500g') ?? product.variants[0];
      if (preferred) {
        initial[product.id] = {
          variantId: preferred.id,
          flavor: product.flavors[0] ?? 'Sin Sabor',
        };
      }
    }
    return initial;
  });
  const [addedKey, setAddedKey] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [tabPill, setTabPill] = useState<{ left: number; width: number }>({ left: 4, width: 64 });

  useLayoutEffect(() => {
    const el = tabRefs.current[activeFilter];
    if (!el) return;
    setTabPill({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeFilter]);

  useEffect(() => {
    if (!quickViewProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickViewProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickViewProduct]);

  const filteredProducts =
    activeFilter === 'Todos'
      ? products
      : products.filter((item) => item.category === activeFilter);

  const getSelection = (product: Product): { variant: ProductVariant; flavor: string } => {
    const current = selections[product.id];
    const variant =
      product.variants.find((v) => v.id === current?.variantId) ?? product.variants[0]!;
    const flavor = current?.flavor ?? product.flavors[0] ?? 'Sin Sabor';
    return { variant, flavor };
  };

  const updateVariant = (productId: string, variantId: string) => {
    setSelections((prev) => ({
      ...prev,
      [productId]: { variantId, flavor: prev[productId]?.flavor ?? 'Sin Sabor' },
    }));
  };

  const updateFlavor = (productId: string, flavor: string) => {
    setSelections((prev) => ({
      ...prev,
      [productId]: { variantId: prev[productId]?.variantId ?? '', flavor },
    }));
  };

  const handleAdd = (
    product: Product,
    variant: ProductVariant,
    flavor: string,
    subMode = isSubscription
  ) => {
    onAddToCart(product, variant, flavor, subMode);
    const key = `${product.id}-${variant.id}-${subMode ? 'sub' : 'once'}`;
    setAddedKey(key);
    window.setTimeout(() => {
      setAddedKey((prev) => (prev === key ? null : prev));
    }, 1500);
  };

  return (
    <section id="catalogo" className="bg-[#FFFFFF] py-20 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Clean Distilled Header + Subscribe & Save 15% Toggle */}
        <div className="flex flex-col gap-6 border-b border-[#EAE5DA] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#B85A34] uppercase">
              02 / Catálogo Original · {products.length} Productos
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#161513] sm:text-[38px] sm:leading-[1.08]">
              Marcas top,{' '}
              <span className="kx-serif font-normal text-[#B85A34]">100% originales.</span>
            </h2>
          </div>

          <div className="flex flex-col gap-3 lg:items-end">
            {/* Birdman-inspired Subscribe & Save 15% Toggle */}
            <div
              role="group"
              aria-label="Modalidad de compra"
              className="inline-flex items-center rounded-full border border-[#DDD7CB] bg-[#F5F2EB] p-1"
            >
              <button
                type="button"
                onClick={() => setIsSubscription(false)}
                className={`h-8 rounded-full px-3.5 text-xs font-medium transition-all duration-150 ${
                  !isSubscription
                    ? 'bg-[#FFFFFF] text-[#161513] shadow-2xs'
                    : 'text-[#57534E] hover:text-[#161513]'
                }`}
              >
                Compra única
              </button>
              <button
                type="button"
                onClick={() => setIsSubscription(true)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-all duration-150 ${
                  isSubscription
                    ? 'bg-[#161513] text-[#F5F2EB]'
                    : 'text-[#57534E] hover:text-[#161513]'
                }`}
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                <span>Mensual</span>
                <span className="font-mono text-[11px] text-[#E07A52]">−15%</span>
              </button>
            </div>

            {/* Category Sliding Pill */}
            <div
              role="tablist"
              aria-label="Filtrar productos por categoría"
              className="kx-scroller relative inline-flex max-w-full items-center overflow-x-auto rounded-full border border-[#E4DFD4] bg-[#F5F2EB] p-1"
            >
              <span
                aria-hidden="true"
                style={{
                  transform: `translateX(${tabPill.left}px)`,
                  width: `${tabPill.width}px`,
                }}
                className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-[#161513] transition-[transform,width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
              {FILTERS.map((category) => {
                const isActive = activeFilter === category;
                return (
                  <button
                    key={category}
                    ref={(el) => {
                      tabRefs.current[category] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onFilterChange(category)}
                    className={`relative z-10 h-8 shrink-0 rounded-full px-3.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                      isActive ? 'text-[#F5F2EB]' : 'text-[#57534E] hover:text-[#161513]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Clean 3x2 Product Grid — Distilled (2 specs + format + price + 1-click Add) */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {filteredProducts.map((product, index) => {
            const { variant, flavor } = getSelection(product);
            const activePrice = isSubscription
              ? Math.round(variant.priceDop * 0.85)
              : variant.priceDop;
            const isAdded =
              addedKey === `${product.id}-${variant.id}-${isSubscription ? 'sub' : 'once'}`;

            return (
              <Reveal key={product.id} delay={Math.min(index, 5) * 50} className="h-full">
                <article className="kx-lift group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E7E2D8] bg-[#FFFFFF]">
                  {/* Seamless Piedra Caliza Packshot Frame — object-contain so zero bottle caps clip */}
                  <div className="relative bg-[#F5F2EB] px-4 pt-4 pb-3">
                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(product)}
                      aria-label={`Ver ficha clínica de ${product.name}`}
                      className="block w-full focus:outline-none"
                    >
                      <ProductVisual
                        src={variant.image ?? product.image}
                        alt={`${product.name} ${variant.sizeLabel}`}
                        label={product.name}
                        sizeLabel={variant.sizeLabel}
                        className="aspect-[11/10] w-full bg-[#F5F2EB]"
                        imageClassName="!object-contain transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(product)}
                      aria-label={`Ficha técnica de ${product.name}`}
                      className="absolute right-3.5 bottom-3 inline-flex h-8 items-center gap-1.5 rounded-full border border-[#DDD7CB] bg-[#FFFFFF]/95 px-3 font-mono text-[10.5px] font-medium text-[#161513] backdrop-blur-xs transition-[opacity,transform,border-color] duration-200 hover:border-[#161513] active:scale-[0.96] [@media(hover:hover)]:translate-y-1 [@media(hover:hover)]:opacity-0 group-hover:[@media(hover:hover)]:translate-y-0 group-hover:[@media(hover:hover)]:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
                    >
                      <SlidersHorizontal className="h-3 w-3 text-[#B85A34]" aria-hidden="true" />
                      <span>Ficha</span>
                    </button>
                  </div>

                  {/* Distilled Card Body (zero verbose paragraphs) */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] tracking-[0.08em] uppercase">
                      <span className="font-semibold text-[#B85A34]">{product.category}</span>
                      <span className="tabular-nums text-[#78716C]">
                        {variant.servings} dosis
                      </span>
                    </div>

                    <h3
                      className="mt-1 truncate text-[17px] font-bold tracking-[-0.02em] text-[#161513]"
                      title={product.name}
                    >
                      {product.name}
                    </h3>

                    {/* 2 Quick Technical Specs (ENA Sport / Birdman style) */}
                    <p className="mt-1 truncate text-xs font-medium text-[#57534E]">
                      {product.puritySpec}
                    </p>

                    {/* Segmented Size Track */}
                    <div className="mt-4 flex rounded-lg bg-[#F5F2EB] p-0.5">
                      {product.variants.map((option) => {
                        const selected = option.id === variant.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => updateVariant(product.id, option.id)}
                            className={`h-8 flex-1 rounded-md font-mono text-xs font-medium tabular-nums transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.97] ${
                              selected
                                ? 'bg-[#FFFFFF] text-[#161513] shadow-[0_1px_2px_rgba(22,21,19,0.08)]'
                                : 'text-[#57534E] hover:text-[#161513]'
                            }`}
                          >
                            {option.sizeLabel}
                          </button>
                        );
                      })}
                    </div>

                    {/* Show flavor selector ONLY when product actually has multiple flavors */}
                    {product.flavors.length > 1 ? (
                      <div className="kx-scroller mt-2.5 flex items-center gap-1.5 overflow-x-auto">
                        {product.flavors.map((optionFlavor) => {
                          const selected = optionFlavor === flavor;
                          return (
                            <button
                              key={optionFlavor}
                              type="button"
                              onClick={() => updateFlavor(product.id, optionFlavor)}
                              className={`h-7 shrink-0 rounded-full border px-2.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 active:scale-[0.96] ${
                                selected
                                  ? 'border-[#161513] bg-[#161513] text-[#F5F2EB]'
                                  : 'border-[#E4DFD4] text-[#57534E] hover:border-[#161513]/40'
                              }`}
                            >
                              {optionFlavor}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-2.5 h-7 truncate leading-7 font-mono text-[11px] text-[#78716C]">
                        {product.flavors[0]} · {product.servingSize}
                      </p>
                    )}

                    {/* Price & 1-Click Add */}
                    <div className="mt-auto pt-4">
                      <div className="flex items-center justify-between gap-3 border-t border-[#EFECE3] pt-3.5">
                        <div>
                          <div className="flex items-baseline gap-2">
                            <p className="font-mono text-[19px] font-bold tracking-[-0.02em] tabular-nums text-[#161513] leading-none">
                              {formatDop(activePrice)}
                            </p>
                            {isSubscription && (
                              <span className="font-mono text-[11px] text-[#78716C] line-through tabular-nums">
                                {formatDop(variant.priceDop)}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-mono text-[10.5px] font-medium tabular-nums text-[#B85A34] leading-none">
                            {isSubscription
                              ? 'Envío mensual −15%'
                              : `Suscríbete: ${formatDop(Math.round(variant.priceDop * 0.85))}`}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAdd(product, variant, flavor)}
                          className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-4.5 text-xs font-semibold whitespace-nowrap transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96] ${
                            isAdded
                              ? 'bg-[#B85A34] text-white'
                              : 'bg-[#161513] text-[#F5F2EB] hover:bg-[#B85A34]'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Añadido</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Añadir</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* Clinical Quick-View Sheet (full nutrition/ingredients live here cleanly) */}
      {quickViewProduct &&
        (() => {
          const { variant, flavor } = getSelection(quickViewProduct);
          const activePrice = isSubscription
            ? Math.round(variant.priceDop * 0.85)
            : variant.priceDop;
          return (
            <div
              className="kx-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#161513]/60 p-4 backdrop-blur-xs"
              role="dialog"
              aria-modal="true"
              aria-labelledby="quick-view-title"
              onClick={() => setQuickViewProduct(null)}
            >
              <div
                className="kx-scale-in max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E4DFD4] bg-[#FFFFFF] shadow-2xl"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-[#EAE5DA] px-6 py-4">
                  <div className="flex items-center gap-2.5 font-mono text-xs tabular-nums text-[#57534E]">
                    <span>{quickViewProduct.sku}</span>
                    <span>·</span>
                    <span className="text-[#B85A34]">Lote {quickViewProduct.batchCode}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuickViewProduct(null)}
                    aria-label="Cerrar ficha"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E4DFD4] text-[#161513] transition-colors hover:bg-[#F5F2EB] active:scale-95"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12">
                  <div className="flex flex-col justify-between bg-[#F5F2EB] p-6 md:col-span-5 md:border-r md:border-[#EAE5DA]">
                    <ProductVisual
                      src={variant.image ?? quickViewProduct.image}
                      alt={quickViewProduct.name}
                      label={quickViewProduct.name}
                      sizeLabel={variant.sizeLabel}
                      className="aspect-square w-full bg-[#F5F2EB]"
                      imageClassName="!object-contain"
                    />
                    <a
                      href="#ciencia"
                      onClick={() => setQuickViewProduct(null)}
                      className="mt-4 inline-flex items-center justify-between rounded-xl border border-[#DDD7CB] bg-white px-3.5 py-2.5 font-mono text-[11px] font-medium text-[#161513] transition-colors hover:border-[#B85A34]"
                    >
                      <span>Auditar COA {quickViewProduct.batchCode}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#B85A34]" />
                    </a>
                  </div>

                  <div className="p-6 md:col-span-7">
                    <p className="font-mono text-[11px] font-semibold tracking-[0.08em] text-[#B85A34] uppercase">
                      {quickViewProduct.category} · {quickViewProduct.puritySpec}
                    </p>
                    <h3
                      id="quick-view-title"
                      className="mt-1.5 text-2xl font-bold tracking-[-0.025em] text-[#161513]"
                    >
                      {quickViewProduct.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                      {quickViewProduct.shortDescription}
                    </p>

                    <dl className="mt-5 divide-y divide-[#EAE5DA] border-y border-[#EAE5DA] text-xs">
                      {quickViewProduct.macros.map((macro) => (
                        <div key={macro.label} className="flex items-center justify-between py-2.5">
                          <dt className="text-[#57534E]">{macro.label}</dt>
                          <dd className="font-mono font-semibold tabular-nums text-[#161513]">
                            {macro.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <div className="mt-4 space-y-1.5 text-xs leading-relaxed text-[#57534E]">
                      <p>
                        <strong className="text-[#161513]">Ingredientes: </strong>
                        {quickViewProduct.ingredients.join(', ')}.
                      </p>
                      <p>
                        <strong className="text-[#161513]">Uso: </strong>
                        {quickViewProduct.usageProtocol}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#EAE5DA] pt-4">
                      <div>
                        <p className="font-mono text-xl font-bold tabular-nums text-[#161513]">
                          {formatDop(activePrice)}
                        </p>
                        <p className="font-mono text-[11px] text-[#57534E]">
                          {variant.sizeLabel} · {variant.servings} dosis
                          {isSubscription ? ' · Suscripción −15%' : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          handleAdd(quickViewProduct, variant, flavor, isSubscription);
                          setQuickViewProduct(null);
                        }}
                        className="inline-flex h-11 items-center gap-2 rounded-full bg-[#B85A34] px-6 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#9E4A28] active:scale-[0.97]"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Añadir a la bolsa</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
    </section>
  );
}
