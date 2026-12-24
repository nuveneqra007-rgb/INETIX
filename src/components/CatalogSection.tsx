import { useState } from 'react';
import { Check, Eye, Plus, X } from 'lucide-react';
import type { CatalogFilter, Product, ProductVariant } from '../types/store';
import { formatDop } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface CatalogSectionProps {
  products: Product[];
  onAddToCart: (product: Product, variant: ProductVariant, flavor: string) => void;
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

export function CatalogSection({ products, onAddToCart }: CatalogSectionProps) {
  const [activeFilter, setActiveFilter] = useState<CatalogFilter>('Todos');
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
    setSelections((prev) => {
      const existing = prev[productId];
      return {
        ...prev,
        [productId]: {
          variantId,
          flavor: existing?.flavor ?? 'Sin Sabor',
        },
      };
    });
  };

  const updateFlavor = (productId: string, flavor: string) => {
    setSelections((prev) => {
      const existing = prev[productId];
      return {
        ...prev,
        [productId]: {
          variantId: existing?.variantId ?? '',
          flavor,
        },
      };
    });
  };

  const handleAdd = (product: Product, variant: ProductVariant, flavor: string) => {
    onAddToCart(product, variant, flavor);
    const key = `${product.id}-${variant.id}`;
    setAddedKey(key);
    window.setTimeout(() => {
      setAddedKey((prev) => (prev === key ? null : prev));
    }, 1500);
  };

  return (
    <section id="catalogo" className="bg-[#F6F6F3] py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Section Header + Category Filter Controls */}
        <div className="flex flex-col gap-6 border-b border-[#E4E4DF] pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#0F766E]">Catálogo Clínico</p>
            <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#111214] sm:text-3xl">
              Fórmulas esenciales sin ingredientes de relleno
            </h2>
            <p className="mt-2 max-w-[56ch] text-sm text-[#52555A] sm:text-base">
              Selecciona presentación y sabor para ver el precio exacto en RD$ y disponibilidad de
              inventario en tiempo real.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filtrar productos por categoría"
            className="flex flex-wrap items-center gap-1 rounded-md border border-[#E4E4DF] bg-[#FFFFFF] p-1"
          >
            {FILTERS.map((category) => {
              const isActive = activeFilter === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(category)}
                  className={`h-9 rounded px-3.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#111214] text-[#F6F6F3]'
                      : 'text-[#52555A] hover:text-[#111214]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {filteredProducts.map((product) => {
            const { variant, flavor } = getSelection(product);
            const pricePerServing = variant.priceDop / variant.servings;
            const isAdded = addedKey === `${product.id}-${variant.id}`;

            return (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-lg border border-[#E4E4DF] bg-[#FFFFFF] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5"
              >
                {/* Product Photography */}
                <div className="relative">
                  <ProductVisual
                    src={variant.image ?? product.image}
                    alt={`${product.name} presentación ${variant.sizeLabel}`}
                    label={product.name}
                    sizeLabel={variant.sizeLabel}
                    className="aspect-[4/3] w-full group-hover:[&_img]:scale-[1.02]"
                  />
                  <button
                    type="button"
                    onClick={() => setQuickViewProduct(product)}
                    aria-label={`Vista rápida de ${product.name}`}
                    className="absolute right-3 bottom-3 inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E4E4DF] bg-[#FFFFFF]/95 px-3 text-xs font-medium text-[#111214] backdrop-blur-xs transition-colors duration-150 hover:border-[#111214] active:scale-[0.98]"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Vista rápida</span>
                  </button>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  {/* Unboxed Metadata */}
                  <div className="flex items-center justify-between gap-2 text-xs text-[#52555A]">
                    <span>
                      {product.category} · {product.puritySpec}
                    </span>
                    <span className="font-mono tabular-nums text-[#0F766E]">
                      {variant.stock} disp.
                    </span>
                  </div>

                  <h3 className="mt-2 text-lg font-semibold leading-snug text-[#111214]">
                    {product.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#52555A]">
                    {product.shortDescription}
                  </p>

                  {/* Size Selector */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs text-[#52555A]">
                      <span className="font-medium text-[#111214]">Presentación</span>
                      <span className="font-mono tabular-nums">
                        {variant.servings} servicios
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {product.variants.map((option) => {
                        const selected = option.id === variant.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => updateVariant(product.id, option.id)}
                            className={`h-9 rounded border font-mono text-xs font-medium tabular-nums whitespace-nowrap transition-colors duration-150 ${
                              selected
                                ? 'border-[#0F766E] bg-[#0F766E]/8 text-[#0F766E]'
                                : 'border-[#E4E4DF] bg-[#F6F6F3]/60 text-[#52555A] hover:border-[#111214]/40 hover:text-[#111214]'
                            }`}
                          >
                            {option.sizeLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Flavor Selector */}
                  <div className="mt-4">
                    <span className="block text-xs font-medium text-[#111214]">Sabor</span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {product.flavors.map((optionFlavor) => {
                        const selected = optionFlavor === flavor;
                        return (
                          <button
                            key={optionFlavor}
                            type="button"
                            onClick={() => updateFlavor(product.id, optionFlavor)}
                            className={`h-8 rounded border px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                              selected
                                ? 'border-[#111214] bg-[#111214] text-[#F6F6F3]'
                                : 'border-[#E4E4DF] bg-white text-[#52555A] hover:border-[#111214]/40 hover:text-[#111214]'
                            }`}
                          >
                            {optionFlavor}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Price Baseline & Primary Action */}
                  <div className="mt-auto pt-6">
                    <div className="flex items-end justify-between border-t border-[#E4E4DF] pt-4">
                      <div>
                        <p className="font-mono text-xl font-semibold tabular-nums text-[#111214]">
                          {formatDop(variant.priceDop)}
                        </p>
                        <p className="font-mono text-xs tabular-nums text-[#52555A]">
                          {formatDop(pricePerServing)} / servicio
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAdd(product, variant, flavor)}
                        className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-md px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
                          isAdded
                            ? 'bg-[#111214]'
                            : 'bg-[#0F766E] hover:bg-[#0C625B]'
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
                            <span>Añadir al carrito</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Clinical Quick-View Modal */}
      {quickViewProduct && (() => {
        const { variant, flavor } = getSelection(quickViewProduct);
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111214]/60 p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-view-title"
            onClick={() => setQuickViewProduct(null)}
          >
            <div
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-[#E4E4DF] bg-[#FFFFFF]"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#E4E4DF] px-6 py-4">
                <p className="font-mono text-xs tabular-nums text-[#52555A]">
                  SKU {quickViewProduct.sku} · Lote {quickViewProduct.batchCode}
                </p>
                <button
                  type="button"
                  onClick={() => setQuickViewProduct(null)}
                  aria-label="Cerrar vista rápida"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E4E4DF] text-[#111214] hover:bg-[#F6F6F3]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-5 md:border-r md:border-[#E4E4DF]">
                  <ProductVisual
                    src={variant.image ?? quickViewProduct.image}
                    alt={quickViewProduct.name}
                    label={quickViewProduct.name}
                    sizeLabel={variant.sizeLabel}
                    className="aspect-[4/3] h-full w-full"
                  />
                </div>

                <div className="p-6 md:col-span-7">
                  <p className="text-xs text-[#0F766E]">
                    {quickViewProduct.category} · {quickViewProduct.puritySpec}
                  </p>
                  <h3
                    id="quick-view-title"
                    className="mt-1.5 text-xl font-bold text-[#111214]"
                  >
                    {quickViewProduct.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#52555A]">
                    {quickViewProduct.shortDescription}
                  </p>

                  {/* Clinical Nutrition / Macros Table */}
                  <div className="mt-5 border-t border-[#E4E4DF] pt-4">
                    <p className="text-xs font-semibold text-[#111214]">
                      Perfil nutricional por porción ({quickViewProduct.servingSize})
                    </p>
                    <dl className="mt-2.5 divide-y divide-[#E4E4DF] border-y border-[#E4E4DF] text-xs">
                      {quickViewProduct.macros.map((macro) => (
                        <div
                          key={macro.label}
                          className="flex items-center justify-between py-2"
                        >
                          <dt className="text-[#52555A]">{macro.label}</dt>
                          <dd className="font-mono font-medium tabular-nums text-[#111214]">
                            {macro.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  {/* Ingredients & Usage */}
                  <div className="mt-4 space-y-2 text-xs text-[#52555A]">
                    <p>
                      <span className="font-semibold text-[#111214]">Ingredientes: </span>
                      {quickViewProduct.ingredients.join(', ')}.
                    </p>
                    <p>
                      <span className="font-semibold text-[#111214]">Protocolo de uso: </span>
                      {quickViewProduct.usageProtocol}
                    </p>
                  </div>

                  {/* Variant Controls inside Quick View */}
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <span className="block text-xs font-medium text-[#111214]">
                        Presentación
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {quickViewProduct.variants.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => updateVariant(quickViewProduct.id, option.id)}
                            className={`h-8 rounded border px-2.5 font-mono text-xs tabular-nums ${
                              option.id === variant.id
                                ? 'border-[#0F766E] bg-[#0F766E]/10 font-semibold text-[#0F766E]'
                                : 'border-[#E4E4DF] text-[#52555A] hover:border-[#111214]/40'
                            }`}
                          >
                            {option.sizeLabel}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-[#111214]">Sabor</span>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {quickViewProduct.flavors.map((optionFlavor) => (
                          <button
                            key={optionFlavor}
                            type="button"
                            onClick={() => updateFlavor(quickViewProduct.id, optionFlavor)}
                            className={`h-8 rounded border px-2.5 text-xs ${
                              optionFlavor === flavor
                                ? 'border-[#111214] bg-[#111214] text-white'
                                : 'border-[#E4E4DF] text-[#52555A] hover:border-[#111214]/40'
                            }`}
                          >
                            {optionFlavor}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E4DF] pt-4">
                    <div>
                      <p className="font-mono text-xl font-semibold tabular-nums text-[#111214]">
                        {formatDop(variant.priceDop)}
                      </p>
                      <p className="font-mono text-xs tabular-nums text-[#52555A]">
                        {variant.servings} dosis · En stock ({variant.stock})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        handleAdd(quickViewProduct, variant, flavor);
                        setQuickViewProduct(null);
                      }}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#0F766E] px-5 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#0C625B] active:scale-[0.98]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Añadir al carrito</span>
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
