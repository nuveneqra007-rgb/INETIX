import { useMemo, useState } from 'react';
import { Check, Layers, Plus } from 'lucide-react';
import type { Product, ProductVariant } from '../types/store';
import { FREE_SHIPPING_THRESHOLD_DOP, formatDop } from '../utils/format';

interface StackBuilderProps {
  products: Product[];
  onAddStackToCart: (
    items: { product: Product; variant: ProductVariant; flavor: string }[]
  ) => void;
}

interface StepSelection {
  productId: string | null;
  variantId: string;
}

export function StackBuilder({ products, onAddStackToCart }: StackBuilderProps) {
  const creatineOptions = products.filter((p) => p.category === 'Creatina');
  const performanceOptions = products.filter(
    (p) => p.category === 'Pre-entreno' || p.category === 'Proteína'
  );
  const recoveryOptions = products.filter(
    (p) => p.category === 'Recuperación' || p.category === 'Proteína'
  );

  const defaultCreatine = creatineOptions[0]!;
  const defaultPerformance = performanceOptions.find((p) => p.category === 'Pre-entreno') ?? performanceOptions[0]!;
  const defaultRecovery = recoveryOptions.find((p) => p.category === 'Recuperación') ?? recoveryOptions[0]!;

  const [step1, setStep1] = useState<StepSelection>({
    productId: defaultCreatine.id,
    variantId:
      defaultCreatine.variants.find((v) => v.sizeLabel === '500g')?.id ??
      defaultCreatine.variants[0]!.id,
  });
  const [step2, setStep2] = useState<StepSelection>({
    productId: defaultPerformance.id,
    variantId: defaultPerformance.variants[0]!.id,
  });
  const [step3, setStep3] = useState<StepSelection>({
    productId: defaultRecovery.id,
    variantId: defaultRecovery.variants[0]!.id,
  });
  const [bundleAdded, setBundleAdded] = useState(false);

  const selectedEntries = useMemo(() => {
    const rawSteps = [step1, step2, step3];
    const resolved: {
      stepLabel: string;
      product: Product;
      variant: ProductVariant;
      flavor: string;
    }[] = [];

    const labels = ['Base Creatina', 'Rendimiento', 'Recuperación'];

    rawSteps.forEach((step, idx) => {
      if (!step.productId) return;
      const product = products.find((p) => p.id === step.productId);
      if (!product) return;
      const variant =
        product.variants.find((v) => v.id === step.variantId) ?? product.variants[0]!;
      resolved.push({
        stepLabel: labels[idx] ?? 'Producto',
        product,
        variant,
        flavor: product.flavors[0] ?? 'Sin Sabor',
      });
    });

    return resolved;
  }, [step1, step2, step3, products]);

  const count = selectedEntries.length;
  const discountRate = count >= 3 ? 0.15 : count === 2 ? 0.1 : 0;
  const subtotalDop = selectedEntries.reduce((acc, item) => acc + item.variant.priceDop, 0);
  const discountDop = Math.round(subtotalDop * discountRate);
  const finalTotalDop = subtotalDop - discountDop;
  const qualifiesFreeShipping = finalTotalDop >= FREE_SHIPPING_THRESHOLD_DOP;

  const handleSelectProduct = (
    setter: React.Dispatch<React.SetStateAction<StepSelection>>,
    product: Product | null
  ) => {
    if (!product) {
      setter({ productId: null, variantId: '' });
      return;
    }
    const preferredVariant =
      product.variants.find((v) => v.sizeLabel === '500g') ?? product.variants[0]!;
    setter({ productId: product.id, variantId: preferredVariant.id });
  };

  const handleAddBundle = () => {
    if (selectedEntries.length < 2) return;
    onAddStackToCart(
      selectedEntries.map((entry) => ({
        product: entry.product,
        variant: entry.variant,
        flavor: entry.flavor,
      }))
    );
    setBundleAdded(true);
    window.setTimeout(() => setBundleAdded(false), 1800);
  };

  return (
    <section id="stack" className="bg-[#F6F6F3] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#0F766E]">Armador de Stack Clínico</p>
          <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#111214] sm:text-3xl">
            Combina 2 o 3 pasos y ahorra hasta 15% automático
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#52555A] sm:text-base">
            Cada fórmula está calibrada para trabajar en sinergia sin duplicar estimulantes ni
            dosis innecesarias. Con 2 productos ahorras 10%; con el protocolo completo de 3 pasos
            obtienes 15% de descuento inmediato.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* 3-Step Configuration Column */}
          <div className="space-y-6 lg:col-span-8">
            {/* Step 1: Base Creatine */}
            <div className="rounded-lg border border-[#E4E4DF] bg-[#FFFFFF] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-xs tabular-nums text-[#0F766E]">
                    Paso 01 · Base obligatoria
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-[#111214]">
                    Base de Creatina Monohidrato
                  </h3>
                </div>
                <span className="text-xs text-[#52555A]">Saturación celular diaria</span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {creatineOptions.map((product) => {
                  const isSelected = step1.productId === product.id;
                  const activeVariant =
                    isSelected
                      ? product.variants.find((v) => v.id === step1.variantId) ?? product.variants[0]!
                      : product.variants.find((v) => v.sizeLabel === '500g') ?? product.variants[0]!;

                  return (
                    <div
                      key={product.id}
                      className={`rounded-md border p-4 transition-colors duration-150 ${
                        isSelected
                          ? 'border-[#0F766E] bg-[#0F766E]/[0.04]'
                          : 'border-[#E4E4DF] bg-[#FFFFFF] hover:border-[#111214]/35'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectProduct(setStep1, product)}
                        className="w-full text-left"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-sm font-semibold text-[#111214]">
                            {product.name}
                          </span>
                          <span className="font-mono text-sm font-semibold tabular-nums text-[#111214] shrink-0">
                            {formatDop(activeVariant.priceDop)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#52555A]">{product.puritySpec}</p>
                      </button>

                      {isSelected && (
                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#E4E4DF] pt-3">
                          {product.variants.map((variant) => (
                            <button
                              key={variant.id}
                              type="button"
                              onClick={() =>
                                setStep1({ productId: product.id, variantId: variant.id })
                              }
                              className={`h-7 rounded border px-2.5 font-mono text-xs tabular-nums ${
                                step1.variantId === variant.id
                                  ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                  : 'border-[#E4E4DF] bg-white text-[#52555A] hover:text-[#111214]'
                              }`}
                            >
                              {variant.sizeLabel}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Performance */}
            <div className="rounded-lg border border-[#E4E4DF] bg-[#FFFFFF] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-xs tabular-nums text-[#0F766E]">
                    Paso 02 · Rendimiento
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-[#111214]">
                    Pre-entreno o Síntesis Proteica
                  </h3>
                </div>
                {step2.productId && (
                  <button
                    type="button"
                    onClick={() => handleSelectProduct(setStep2, null)}
                    className="text-xs font-medium text-[#52555A] underline underline-offset-4 hover:text-[#111214]"
                  >
                    Omitir paso
                  </button>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {performanceOptions.map((product) => {
                  const isSelected = step2.productId === product.id;
                  const activeVariant =
                    isSelected
                      ? product.variants.find((v) => v.id === step2.variantId) ?? product.variants[0]!
                      : product.variants[0]!;

                  return (
                    <div
                      key={product.id}
                      className={`rounded-md border p-4 transition-colors duration-150 ${
                        isSelected
                          ? 'border-[#0F766E] bg-[#0F766E]/[0.04]'
                          : 'border-[#E4E4DF] bg-[#FFFFFF] hover:border-[#111214]/35'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectProduct(setStep2, product)}
                        className="w-full text-left"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-sm font-semibold text-[#111214]">
                            {product.name}
                          </span>
                          <span className="font-mono text-sm font-semibold tabular-nums text-[#111214] shrink-0">
                            {formatDop(activeVariant.priceDop)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#52555A]">{product.puritySpec}</p>
                      </button>

                      {isSelected && (
                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#E4E4DF] pt-3">
                          {product.variants.map((variant) => (
                            <button
                              key={variant.id}
                              type="button"
                              onClick={() =>
                                setStep2({ productId: product.id, variantId: variant.id })
                              }
                              className={`h-7 rounded border px-2.5 font-mono text-xs tabular-nums ${
                                step2.variantId === variant.id
                                  ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                  : 'border-[#E4E4DF] bg-white text-[#52555A] hover:text-[#111214]'
                              }`}
                            >
                              {variant.sizeLabel}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Recovery */}
            <div className="rounded-lg border border-[#E4E4DF] bg-[#FFFFFF] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-xs tabular-nums text-[#0F766E]">
                    Paso 03 · Recuperación
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-[#111214]">
                    Hidratación Electrolítica o Proteína Aislada
                  </h3>
                </div>
                {step3.productId && (
                  <button
                    type="button"
                    onClick={() => handleSelectProduct(setStep3, null)}
                    className="text-xs font-medium text-[#52555A] underline underline-offset-4 hover:text-[#111214]"
                  >
                    Omitir paso
                  </button>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {recoveryOptions.map((product) => {
                  const isSelected = step3.productId === product.id;
                  const activeVariant =
                    isSelected
                      ? product.variants.find((v) => v.id === step3.variantId) ?? product.variants[0]!
                      : product.variants[0]!;

                  return (
                    <div
                      key={product.id}
                      className={`rounded-md border p-4 transition-colors duration-150 ${
                        isSelected
                          ? 'border-[#0F766E] bg-[#0F766E]/[0.04]'
                          : 'border-[#E4E4DF] bg-[#FFFFFF] hover:border-[#111214]/35'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectProduct(setStep3, product)}
                        className="w-full text-left"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-sm font-semibold text-[#111214]">
                            {product.name}
                          </span>
                          <span className="font-mono text-sm font-semibold tabular-nums text-[#111214] shrink-0">
                            {formatDop(activeVariant.priceDop)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#52555A]">{product.puritySpec}</p>
                      </button>

                      {isSelected && (
                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#E4E4DF] pt-3">
                          {product.variants.map((variant) => (
                            <button
                              key={variant.id}
                              type="button"
                              onClick={() =>
                                setStep3({ productId: product.id, variantId: variant.id })
                              }
                              className={`h-7 rounded border px-2.5 font-mono text-xs tabular-nums ${
                                step3.variantId === variant.id
                                  ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                  : 'border-[#E4E4DF] bg-white text-[#52555A] hover:text-[#111214]'
                              }`}
                            >
                              {variant.sizeLabel}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sticky Stack Summary Column */}
          <aside className="rounded-lg border border-[#E4E4DF] bg-[#FFFFFF] p-6 lg:sticky lg:top-24 lg:col-span-4">
            <div className="flex items-center justify-between border-b border-[#E4E4DF] pb-4">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[#111214]">Resumen de tu Stack</h3>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-[#0F766E]">
                {count} / 3 pasos
              </span>
            </div>

            {/* Discount Tier Progress */}
            <div className="mt-4 grid grid-cols-2 gap-2 text-center font-mono text-xs tabular-nums">
              <div
                className={`rounded border py-2 ${
                  count === 2
                    ? 'border-[#0F766E] bg-[#0F766E]/10 font-semibold text-[#0F766E]'
                    : 'border-[#E4E4DF] text-[#52555A]'
                }`}
              >
                2 pasos · -10%
              </div>
              <div
                className={`rounded border py-2 ${
                  count >= 3
                    ? 'border-[#0F766E] bg-[#0F766E]/10 font-semibold text-[#0F766E]'
                    : 'border-[#E4E4DF] text-[#52555A]'
                }`}
              >
                3 pasos · -15%
              </div>
            </div>

            {/* Selected Items List */}
            <ul className="mt-5 divide-y divide-[#E4E4DF] border-y border-[#E4E4DF]">
              {selectedEntries.map((entry) => (
                <li
                  key={`${entry.stepLabel}-${entry.product.id}-${entry.variant.id}`}
                  className="flex items-start justify-between gap-3 py-3.5 text-sm"
                >
                  <div>
                    <p className="text-[11px] font-medium text-[#52555A]">{entry.stepLabel}</p>
                    <p className="font-medium text-[#111214]">{entry.product.name}</p>
                    <p className="font-mono text-xs tabular-nums text-[#52555A]">
                      {entry.variant.sizeLabel} · {entry.flavor}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-medium tabular-nums text-[#111214] shrink-0">
                    {formatDop(entry.variant.priceDop)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Totals Breakdown */}
            <dl className="mt-5 space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-[#52555A]">
                <dt>Precio regular</dt>
                <dd className="font-mono tabular-nums">{formatDop(subtotalDop)}</dd>
              </div>
              <div className="flex items-center justify-between text-[#0F766E]">
                <dt>Descuento Stack ({Math.round(discountRate * 100)}%)</dt>
                <dd className="font-mono font-semibold tabular-nums">
                  -{formatDop(discountDop)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-[#52555A]">
                <dt>Envío en RD</dt>
                <dd className="font-mono tabular-nums">
                  {qualifiesFreeShipping ? 'Gratis' : 'RD$250'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-[#E4E4DF] pt-3">
                <dt className="font-semibold text-[#111214]">Total del Stack</dt>
                <dd className="font-mono text-xl font-bold tabular-nums text-[#111214]">
                  {formatDop(finalTotalDop)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              disabled={count < 2}
              onClick={handleAddBundle}
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#0F766E] px-5 text-sm font-semibold text-white transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#0C625B] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {bundleAdded ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Stack añadido al carrito</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {count < 2
                      ? 'Elige al menos 2 pasos'
                      : `Añadir Stack (-${Math.round(discountRate * 100)}%)`}
                  </span>
                </>
              )}
            </button>

            <p className="mt-3 text-center text-xs text-[#52555A]">
              El descuento de bundle se aplica automáticamente en tu carrito y resumen de WhatsApp.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
