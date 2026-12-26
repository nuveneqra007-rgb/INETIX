import { useMemo, useState } from 'react';
import { Check, ChevronDown, Plus, Truck, Zap } from 'lucide-react';
import type { Product, ProductVariant } from '../types/store';
import { FREE_SHIPPING_THRESHOLD_DOP, formatDop } from '../utils/format';
import { launchFlyToCart, useAnimatedNumber, useParallax, useSpotlight } from '../utils/motion';
import { ProductVisual, STUDIO_IMAGE_MAP } from './ProductVisual';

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
    id: 'masa-fuerza',
    tag: 'COMBO #1 MÁS VENDIDO · 3 PRODUCTOS',
    name: 'Combo Masa & Fuerza Total',
    discountLabel: '−15%',
    discountRate: 0.15,
    summary:
      'ON Gold Standard 100% Whey (5 lb) + ON Micronized Creatine (300g) + NOW Magnesio Glicinato',
    items: [
      { productId: 'on-gold-standard-whey', preferredSize: '5 lb' },
      { productId: 'on-micronized-creatine', preferredSize: '300g' },
      { productId: 'now-magnesium-glycinate', preferredSize: '60 caps' },
    ],
  },
  {
    id: 'definicion-energia',
    tag: 'DEFINICIÓN & EXPLOSIÓN · 2 PRODUCTOS',
    name: 'Combo Definición & Energía',
    discountLabel: '−10%',
    discountRate: 0.1,
    summary: 'Dymatize ISO100 Hydrolyzed (1.6 lb) + Ghost Legend V4 Pre-Workout (30 serv)',
    items: [
      { productId: 'dymatize-iso100', preferredSize: '1.6 lb' },
      { productId: 'ghost-legend-v4', preferredSize: '30 serv' },
    ],
  },
  {
    id: 'recuperacion-nutricionista',
    tag: 'RECUPERACIÓN NOCTURNA · 3 PRODUCTOS',
    name: 'Combo Recuperación & Sueño',
    discountLabel: '−15%',
    discountRate: 0.15,
    summary: 'NOW Bisglicinato de Magnesio + Nordic Naturals Ultimate Omega + ON ZMA (90 caps)',
    items: [
      { productId: 'now-magnesium-glycinate', preferredSize: '60 caps' },
      { productId: 'nordic-ultimate-omega', preferredSize: '60 caps' },
      { productId: 'on-zma-recovery', preferredSize: '90 caps' },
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

  const spotlight = useSpotlight();
  const comboParallaxRef = useParallax<HTMLDivElement>(14);

  const creatineOptions = products.filter((p) => p.category === 'Creatina');
  const proteinOrPreOptions = products.filter(
    (p) => p.category === 'Proteína' || p.category === 'Pre-entreno'
  );
  const recoveryOptions = products.filter((p) => p.category === 'Recuperación');

  const defaultCreatine = creatineOptions[0]!;
  const defaultProtein = proteinOrPreOptions[0]!;
  const defaultRecovery = recoveryOptions[0]!;

  const [step1, setStep1] = useState<StepSelection>({
    productId: defaultCreatine.id,
    variantId: defaultCreatine.variants[0]!.id,
  });
  const [step2, setStep2] = useState<StepSelection>({
    productId: defaultProtein.id,
    variantId: defaultProtein.variants[0]!.id,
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
    entries: { product: Product; variant: ProductVariant; flavor: string }[],
    sourceEl: HTMLElement | null
  ) => {
    const firstImg = entries[0]?.product.image;
    if (firstImg) launchFlyToCart(sourceEl, STUDIO_IMAGE_MAP[firstImg] ?? firstImg);
    onAddStackToCart(entries);
    setAddedPresetId(presetId);
    window.setTimeout(() => setAddedPresetId((prev) => (prev === presetId ? null : prev)), 1800);
  };

  const handleAddCustom = (sourceEl: HTMLElement | null) => {
    if (customEntries.length < 2) return;
    const firstImg = customEntries[0]?.product.image;
    if (firstImg) launchFlyToCart(sourceEl, STUDIO_IMAGE_MAP[firstImg] ?? firstImg);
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
    setter({ productId: product.id, variantId: product.variants[0]!.id });
  };

  return (
    <section
      id="stack"
      className="kx-urban-grid relative overflow-hidden border-t border-white/10 bg-[#0B0D10] py-20 text-[#F4F5F7] sm:py-26"
    >
      {/* Ambient Volt Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[-10%] h-[460px] w-[460px] rounded-full bg-[#C8FF00]/[0.07] blur-[120px]"
      />

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Clean Urban Dark Header (zero // comment slashes) */}
        <div className="flex flex-col gap-4 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2">
              <span className="h-[3px] w-4 rounded-full bg-[#C8FF00]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#C8FF00] uppercase">
                COMBOS &amp; AHORRO
              </span>
            </div>
            <h2 className="kx-display mt-2 text-4xl text-[#F4F5F7] sm:text-6xl">
              COMBOS LISTOS{' '}
              <span className="kx-display-italic text-[#C8FF00]">MÁXIMO AHORRO</span>
            </h2>
          </div>
          <p className="max-w-[44ch] text-sm leading-relaxed text-[#A6ACB8]">
            La forma más inteligente de suplementarte: lleva tu stack completo en 1 clic con hasta
            15% de descuento directo y envío gratis en todo RD.
          </p>
        </div>

        {/* Split: Floating Dark Combo Stage Left + 3 High-Energy Preset Cards Right */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <div
            onMouseMove={spotlight.onMouseMove}
            onMouseLeave={spotlight.onMouseLeave}
            className="kx-spotlight relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-b from-[#171B24] to-[#101319] p-6 lg:col-span-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C8FF00]/14 blur-3xl"
            />

            <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
              <span className="rounded-full bg-[#C8FF00] px-3 py-1 font-bold text-[#0B0D10] uppercase">
                STACK PRO COMPLETO
              </span>
              <span className="font-bold text-[#C8FF00]">ENVÍO GRATIS RD</span>
            </div>

            <div className="relative z-10 my-6 flex flex-1 items-center justify-center">
              <div ref={comboParallaxRef} className="w-full max-w-[350px] will-change-transform">
                <div className="kx-float">
                  <ProductVisual
                    src="/images/real/combo-whey-creatine.png"
                    alt="Combo real de proteína Whey Isolate, creatina y shaker"
                    label="Combo Proteína + Creatina"
                    className="aspect-square w-full bg-transparent p-2 drop-shadow-[0_24px_34px_rgba(0,0,0,0.7)]"
                  />
                </div>
              </div>
            </div>

            <div className="relative z-10 rounded-2xl border border-white/10 bg-[#0B0D10]/90 p-4">
              <p className="font-mono text-[10.5px] font-bold tracking-[0.1em] text-[#C8FF00] uppercase">
                REGLA DE COMBO KINETIX
              </p>
              <p className="mt-1 text-sm font-bold text-[#F4F5F7]">
                2 productos = −10% · 3 productos = −15% + Envío Gratis
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 lg:col-span-7">
            {resolvedPresets.map((preset) => {
              const isAdded = addedPresetId === preset.id;
              return (
                <article
                  key={preset.id}
                  onMouseMove={spotlight.onMouseMove}
                  onMouseLeave={spotlight.onMouseLeave}
                  className="kx-combo-card kx-spotlight kx-lift-dark flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-white/12 bg-[#14171F] p-5 sm:flex-row sm:items-center sm:p-6"
                >
                  <div className="relative z-10 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10.5px] font-bold tracking-[0.08em] text-[#9BA2B0] uppercase">
                        {preset.tag}
                      </span>
                      <span className="rounded bg-[#FF441F] px-2 py-0.5 font-mono text-[10.5px] font-bold text-white">
                        {preset.discountLabel}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-xl font-bold tracking-[-0.02em] text-[#F4F5F7]">
                      {preset.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#A6ACB8]">{preset.summary}</p>

                    {/* Staggered Fan-Out Bottle Trio on Card Hover */}
                    <div className="mt-3.5 flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        {preset.entries.map((entry, idx) => (
                          <div key={entry.product.id} className="flex items-center gap-1.5">
                            {idx > 0 && (
                              <span className="kx-combo-plus inline-block font-mono text-xs font-bold text-[#C8FF00]">
                                +
                              </span>
                            )}
                            <div className={`kx-combo-thumb kx-combo-thumb-${idx}`}>
                              <ProductVisual
                                src={entry.product.image}
                                alt={entry.product.name}
                                label={entry.product.name}
                                className="h-11 w-11 rounded-xl border border-white/15 bg-[#F4F5F7] p-1"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      {preset.freeShipping && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#C8FF00]/30 bg-[#C8FF00]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#C8FF00] uppercase">
                          <Truck className="h-3 w-3" aria-hidden="true" />
                          Envío gratis
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/10 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    <div className="sm:text-right">
                      <p className="font-mono text-xs text-[#7D8494] line-through tabular-nums">
                        {formatDop(preset.subtotalDop)}
                      </p>
                      <p className="font-mono text-2xl font-bold tracking-[-0.02em] tabular-nums text-[#F4F5F7]">
                        {formatDop(preset.finalDop)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleAddPreset(preset.id, preset.entries, e.currentTarget)}
                      className={`kx-sheen inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-5 font-mono text-xs font-bold uppercase active:scale-[0.95] ${
                        isAdded
                          ? 'bg-[#F4F5F7] text-[#0B0D10]'
                          : 'bg-[#C8FF00] text-[#0B0D10] hover:bg-[#D8FF42]'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>¡Combo en bolsa!</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Llevar combo</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Interactive Visual 1+1+1 Custom Combo Mixer */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-white/14 bg-[#14171F]">
          <button
            type="button"
            aria-expanded={customOpen}
            onClick={() => setCustomOpen((prev) => !prev)}
            className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-white/[0.03]"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C8FF00]/15 text-[#C8FF00]">
                <Zap className="h-5 w-5 fill-current" aria-hidden="true" />
              </span>
              <div>
                <p className="font-mono text-xs font-bold tracking-[0.08em] text-[#C8FF00] uppercase">
                  MEZCLADOR PERSONALIZADO 1 + 1 + 1
                </p>
                <p className="mt-0.5 text-base font-bold text-[#F4F5F7]">
                  ¿Quieres elegir tus propias marcas? Arma tu combo a medida aquí
                </p>
              </div>
            </div>
            <span
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#0B0D10] text-[#C8FF00] transition-transform duration-200 ${
                customOpen ? 'rotate-180' : ''
              }`}
            >
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>

          <div className="kx-collapse" data-open={customOpen}>
            <div>
              <div className="grid grid-cols-1 gap-6 border-t border-white/10 p-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-8">
                  {[
                    {
                      code: '01',
                      title: 'ELIGE TU CREATINA MONOHIDRATADA',
                      optional: false,
                      options: creatineOptions,
                      selection: step1,
                      setSelection: setStep1,
                    },
                    {
                      code: '02',
                      title: 'ELIGE TU PROTEÍNA O PRE-ENTRENO',
                      optional: true,
                      options: proteinOrPreOptions,
                      selection: step2,
                      setSelection: setStep2,
                    },
                    {
                      code: '03',
                      title: 'ELIGE TU RECUPERACIÓN RÁPIDA',
                      optional: true,
                      options: recoveryOptions,
                      selection: step3,
                      setSelection: setStep3,
                    },
                  ].map((phase) => (
                    <div key={phase.code}>
                      <div className="flex items-center justify-between">
                        <p className="font-mono text-xs font-bold tracking-[0.06em] text-[#F4F5F7]">
                          <span className="text-[#C8FF00]">{phase.code}</span> · {phase.title}
                        </p>
                        {phase.optional && phase.selection.productId && (
                          <button
                            type="button"
                            onClick={() => handleSelectCustom(phase.setSelection, null)}
                            className="font-mono text-[11px] text-[#9BA2B0] underline underline-offset-4 hover:text-[#C8FF00]"
                          >
                            Quitar slot
                          </button>
                        )}
                      </div>
                      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {phase.options.map((product) => {
                          const selected = phase.selection.productId === product.id;
                          const variant = selected
                            ? product.variants.find((v) => v.id === phase.selection.variantId) ??
                              product.variants[0]!
                            : product.variants[0]!;
                          return (
                            <button
                              key={product.id}
                              type="button"
                              onClick={() => handleSelectCustom(phase.setSelection, product)}
                              className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all active:scale-[0.98] ${
                                selected
                                  ? 'border-[#C8FF00] bg-[#C8FF00]/10'
                                  : 'border-white/10 bg-[#0B0D10] hover:border-white/25'
                              }`}
                            >
                              <ProductVisual
                                src={product.image}
                                alt={product.name}
                                label={product.name}
                                className="h-11 w-11 shrink-0 rounded-lg bg-[#F4F5F7] p-1"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-bold text-[#F4F5F7]">
                                  {product.name}
                                </p>
                                <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#C8FF00]">
                                  {variant.sizeLabel} · {formatDop(variant.priceDop)}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Live Visual 3-Slot Tray */}
                <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0B0D10] p-5 lg:col-span-4">
                  <div>
                    <div className="flex items-center justify-between font-mono text-[11px] font-bold">
                      <span className="text-[#A6ACB8]">TU MIX ACTUAL</span>
                      <span className="rounded-full bg-[#C8FF00] px-2.5 py-0.5 text-[#0B0D10]">
                        {customCount} / 3 SLOTS
                      </span>
                    </div>

                    {/* Visual 3-Bottle Preview */}
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {[0, 1, 2].map((idx) => {
                        const entry = customEntries[idx];
                        return (
                          <div
                            key={idx}
                            className={`flex aspect-square items-center justify-center rounded-xl border p-2 transition-all duration-200 ${
                              entry
                                ? 'border-[#C8FF00]/50 bg-[#F4F5F7]'
                                : 'border-dashed border-white/15 bg-white/[0.03]'
                            }`}
                          >
                            {entry ? (
                              <ProductVisual
                                key={entry.product.id}
                                src={entry.product.image}
                                alt={entry.product.name}
                                label={entry.product.name}
                                className="kx-scale-in h-full w-full bg-transparent"
                              />
                            ) : (
                              <span className="font-mono text-[10px] text-[#7D8494]">
                                SLOT 0{idx + 1}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <ul className="mt-4 divide-y divide-white/10 text-xs">
                      {customEntries.map((entry) => (
                        <li
                          key={`${entry.stepCode}-${entry.product.id}`}
                          className="flex justify-between gap-2 py-2.5"
                        >
                          <span className="truncate font-medium text-[#F4F5F7]">
                            {entry.product.name}
                          </span>
                          <span className="shrink-0 font-mono tabular-nums text-[#A6ACB8]">
                            {formatDop(entry.variant.priceDop)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 border-t border-white/10 pt-4">
                    {customDiscount > 0 && (
                      <div className="flex justify-between font-mono text-xs font-bold text-[#C8FF00]">
                        <span>DESCUENTO (−{Math.round(customRate * 100)}%)</span>
                        <span className="tabular-nums">−{formatDop(customDiscount)}</span>
                      </div>
                    )}
                    <div className="mt-1.5 flex items-baseline justify-between">
                      <span className="text-sm font-bold text-[#F4F5F7]">Total Combo</span>
                      <span className="font-mono text-2xl font-bold tabular-nums text-[#F4F5F7]">
                        {formatDop(Math.round(animCustomTotal))}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={customCount < 2}
                      onClick={(e) => handleAddCustom(e.currentTarget)}
                      className={`kx-sheen mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full font-mono text-xs font-bold uppercase active:scale-[0.97] ${
                        customCount < 2
                          ? 'cursor-not-allowed bg-white/10 text-[#7D8494]'
                          : customAdded
                            ? 'bg-[#F4F5F7] text-[#0B0D10]'
                            : 'bg-[#C8FF00] text-[#0B0D10] hover:bg-[#D8FF42]'
                      }`}
                    >
                      {customCount < 2
                        ? 'Selecciona mínimo 2 productos'
                        : customAdded
                          ? '¡Combo agregado!'
                          : `Llevar mi combo (−${Math.round(customRate * 100)}%)`}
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
