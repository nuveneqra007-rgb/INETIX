import { useMemo, useState } from 'react';
import { Check, ChevronDown, Plus, Truck } from 'lucide-react';
import type { Product, ProductVariant } from '../types/store';
import { FREE_SHIPPING_THRESHOLD_DOP, formatDop } from '../utils/format';
import { useAnimatedNumber } from '../utils/motion';
import { ProductVisual } from './ProductVisual';

interface StackBuilderProps {
  products: Product[];
  onAddStackToCart: (
    items: { product: Product; variant: ProductVariant; flavor: string }[]
  ) => void;
}

interface PresetCombo {
  id: string;
  tag: string;
  name: string;
  discountLabel: string;
  discountRate: number;
  summary: string;
  items: { productId: string; preferredSize: string }[];
}

const PRESET_COMBOS: PresetCombo[] = [
  {
    id: 'performance-total',
    tag: 'MÁS ELEGIDO · 3 PRODUCTOS',
    name: 'Combo Performance Total',
    discountLabel: '−15%',
    discountRate: 0.15,
    summary: 'Creatina 200 Mesh 500g + Whey Isolate CFM 1kg + Electro-Hydrate 300g',
    items: [
      { productId: 'creatine-monohydrate-200', preferredSize: '500g' },
      { productId: 'whey-isolate-cfm', preferredSize: '1kg' },
      { productId: 'electro-hydrate-tropical', preferredSize: '300g' },
    ],
  },
  {
    id: 'despegue-fuerza',
    tag: 'ENTRENO INTENSO · 2 PRODUCTOS',
    name: 'Combo Despegue Fuerza',
    discountLabel: '−10%',
    discountRate: 0.1,
    summary: 'Creatina 200 Mesh 500g + Pre-Kinetic Fórmula Clínica 300g',
    items: [
      { productId: 'creatine-monohydrate-200', preferredSize: '500g' },
      { productId: 'pre-kinetic-clinical', preferredSize: '300g' },
    ],
  },
  {
    id: 'recuperacion-nocturna',
    tag: 'HIDRATACIÓN & SUEÑO · 2 PRODUCTOS',
    name: 'Combo Recuperación RD',
    discountLabel: '−10%',
    discountRate: 0.1,
    summary: 'Electro-Hydrate Na+K+Mg 300g + Magnesio Glicinato 400mg (60 caps)',
    items: [
      { productId: 'electro-hydrate-tropical', preferredSize: '300g' },
      { productId: 'magnesium-glycinate', preferredSize: '60 caps' },
    ],
  },
];

interface StepSelection {
  productId: string | null;
  variantId: string;
}

export function StackBuilder({ products, onAddStackToCart }: StackBuilderProps) {
  const [addedPresetId, setAddedPresetId] = useState<string | null>(null);
  const [customOpen, setCustomOpen] = useState(false);

  const creatineOptions = products.filter((p) => p.category === 'Creatina');
  const performanceOptions = products.filter(
    (p) => p.category === 'Pre-entreno' || p.category === 'Proteína'
  );
  const recoveryOptions = products.filter(
    (p) => p.category === 'Recuperación' || p.category === 'Proteína'
  );

  const defaultCreatine = creatineOptions[0]!;
  const defaultPerformance =
    performanceOptions.find((p) => p.category === 'Pre-entreno') ?? performanceOptions[0]!;
  const defaultRecovery =
    recoveryOptions.find((p) => p.category === 'Recuperación') ?? recoveryOptions[0]!;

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
  const [customAdded, setCustomAdded] = useState(false);

  const resolvedPresets = useMemo(() => {
    return PRESET_COMBOS.map((preset) => {
      const entries = preset.items
        .map(({ productId, preferredSize }) => {
          const product = products.find((p) => p.id === productId);
          if (!product) return null;
          const variant =
            product.variants.find((v) => v.sizeLabel === preferredSize) ?? product.variants[0]!;
          return { product, variant, flavor: product.flavors[0] ?? 'Sin Sabor' };
        })
        .filter(
          (entry): entry is { product: Product; variant: ProductVariant; flavor: string } =>
            entry !== null
        );

      const subtotalDop = entries.reduce((sum, item) => sum + item.variant.priceDop, 0);
      const finalDop = subtotalDop - Math.round(subtotalDop * preset.discountRate);
      return {
        ...preset,
        entries,
        subtotalDop,
        finalDop,
        freeShipping: finalDop >= FREE_SHIPPING_THRESHOLD_DOP,
      };
    });
  }, [products]);

  const customEntries = useMemo(() => {
    const rawSteps = [step1, step2, step3];
    const resolved: {
      stepCode: string;
      product: Product;
      variant: ProductVariant;
      flavor: string;
    }[] = [];
    const codes = ['01', '02', '03'];

    rawSteps.forEach((step, idx) => {
      if (!step.productId) return;
      const product = products.find((p) => p.id === step.productId);
      if (!product) return;
      const variant =
        product.variants.find((v) => v.id === step.variantId) ?? product.variants[0]!;
      resolved.push({
        stepCode: codes[idx] ?? '01',
        product,
        variant,
        flavor: product.flavors[0] ?? 'Sin Sabor',
      });
    });
    return resolved;
  }, [step1, step2, step3, products]);

  const customCount = customEntries.length;
  const customRate = customCount >= 3 ? 0.15 : customCount === 2 ? 0.1 : 0;
  const customSubtotal = customEntries.reduce((acc, item) => acc + item.variant.priceDop, 0);
  const customDiscount = Math.round(customSubtotal * customRate);
  const customTotal = customSubtotal - customDiscount;
  const animCustomTotal = useAnimatedNumber(customTotal, 220);

  const handleAddPreset = (
    presetId: string,
    entries: { product: Product; variant: ProductVariant; flavor: string }[]
  ) => {
    onAddStackToCart(entries);
    setAddedPresetId(presetId);
    window.setTimeout(() => setAddedPresetId((prev) => (prev === presetId ? null : prev)), 1800);
  };

  const handleAddCustom = () => {
    if (customEntries.length < 2) return;
    onAddStackToCart(
      customEntries.map(({ product, variant, flavor }) => ({ product, variant, flavor }))
    );
    setCustomAdded(true);
    window.setTimeout(() => setCustomAdded(false), 1800);
  };

  const handleSelectCustom = (
    setter: React.Dispatch<React.SetStateAction<StepSelection>>,
    product: Product | null
  ) => {
    if (!product) {
      setter({ productId: null, variantId: '' });
      return;
    }
    const preferred = product.variants.find((v) => v.sizeLabel === '500g') ?? product.variants[0]!;
    setter({ productId: product.id, variantId: preferred.id });
  };

  return (
    <section id="stack" className="border-t border-[#E4DFD4] bg-[#EAE5DA] py-20 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-[#DDD7CB] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#B85A34] uppercase">
              03 / Combos por Protocolo
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.035em] text-[#161513] sm:text-[38px] sm:leading-[1.08]">
              Combina y ahorra{' '}
              <span className="kx-serif font-normal text-[#B85A34]">hasta 15%.</span>
            </h2>
          </div>
          <p className="max-w-[40ch] text-sm leading-relaxed text-[#57534E]">
            Fórmulas sin ingredientes duplicados. Elige un combo listo en un clic o arma tu propio
            stack de 2 o 3 fases.
          </p>
        </div>

        {/* Split: Editorial Still Life Left + 3 One-Click Preset Combos Right */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="relative overflow-hidden rounded-2xl border border-[#DDD7CB] bg-[#F5F2EB] lg:col-span-5">
            <ProductVisual
              src="/images/editorial/combo-family.jpg"
              alt="Familia de suplementos KINETIX sobre piedra caliza natural"
              label="Combos KINETIX"
              className="h-full min-h-[340px] w-full"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#161513]/75 via-[#161513]/25 to-transparent p-6 text-[#F5F2EB]">
              <p className="font-mono text-[10.5px] tracking-[0.12em] text-[#F5F2EB]/80 uppercase">
                SINERGIA COMPLETA
              </p>
              <p className="mt-1 text-lg font-semibold tracking-[-0.02em]">
                2 fases −10% · 3 fases −15% + Envío gratis RD
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 lg:col-span-7">
            {resolvedPresets.map((preset) => {
              const isAdded = addedPresetId === preset.id;
              return (
                <article
                  key={preset.id}
                  className="kx-lift flex flex-col justify-between gap-4 rounded-2xl border border-[#DDD7CB] bg-[#FFFFFF] p-5 sm:flex-row sm:items-center sm:p-6"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10.5px] tracking-[0.1em] text-[#57534E] uppercase">
                        {preset.tag}
                      </span>
                      <span className="rounded-full bg-[#B85A34]/12 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#B85A34]">
                        {preset.discountLabel}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-semibold tracking-[-0.02em] text-[#161513]">
                      {preset.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#57534E]">{preset.summary}</p>

                    <div className="mt-3 flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {preset.entries.map((entry) => (
                          <ProductVisual
                            key={entry.product.id}
                            src={entry.product.image}
                            alt={entry.product.name}
                            label={entry.product.name}
                            className="h-9 w-9 rounded-lg border border-[#E4DFD4] bg-[#F5F2EB] p-0.5"
                            imageClassName="!object-contain"
                          />
                        ))}
                      </div>
                      {preset.freeShipping && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#B85A34]">
                          <Truck className="h-3 w-3" aria-hidden="true" />
                          Envío gratis RD
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-[#ECE7DC] pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    <div className="sm:text-right">
                      <p className="font-mono text-xs text-[#8C877E] line-through tabular-nums">
                        {formatDop(preset.subtotalDop)}
                      </p>
                      <p className="font-mono text-xl font-semibold tracking-[-0.02em] tabular-nums text-[#161513]">
                        {formatDop(preset.finalDop)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddPreset(preset.id, preset.entries)}
                      className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-5 text-xs font-semibold transition-[background-color,transform] duration-150 active:scale-[0.97] ${
                        isAdded
                          ? 'bg-[#B85A34] text-[#F5F2EB]'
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
                          <span>Añadir combo</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Collapsible Custom Stack Builder (for power users, zero clutter by default) */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-[#DDD7CB] bg-[#F5F2EB]">
          <button
            type="button"
            aria-expanded={customOpen}
            onClick={() => setCustomOpen((prev) => !prev)}
            className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-[#FFFFFF]/60"
          >
            <div>
              <p className="text-sm font-semibold text-[#161513]">
                ¿Prefieres armar tu propio stack personalizado?
              </p>
              <p className="mt-0.5 text-xs text-[#57534E]">
                Elige 2 o 3 productos a tu medida con el mismo descuento automático (−10% / −15%).
              </p>
            </div>
            <span
              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DDD7CB] bg-[#FFFFFF] text-[#161513] transition-transform duration-200 ${
                customOpen ? 'rotate-180' : ''
              }`}
            >
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>

          <div className="kx-collapse" data-open={customOpen}>
            <div>
              <div className="grid grid-cols-1 gap-6 border-t border-[#DDD7CB] p-6 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-8">
                  {[
                    {
                      code: '01',
                      title: 'Base: Creatina',
                      optional: false,
                      options: creatineOptions,
                      selection: step1,
                      setSelection: setStep1,
                    },
                    {
                      code: '02',
                      title: 'Pre-entreno o Proteína',
                      optional: true,
                      options: performanceOptions,
                      selection: step2,
                      setSelection: setStep2,
                    },
                    {
                      code: '03',
                      title: 'Hidratación o Descanso',
                      optional: true,
                      options: recoveryOptions,
                      selection: step3,
                      setSelection: setStep3,
                    },
                  ].map((phase) => (
                    <div key={phase.code}>
                      <div className="flex items-center justify-between">
                        <p className="font-mono text-xs font-semibold text-[#161513]">
                          <span className="text-[#B85A34]">/{phase.code}</span> {phase.title}
                        </p>
                        {phase.optional && phase.selection.productId && (
                          <button
                            type="button"
                            onClick={() => handleSelectCustom(phase.setSelection, null)}
                            className="font-mono text-[11px] text-[#57534E] underline underline-offset-4 hover:text-[#161513]"
                          >
                            Omitir
                          </button>
                        )}
                      </div>
                      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {phase.options.map((product) => {
                          const selected = phase.selection.productId === product.id;
                          const variant = selected
                            ? product.variants.find((v) => v.id === phase.selection.variantId) ??
                              product.variants[0]!
                            : product.variants.find((v) => v.sizeLabel === '500g') ??
                              product.variants[0]!;
                          return (
                            <div
                              key={product.id}
                              className={`rounded-xl border p-3 transition-colors ${
                                selected
                                  ? 'border-[#161513] bg-[#FFFFFF]'
                                  : 'border-[#DDD7CB] bg-[#FFFFFF]/65 hover:border-[#161513]/35'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => handleSelectCustom(phase.setSelection, product)}
                                className="flex w-full items-center gap-3 text-left"
                              >
                                <ProductVisual
                                  src={product.image}
                                  alt={product.name}
                                  label={product.name}
                                  className="h-12 w-12 shrink-0 rounded-lg border border-[#ECE7DC] bg-[#F5F2EB] p-0.5"
                                  imageClassName="!object-contain"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-semibold text-[#161513]">
                                    {product.name}
                                  </p>
                                  <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#57534E]">
                                    {variant.sizeLabel} · {formatDop(variant.priceDop)}
                                  </p>
                                </div>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Custom Summary Box */}
                <div className="flex flex-col justify-between rounded-xl border border-[#DDD7CB] bg-[#FFFFFF] p-5 lg:col-span-4">
                  <div>
                    <div className="flex items-center justify-between font-mono text-[11px] text-[#57534E]">
                      <span>TU STACK</span>
                      <span className="rounded-full bg-[#161513] px-2.5 py-0.5 text-[#F5F2EB]">
                        {customCount} / 3
                      </span>
                    </div>
                    <ul className="mt-4 divide-y divide-[#ECE7DC] text-xs">
                      {customEntries.map((entry) => (
                        <li
                          key={`${entry.stepCode}-${entry.product.id}`}
                          className="flex justify-between gap-2 py-2.5"
                        >
                          <span className="truncate font-medium text-[#161513]">
                            {entry.product.name}
                          </span>
                          <span className="shrink-0 font-mono tabular-nums text-[#57534E]">
                            {formatDop(entry.variant.priceDop)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 border-t border-[#ECE7DC] pt-4">
                    {customDiscount > 0 && (
                      <div className="flex justify-between text-xs font-medium text-[#B85A34]">
                        <span>Ahorro (−{Math.round(customRate * 100)}%)</span>
                        <span className="font-mono tabular-nums">−{formatDop(customDiscount)}</span>
                      </div>
                    )}
                    <div className="mt-1.5 flex items-baseline justify-between">
                      <span className="text-sm font-semibold text-[#161513]">Total</span>
                      <span className="font-mono text-2xl font-semibold tabular-nums text-[#161513]">
                        {formatDop(Math.round(animCustomTotal))}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={customCount < 2}
                      onClick={handleAddCustom}
                      className={`mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full text-xs font-semibold transition-all active:scale-[0.98] ${
                        customCount < 2
                          ? 'cursor-not-allowed bg-[#EAE5DA] text-[#8C877E]'
                          : customAdded
                            ? 'bg-[#B85A34] text-[#F5F2EB]'
                            : 'bg-[#161513] text-[#F5F2EB] hover:bg-[#B85A34]'
                      }`}
                    >
                      {customCount < 2
                        ? 'Elige al menos 2 productos'
                        : customAdded
                          ? 'Stack añadido a tu bolsa'
                          : `Añadir stack (−${Math.round(customRate * 100)}%)`}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
