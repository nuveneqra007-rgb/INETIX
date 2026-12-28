import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import type { Product, ProductVariant } from '../types/store';
import { FREE_SHIPPING_THRESHOLD_DOP, formatDop } from '../utils/format';
import { launchFlyToCart, useAnimatedNumber } from '../utils/motion';
import { ProductVisual, STUDIO_IMAGE_MAP } from './ProductVisual';

interface StackBuilderProps {
  products: Product[];
  onAddStackToCart: (
    items: { product: Product; variant: ProductVariant; flavor: string }[]
  ) => void;
}

type StudioMode = 'presets' | 'custom';

interface PresetCombo {
  id: string;
  stageTag: string;
  kicker: string;
  name: string;
  discountLabel: string;
  discountRate: number;
  featured?: boolean;
  items: { productId: string; preferredSize: string }[];
}

interface ResolvedEntry {
  product: Product;
  variant: ProductVariant;
  flavor: string;
}

interface StepSelection {
  productId: string | null;
  variantId: string;
}

const PRESET_COMBOS: PresetCombo[] = [
  {
    id: 'masa-fuerza',
    stageTag: '01 / MÁS VENDIDO',
    kicker: '3 PRODUCTOS · FUERZA & VOLUMEN',
    name: 'Combo Masa & Fuerza Total',
    discountLabel: '−15%',
    discountRate: 0.15,
    featured: true,
    items: [
      { productId: 'on-gold-standard-whey', preferredSize: '5 lb' },
      { productId: 'on-micronized-creatine', preferredSize: '300g' },
      { productId: 'now-magnesium-glycinate', preferredSize: '60 caps' },
    ],
  },
  {
    id: 'definicion-energia',
    stageTag: '02 / DEFINICIÓN',
    kicker: '2 PRODUCTOS · ENERGÍA & CORTE',
    name: 'Combo Definición & Energía',
    discountLabel: '−10%',
    discountRate: 0.1,
    items: [
      { productId: 'dymatize-iso100', preferredSize: '1.6 lb' },
      { productId: 'ghost-legend-v4', preferredSize: '30 serv' },
    ],
  },
  {
    id: 'recuperacion-nutricionista',
    stageTag: '03 / NOCTURNO',
    kicker: '3 PRODUCTOS · DESCANSO & RECUPERACIÓN',
    name: 'Combo Recuperación & Sueño',
    discountLabel: '−15%',
    discountRate: 0.15,
    items: [
      { productId: 'now-magnesium-glycinate', preferredSize: '60 caps' },
      { productId: 'nordic-ultimate-omega', preferredSize: '60 caps' },
      { productId: 'on-zma-recovery', preferredSize: '90 caps' },
    ],
  },
];

/**
 * Optical scale & vertical seating offsets so real multi-brand studio cutouts
 * share a single physical floor plane with realistic relative tub proportions.
 */
const OPTICAL_STAGE_TUNING: Record<string, { scale: number; offsetY: number }> = {
  'on-gold-standard-whey': { scale: 1.15, offsetY: 2 },
  'dymatize-iso100': { scale: 1.08, offsetY: 2 },
  'isopure-zero-carb': { scale: 1.1, offsetY: 2 },
  'on-micronized-creatine': { scale: 0.88, offsetY: 3 },
  'muscletech-platinum-creatine': { scale: 0.9, offsetY: 3 },
  'dymatize-creatine-creapure': { scale: 0.9, offsetY: 3 },
  'ghost-legend-v4': { scale: 0.96, offsetY: 3 },
  'cellucor-c4-original': { scale: 0.94, offsetY: 3 },
  'on-gold-standard-pre': { scale: 0.96, offsetY: 3 },
  'now-magnesium-glycinate': { scale: 0.9, offsetY: 3 },
  'nordic-ultimate-omega': { scale: 0.94, offsetY: 2 },
  'on-zma-recovery': { scale: 0.98, offsetY: 3 },
};

const COMPACT_OPTION_NAMES: Record<string, string> = {
  'on-micronized-creatine': 'ON Micronized Creatine',
  'muscletech-platinum-creatine': 'MuscleTech 100% Creatine',
  'dymatize-creatine-creapure': 'Dymatize Creapure®',
  'on-gold-standard-whey': 'ON Gold Standard Whey',
  'dymatize-iso100': 'Dymatize ISO100',
  'isopure-zero-carb': 'Isopure Zero Carb',
  'ghost-legend-v4': 'Ghost Legend V4',
  'cellucor-c4-original': 'Cellucor C4 Original',
  'on-gold-standard-pre': 'ON Gold Pre-Workout',
  'now-magnesium-glycinate': 'NOW Magnesio Glicinato',
  'nordic-ultimate-omega': 'Nordic Ultimate Omega',
  'on-zma-recovery': 'ON ZMA Nocturno',
};

function getAnchorPriority(product: Product): number {
  if (product.category === 'Proteína') return 3;
  if (product.category === 'Pre-entreno') return 2;
  if (product.category === 'Creatina') return 1;
  return 0;
}

interface ObsidianBottleStageProps {
  entries: ResolvedEntry[];
  compact?: boolean;
}

/**
 * Shared matte-obsidian studio floor matching Hero.tsx physical lighting:
 * subtle horizon hairline at 68%, perspective matte floor plane,
 * flattened overhead radial floor pool, and tight contact occlusion shadows.
 */
function ObsidianBottleStage({ entries, compact = false }: ObsidianBottleStageProps) {
  const count = entries.length;

  // Place the tallest/largest tub as the center-back anchor with flanking bottles grounded forward
  const orderedSlots = useMemo(() => {
    if (count === 3) {
      let anchorIdx = 0;
      let bestPriority = getAnchorPriority(entries[0]!.product);
      for (let i = 1; i < entries.length; i += 1) {
        const p = getAnchorPriority(entries[i]!.product);
        if (p > bestPriority) {
          bestPriority = p;
          anchorIdx = i;
        }
      }
      const anchor = entries[anchorIdx]!;
      const others = entries.filter((_, idx) => idx !== anchorIdx);
      return [
        { entry: others[0]!, role: 'left' as const },
        { entry: anchor, role: 'center' as const },
        { entry: others[1]!, role: 'right' as const },
      ];
    }
    if (count === 2) {
      const sorted = [...entries].sort(
        (a, b) => getAnchorPriority(b.product) - getAnchorPriority(a.product)
      );
      return [
        { entry: sorted[0]!, role: 'duo-left' as const },
        { entry: sorted[1]!, role: 'duo-right' as const },
      ];
    }
    if (count === 1) {
      return [{ entry: entries[0]!, role: 'solo' as const }];
    }
    return [];
  }, [entries, count]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#090B0F] select-none">
      {/* Studio Floor Horizon Hairline at 68% height */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[68%] h-px bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.07)_22%,rgba(255,255,255,0.14)_50%,rgba(255,255,255,0.07)_78%,transparent_100%)]"
      />

      {/* Perspective Matte Floor Surface extending downward from the horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[68%] bottom-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.036)_0%,rgba(255,255,255,0.01)_52%,transparent_100%)]"
      />

      {/* Overhead Elliptical Key-Light Pool resting ON the matte floor */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 -translate-x-1/2 bg-[radial-gradient(ellipse_56%_46%_at_50%_50%,rgba(235,240,248,0.22)_0%,rgba(210,218,230,0.1)_40%,rgba(165,175,190,0.035)_64%,transparent_80%)] ${
          compact
            ? 'bottom-[6px] h-[68px] w-[300px] max-w-[96%]'
            : 'bottom-[8px] h-[90px] w-[380px] max-w-[108%]'
        }`}
      />

      {/* Unified Cast Floor Shadow directly beneath the seated bases */}
      {count > 0 && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.94)_0%,rgba(0,0,0,0.58)_50%,transparent_76%)] blur-[6px] ${
            compact ? 'bottom-[18px] h-[16px] w-[205px]' : 'bottom-[24px] h-[20px] w-[256px]'
          }`}
        />
      )}

      {/* Grounded Product Cutouts with Depth Overlap & Tight Contact Occlusion */}
      <div
        className={`relative z-10 flex h-full w-full items-end justify-center ${
          compact ? 'px-4 pt-9 pb-[24px]' : 'px-5 pt-11 pb-[32px]'
        }`}
      >
        {orderedSlots.length === 0 ? (
          <p className="mb-8 text-xs font-medium text-[#9AA2B1]">
            Selecciona productos para previsualizar tu protocolo
          </p>
        ) : (
          <div className="relative flex items-end justify-center">
            {orderedSlots.map(({ entry, role }) => {
              const tuning = OPTICAL_STAGE_TUNING[entry.product.id] ?? { scale: 1, offsetY: 2 };
              const sizeClass = compact
                ? role === 'center'
                  ? 'z-10 h-[120px] w-[96px] -translate-y-[4px]'
                  : role === 'left'
                    ? 'z-20 -mr-5 h-[106px] w-[84px] translate-y-[2px]'
                    : role === 'right'
                      ? 'z-20 -ml-5 h-[104px] w-[82px] translate-y-[2px]'
                      : role === 'duo-left'
                        ? 'z-10 -mr-4 h-[118px] w-[94px] -translate-y-[2px]'
                        : role === 'duo-right'
                          ? 'z-20 -ml-3 h-[110px] w-[88px] translate-y-[2px]'
                          : 'z-20 h-[122px] w-[100px]'
                : role === 'center'
                  ? 'z-10 h-[158px] w-[126px] -translate-y-[5px]'
                  : role === 'left'
                    ? 'z-20 -mr-6 h-[138px] w-[108px] translate-y-[3px]'
                    : role === 'right'
                      ? 'z-20 -ml-6 h-[136px] w-[106px] translate-y-[3px]'
                      : role === 'duo-left'
                        ? 'z-10 -mr-5 h-[158px] w-[126px] -translate-y-[3px]'
                        : role === 'duo-right'
                          ? 'z-20 -ml-4 h-[146px] w-[116px] translate-y-[3px]'
                          : 'z-20 h-[160px] w-[132px]';

              return (
                <div
                  key={`${role}-${entry.product.id}`}
                  className={`relative shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:transition-none ${sizeClass} ${
                    compact ? '' : 'group-hover:scale-[1.02]'
                  }`}
                >
                  {/* Tight Per-Bottle Contact Occlusion Seam */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-[2px] left-1/2 z-0 h-[9px] w-[76%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,1)_0%,rgba(0,0,0,0.75)_52%,transparent_80%)] blur-[2px]"
                  />

                  <div
                    style={{
                      transform: `translateY(${tuning.offsetY}px) scale(${tuning.scale})`,
                    }}
                    className="relative z-10 h-full w-full origin-bottom"
                  >
                    <ProductVisual
                      src={entry.variant.image ?? entry.product.image}
                      alt={entry.product.name}
                      label={entry.product.name}
                      sizeLabel={entry.variant.sizeLabel}
                      className="h-full w-full bg-transparent"
                      imageClassName="object-bottom drop-shadow-[0_8px_14px_rgba(0,0,0,0.65)]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function StackBuilder({ products, onAddStackToCart }: StackBuilderProps) {
  const [mode, setMode] = useState<StudioMode>('presets');
  const [addedPresetId, setAddedPresetId] = useState<string | null>(null);
  const [customAdded, setCustomAdded] = useState(false);

  const presetTimerRef = useRef<number | null>(null);
  const customTimerRef = useRef<number | null>(null);
  const customStageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (presetTimerRef.current) window.clearTimeout(presetTimerRef.current);
      if (customTimerRef.current) window.clearTimeout(customTimerRef.current);
    };
  }, []);

  const creatineOptions = useMemo(
    () => products.filter((p) => p.category === 'Creatina'),
    [products]
  );
  const proteinOrPreOptions = useMemo(
    () => products.filter((p) => p.category === 'Proteína' || p.category === 'Pre-entreno'),
    [products]
  );
  const recoveryOptions = useMemo(
    () => products.filter((p) => p.category === 'Recuperación'),
    [products]
  );

  const defaultCreatine = creatineOptions[0]!;
  const defaultPerformance = proteinOrPreOptions[0]!;
  const defaultRecovery = recoveryOptions[0]!;

  const [step1, setStep1] = useState<StepSelection>({
    productId: defaultCreatine.id,
    variantId: defaultCreatine.variants[0]!.id,
  });
  const [step2, setStep2] = useState<StepSelection>({
    productId: defaultPerformance.id,
    variantId: defaultPerformance.variants[0]!.id,
  });
  const [step3, setStep3] = useState<StepSelection>({
    productId: defaultRecovery.id,
    variantId: defaultRecovery.variants[0]!.id,
  });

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
        .filter((entry): entry is ResolvedEntry => entry !== null);

      const subtotalDop = entries.reduce((sum, item) => sum + item.variant.priceDop, 0);
      const savingsDop = Math.round(subtotalDop * preset.discountRate);
      const finalDop = subtotalDop - savingsDop;
      return {
        ...preset,
        entries,
        subtotalDop,
        savingsDop,
        finalDop,
        freeShipping: finalDop >= FREE_SHIPPING_THRESHOLD_DOP,
      };
    });
  }, [products]);

  const customEntries = useMemo(() => {
    const rawSteps = [step1, step2, step3];
    const codes = ['01', '02', '03'];
    const resolved: (ResolvedEntry & { stepCode: string })[] = [];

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
  const customDiscountPct = Math.round(customRate * 100);
  const customSubtotal = customEntries.reduce((sum, item) => sum + item.variant.priceDop, 0);
  const customDiscount = Math.round(customSubtotal * customRate);
  const customTotal = customSubtotal - customDiscount;
  const customFreeShipping = customTotal >= FREE_SHIPPING_THRESHOLD_DOP;
  const animCustomTotal = useAnimatedNumber(customTotal, 220);

  const handleAddPreset = (
    presetId: string,
    entries: ResolvedEntry[],
    sourceEl: HTMLElement | null
  ) => {
    const firstImg = entries[0]?.variant.image ?? entries[0]?.product.image;
    if (firstImg) launchFlyToCart(sourceEl, STUDIO_IMAGE_MAP[firstImg] ?? firstImg);
    onAddStackToCart(entries);
    setAddedPresetId(presetId);
    if (presetTimerRef.current) window.clearTimeout(presetTimerRef.current);
    presetTimerRef.current = window.setTimeout(() => {
      setAddedPresetId((prev) => (prev === presetId ? null : prev));
    }, 1600);
  };

  const handleAddCustom = (sourceEl: HTMLElement | null) => {
    if (customEntries.length < 2) return;
    const firstImg = customEntries[0]?.variant.image ?? customEntries[0]?.product.image;
    if (firstImg) {
      launchFlyToCart(customStageRef.current ?? sourceEl, STUDIO_IMAGE_MAP[firstImg] ?? firstImg);
    }
    onAddStackToCart(
      customEntries.map(({ product, variant, flavor }) => ({ product, variant, flavor }))
    );
    setCustomAdded(true);
    if (customTimerRef.current) window.clearTimeout(customTimerRef.current);
    customTimerRef.current = window.setTimeout(() => {
      setCustomAdded(false);
    }, 1600);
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

  const customPhases = [
    {
      code: '01',
      title: 'Base · Creatina',
      subtitle: 'Requerido',
      optional: false,
      options: creatineOptions,
      selection: step1,
      setSelection: setStep1,
    },
    {
      code: '02',
      title: 'Rendimiento · Proteína o Pre-entreno',
      subtitle: 'Opcional',
      optional: true,
      options: proteinOrPreOptions,
      selection: step2,
      setSelection: setStep2,
    },
    {
      code: '03',
      title: 'Descanso · Recuperación',
      subtitle: 'Opcional',
      optional: true,
      options: recoveryOptions,
      selection: step3,
      setSelection: setStep3,
    },
  ];

  return (
    <section
      id="stack"
      className="border-t border-[#1E232E] bg-[#080A0D] py-16 text-[#F4F5F7] sm:py-22"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* ── 1. Sober Architectural Header + Machined 2-Mode Switch ───────── */}
        <div className="flex flex-col gap-5 border-b border-[#1E232E] pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2.5">
              <span className="h-[2px] w-4 shrink-0 bg-[#F4F5F7]" aria-hidden="true" />
              <span className="text-[11px] font-semibold tracking-[0.12em] text-[#9AA2B1] uppercase">
                PROTOCOLOS &amp; AHORRO
              </span>
            </div>
            <h2 className="kx-display mt-2.5 text-3xl text-[#F4F5F7] sm:text-[42px]">
              Combos curados.{' '}
              <span className="text-[#636B7B]">Ahorro real.</span>
            </h2>
          </div>

          {/* Machined 2-Mode Switch */}
          <div
            role="tablist"
            aria-label="Modo de combos"
            className="inline-flex w-fit items-center rounded-[3px] border border-[#1E232E] bg-[#0E1117] p-[3px]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'presets'}
              aria-controls="stack-panel-presets"
              id="stack-tab-presets"
              onClick={() => setMode('presets')}
              className={`h-8 shrink-0 rounded-[2px] px-3.5 text-[12px] font-semibold whitespace-nowrap tabular-nums transition-colors duration-150 ${
                mode === 'presets'
                  ? 'bg-[#F4F5F7] text-[#080A0D]'
                  : 'text-[#9AA2B1] hover:text-[#F4F5F7]'
              }`}
            >
              Combos listos (3)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'custom'}
              aria-controls="stack-panel-custom"
              id="stack-tab-custom"
              onClick={() => setMode('custom')}
              className={`h-8 shrink-0 rounded-[2px] px-3.5 text-[12px] font-semibold whitespace-nowrap transition-colors duration-150 ${
                mode === 'custom'
                  ? 'bg-[#F4F5F7] text-[#080A0D]'
                  : 'text-[#9AA2B1] hover:text-[#F4F5F7]'
              }`}
            >
              Armar a medida
            </button>
          </div>
        </div>

        {/* ── 2. Sober Benefit Rule Strip ──────────────────────────────────── */}
        <div className="flex flex-col gap-2 border-b border-[#1E232E] py-3.5 text-xs text-[#9AA2B1] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5 tabular-nums">
            <span className="h-[5px] w-[5px] shrink-0 bg-[#C8FF00]" aria-hidden="true" />
            <span>2 productos = −10% · 3 productos = −15% automático en bolsa</span>
          </div>
          <p className="text-[#636B7B] tabular-nums sm:text-[#9AA2B1]">
            Envío gratis RD desde RD$3,500 · Sellados de fábrica
          </p>
        </div>

        {/* ── 3. MODE 1 — Curated 3-Column Hairline Grid ───────────────────── */}
        {mode === 'presets' ? (
          <div
            id="stack-panel-presets"
            role="tabpanel"
            aria-labelledby="stack-tab-presets"
            className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-[3px] border border-[#1E232E] bg-[#1E232E] lg:grid-cols-3"
          >
            {resolvedPresets.map((preset) => {
              const isAdded = addedPresetId === preset.id;
              const isFeatured = Boolean(preset.featured);
              const badgeText = preset.freeShipping
                ? `${preset.discountLabel} · ENVÍO GRATIS`
                : preset.discountLabel;

              return (
                <article
                  key={preset.id}
                  className="group flex flex-col bg-[#0E1117]"
                >
                  {/* Upper Matte Studio Stage */}
                  <div className="relative h-[248px] overflow-hidden border-b border-[#1E232E]">
                    <ObsidianBottleStage entries={preset.entries} />

                    {/* Top-Left Protocol Index */}
                    <span className="pointer-events-none absolute top-3.5 left-4 z-20 text-[10.5px] font-semibold tracking-[0.09em] text-[#636B7B] uppercase tabular-nums">
                      {preset.stageTag}
                    </span>

                    {/* Top-Right Micro-Chip (Volt border strictly on Combo #1 only) */}
                    <span
                      className={`pointer-events-none absolute top-3 right-3.5 z-20 rounded-[2px] border px-2 py-1 text-[10px] font-semibold tracking-[0.06em] uppercase tabular-nums ${
                        isFeatured
                          ? 'border-[#C8FF00]/35 bg-[#C8FF00]/[0.07] text-[#C8FF00]'
                          : 'border-[#2C3342] bg-[#080A0D]/85 text-[#9AA2B1]'
                      }`}
                    >
                      {badgeText}
                    </span>
                  </div>

                  {/* Combo Body */}
                  <div className="flex flex-1 flex-col bg-[#0E1117] p-6">
                    <p className="text-[11px] font-semibold tracking-[0.08em] text-[#636B7B] uppercase tabular-nums">
                      {preset.kicker}
                    </p>
                    <h3 className="mt-1.5 text-[21px] leading-[1.2] font-extrabold tracking-[-0.025em] text-[#F4F5F7]">
                      {preset.name}
                    </h3>

                    {/* Real Products List */}
                    <ul className="mt-5 divide-y divide-white/[0.06] border-t border-[#1E232E]">
                      {preset.entries.map((entry) => (
                        <li
                          key={entry.product.id}
                          className="flex items-center justify-between gap-3 py-2.5 text-[13px]"
                        >
                          <span className="min-w-0 truncate font-medium text-[#D6DAE2]">
                            {entry.product.name}
                          </span>
                          <span className="shrink-0 text-[12px] font-medium text-[#9AA2B1] tabular-nums">
                            {entry.variant.sizeLabel}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* Price & Primary Action Footer */}
                    <div className="mt-auto flex items-end justify-between gap-4 border-t border-[#1E232E] pt-5">
                      <div className="min-w-0">
                        <p className="text-[12px] font-medium text-[#636B7B] line-through tabular-nums">
                          {formatDop(preset.subtotalDop)}
                        </p>
                        <p className="mt-0.5 text-[26px] leading-none font-extrabold tracking-[-0.03em] text-[#F4F5F7] tabular-nums">
                          {formatDop(preset.finalDop)}
                        </p>
                        <p className="mt-1.5 text-[11.5px] font-medium text-[#9AA2B1] tabular-nums">
                          Ahorras {formatDop(preset.savingsDop)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleAddPreset(preset.id, preset.entries, e.currentTarget)}
                        aria-label={`Llevar ${preset.name} por ${formatDop(preset.finalDop)}`}
                        className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-[3px] px-[18px] text-[12.5px] font-bold whitespace-nowrap transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.97] motion-reduce:transform-none ${
                          isAdded
                            ? 'border border-[#C8FF00]/40 bg-[#141923] text-[#C8FF00]'
                            : isFeatured
                              ? 'bg-[#C8FF00] text-[#080A0D] hover:bg-[#D4FF33]'
                              : 'bg-[#F4F5F7] text-[#080A0D] hover:bg-[#C8FF00]'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>En bolsa</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Llevar combo</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* ── 4. MODE 2 — Integrated 2-Column Custom Studio Panel ────────── */
          <div
            id="stack-panel-custom"
            role="tabpanel"
            aria-labelledby="stack-tab-custom"
            className="mt-8 grid grid-cols-1 overflow-hidden rounded-[3px] border border-[#1E232E] bg-[#0E1117] lg:grid-cols-12"
          >
            {/* Left Selector Column (3 Clean Phases) */}
            <div className="space-y-6 border-b border-[#1E232E] p-6 lg:col-span-7 lg:border-r lg:border-b-0">
              {customPhases.map((phase) => {
                const isOmitted = phase.optional && !phase.selection.productId;
                return (
                  <div key={phase.code}>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2">
                        <span className="text-[11px] font-bold tracking-[0.08em] text-[#636B7B] tabular-nums">
                          {phase.code}
                        </span>
                        <h3 className="text-[13px] font-bold tracking-[-0.01em] text-[#F4F5F7]">
                          {phase.title}
                        </h3>
                        <span className="text-[11px] text-[#636B7B]">
                          {isOmitted ? '· Omitido' : `· ${phase.subtitle}`}
                        </span>
                      </div>

                      {phase.optional && phase.selection.productId && (
                        <button
                          type="button"
                          onClick={() => handleSelectCustom(phase.setSelection, null)}
                          className="rounded-[2px] border border-[#2C3342] bg-[#090B0F] px-2.5 py-1 text-[11px] font-semibold text-[#9AA2B1] transition-colors duration-150 hover:border-[#F4F5F7]/40 hover:text-[#F4F5F7] active:scale-[0.97] motion-reduce:transform-none"
                        >
                          Omitir
                        </button>
                      )}
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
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
                            aria-pressed={selected}
                            aria-label={`${product.name}, ${variant.sizeLabel}, ${formatDop(variant.priceDop)}`}
                            title={product.name}
                            onClick={() => handleSelectCustom(phase.setSelection, product)}
                            className={`flex items-center gap-2 rounded-[3px] border px-2.5 py-2.5 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] motion-reduce:transform-none ${
                              selected
                                ? 'border-[#F4F5F7] bg-[#141923]'
                                : 'border-[#1E232E] bg-[#090B0F] hover:border-[#2C3342]'
                            }`}
                          >
                            <ProductVisual
                              src={variant.image ?? product.image}
                              alt={product.name}
                              label={product.name}
                              sizeLabel={variant.sizeLabel}
                              className="h-9 w-9 shrink-0 bg-transparent"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[12px] font-semibold text-[#F4F5F7]">
                                {COMPACT_OPTION_NAMES[product.id] ?? product.name}
                              </p>
                              <p className="mt-0.5 text-[11px] font-medium text-[#9AA2B1] tabular-nums">
                                {variant.sizeLabel} · {formatDop(variant.priceDop)}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Live Preview & Checkout Column */}
            <div className="flex flex-col justify-between bg-[#0B0E14] p-6 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-semibold tracking-[0.1em] text-[#636B7B] uppercase">
                    TU PROTOCOLO
                  </span>
                  <span className="text-[11.5px] font-semibold text-[#9AA2B1] tabular-nums">
                    {customCount} de 3 productos
                  </span>
                </div>

                {/* Live Studio Stage (h-[190px]) */}
                <div
                  ref={customStageRef}
                  className="relative mt-3.5 h-[190px] overflow-hidden rounded-[3px] border border-[#1E232E]"
                >
                  <ObsidianBottleStage entries={customEntries} compact />
                  <span className="pointer-events-none absolute top-2.5 left-3 z-20 text-[10px] font-semibold tracking-[0.09em] text-[#636B7B] uppercase">
                    VISTA EN VIVO
                  </span>
                  {customDiscountPct > 0 && (
                    <span className="pointer-events-none absolute top-2 right-2.5 z-20 rounded-[2px] border border-[#2C3342] bg-[#080A0D]/85 px-2 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-[#9AA2B1] uppercase tabular-nums">
                      −{customDiscountPct}% ACTIVO
                    </span>
                  )}
                </div>

                {/* Selected Items Breakdown */}
                <ul className="mt-5 divide-y divide-white/[0.06] border-t border-[#1E232E]">
                  {customEntries.map((entry) => (
                    <li
                      key={`${entry.stepCode}-${entry.product.id}`}
                      className="flex items-center justify-between gap-3 py-2.5 text-[13px]"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="shrink-0 text-[11px] font-semibold text-[#636B7B] tabular-nums">
                          {entry.stepCode}
                        </span>
                        <span className="truncate font-medium text-[#F4F5F7]">
                          {entry.product.name}
                        </span>
                      </div>
                      <span className="shrink-0 text-[12px] font-medium text-[#9AA2B1] tabular-nums">
                        {formatDop(entry.variant.priceDop)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Live Odometer Totals & Confirm Button */}
              <div className="mt-6 border-t border-[#1E232E] pt-5">
                {customDiscount > 0 && (
                  <div className="space-y-1.5 pb-3 text-[12.5px] tabular-nums">
                    <div className="flex items-center justify-between text-[#9AA2B1]">
                      <span>Subtotal</span>
                      <span>{formatDop(customSubtotal)}</span>
                    </div>
                    <div className="flex items-center justify-between font-semibold text-[#C8FF00]">
                      <span>Descuento −{customDiscountPct}%</span>
                      <span>−{formatDop(customDiscount)}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-semibold text-[#F4F5F7]">Total del combo</p>
                    <p className="mt-0.5 text-[11.5px] text-[#9AA2B1] tabular-nums">
                      {customFreeShipping
                        ? 'Envío gratis RD incluido'
                        : `Faltan ${formatDop(Math.max(0, FREE_SHIPPING_THRESHOLD_DOP - customTotal))} para envío gratis`}
                    </p>
                  </div>
                  <p className="text-[26px] leading-none font-extrabold tracking-[-0.03em] text-[#F4F5F7] tabular-nums">
                    {formatDop(Math.round(animCustomTotal))}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={customCount < 2}
                  onClick={(e) => handleAddCustom(e.currentTarget)}
                  className={`mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-[3px] px-5 text-[13px] font-bold whitespace-nowrap tabular-nums transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.97] motion-reduce:transform-none ${
                    customCount < 2
                      ? 'cursor-not-allowed border border-[#1E232E] bg-[#141923] text-[#636B7B]'
                      : customAdded
                        ? 'border border-[#C8FF00]/40 bg-[#141923] text-[#C8FF00]'
                        : 'bg-[#C8FF00] text-[#080A0D] hover:bg-[#D4FF33]'
                  }`}
                >
                  {customCount < 2 ? (
                    <span>Selecciona mínimo 2 productos</span>
                  ) : customAdded ? (
                    <>
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Combo en bolsa</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Llevar mi combo (−{customDiscountPct}%)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
