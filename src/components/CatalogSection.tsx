import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Clock, Plus, Search, ShieldCheck, X } from 'lucide-react';
import type {
  CartItem,
  CatalogFilter,
  Product,
  ProductCategory,
  ProductVariant,
} from '../types/store';
import { formatDop } from '../utils/format';
import { launchFlyToCart, useAnimatedNumber } from '../utils/motion';
import { ProductVisual, STUDIO_IMAGE_MAP } from './ProductVisual';

interface CatalogSectionProps {
  products: Product[];
  cartItems: CartItem[];
  activeFilter: CatalogFilter;
  onFilterChange: (filter: CatalogFilter) => void;
  onOpenCart: () => void;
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

const WHITE_BG_IMAGES = new Set([
  '/images/real/dymatize-creatine.jpg',
  '/images/real/nordic-omega3.jpg',
]);

const BRAND_PREFIXES: { prefix: string; brand: string }[] = [
  { prefix: 'Optimum Nutrition ', brand: 'Optimum Nutrition' },
  { prefix: 'ON ', brand: 'Optimum Nutrition' },
  { prefix: 'Nordic Naturals ', brand: 'Nordic Naturals' },
  { prefix: 'MuscleTech ', brand: 'MuscleTech' },
  { prefix: 'Dymatize ', brand: 'Dymatize' },
  { prefix: 'Isopure ', brand: 'Isopure' },
  { prefix: 'Cellucor ', brand: 'Cellucor' },
  { prefix: 'Ghost ', brand: 'Ghost' },
  { prefix: 'NOW ', brand: 'NOW Foods' },
];

function splitBrandAndModel(product: Product): { brand: string; model: string } {
  for (const entry of BRAND_PREFIXES) {
    if (product.name.startsWith(entry.prefix)) {
      return {
        brand: entry.brand,
        model: product.name.slice(entry.prefix.length),
      };
    }
  }
  const brandMacro = product.macros.find((m) => m.label.toLowerCase() === 'marca');
  if (brandMacro) {
    return { brand: brandMacro.value, model: product.name };
  }
  const [first, ...rest] = product.name.split(' ');
  return { brand: first ?? product.category, model: rest.join(' ') || product.name };
}

function getShortProductName(name: string): string {
  for (const entry of BRAND_PREFIXES) {
    if (name.startsWith(entry.prefix)) {
      const model = name.slice(entry.prefix.length);
      return model.length > 22 ? `${model.slice(0, 20).trim()}…` : model;
    }
  }
  return name.length > 22 ? `${name.slice(0, 20).trim()}…` : name;
}

interface FlavorSwatch {
  bg: string;
  border?: string;
}

const FLAVOR_SWATCH_MAP: Record<string, FlavorSwatch> = {
  'Double Rich Chocolate': { bg: '#4A2C1D' },
  'Gourmet Chocolate': { bg: '#513122' },
  'Vanilla Ice Cream': { bg: '#E7D8B9', border: '#C9B896' },
  'Gourmet Vanilla': { bg: '#E4D3B2', border: '#C5B390' },
  'Creamy Vanilla': { bg: '#EAE0C8', border: '#C9BFA5' },
  'Cookies & Cream': { bg: '#6C665E' },
  'Fruity Pebbles': { bg: '#D1658B' },
  'Strawberries & Cream': { bg: '#C7586A' },
  'Sin Sabor': { bg: '#ECEBE6', border: '#B9B7AE' },
  'Sonic Ocean Water': { bg: '#2684A0' },
  'Blue Raspberry': { bg: '#2A6BB2' },
  'Icy Blue Razz': { bg: '#3278C4' },
  'Sour Watermelon': { bg: '#C84358' },
  Watermelon: { bg: '#CC4B5E' },
  'Fruit Punch': { bg: '#B4303F' },
  'Green Apple': { bg: '#53893C' },
  'Blueberry Lemonade': { bg: '#4E6BA8' },
  'Limón Suave': { bg: '#C6B441' },
};

function getFlavorSwatch(flavor: string): FlavorSwatch {
  return FLAVOR_SWATCH_MAP[flavor] ?? { bg: '#8A8F99' };
}

function getSizePhysics(variantIndex: number, variantCount: number): {
  bottleScale: number;
  shadowScaleX: number;
} {
  if (variantCount <= 1) {
    return { bottleScale: 1, shadowScaleX: 1 };
  }
  if (variantCount === 2) {
    return variantIndex === 0
      ? { bottleScale: 0.94, shadowScaleX: 0.9 }
      : { bottleScale: 1.05, shadowScaleX: 1.08 };
  }
  if (variantIndex === 0) return { bottleScale: 0.92, shadowScaleX: 0.86 };
  if (variantIndex === 1) return { bottleScale: 1.0, shadowScaleX: 1.0 };
  return { bottleScale: 1.07, shadowScaleX: 1.14 };
}

interface TimingProtocol {
  windowLabel: string;
  cadence: string;
  detail: string;
}

const CATEGORY_PROTOCOL: Record<ProductCategory, TimingProtocol> = {
  Creatina: {
    windowLabel: '07:00 – 21:00 · Toma diaria',
    cadence: 'Todos los días (entreno y descanso)',
    detail: 'Consistencia por saturación muscular; ideal junto al batido post-sesión o comida.',
  },
  Proteína: {
    windowLabel: 'Post-entreno · 0–45 min',
    cadence: '1–2 scoops al día',
    detail: 'Mezclar en agua fría tras la sesión o como aporte proteico limpio entre comidas.',
  },
  'Pre-entreno': {
    windowLabel: 'Pre-sesión · −25 min',
    cadence: 'Solo días de entrenamiento',
    detail: 'Consumir 20–30 min antes de iniciar; evitar dentro de las 5 h previas al sueño.',
  },
  Recuperación: {
    windowLabel: 'Nocturno · 21:00 – 23:00',
    cadence: 'Uso diario sostenido',
    detail: '30–60 min antes de dormir o con la comida principal para recuperación profunda.',
  },
};

function getMacroBarRatio(value: string, idx: number): number {
  const normalized = value.toLowerCase();
  if (normalized.includes('100%') || normalized.includes('5,000') || normalized.includes('6,000')) {
    return 0.96;
  }
  if (normalized.startsWith('0 ') || normalized === '0 g' || normalized.includes('< 1')) {
    return 0.14;
  }
  const fallback = [0.92, 0.74, 0.62, 0.84];
  return fallback[idx % fallback.length] ?? 0.72;
}

interface SelectionState {
  variantId: string;
  flavor: string;
}

interface ProductCardProps {
  product: Product;
  variant: ProductVariant;
  flavor: string;
  isSubscription: boolean;
  isAdded: boolean;
  isFlagshipLayout: boolean;
  onSelectVariant: (variantId: string) => void;
  onSelectFlavor: (flavor: string) => void;
  onOpenDossier: () => void;
  onAdd: (sourceEl: HTMLElement | null) => void;
}

function ProductCard({
  product,
  variant,
  flavor,
  isSubscription,
  isAdded,
  isFlagshipLayout,
  onSelectVariant,
  onSelectFlavor,
  onOpenDossier,
  onAdd,
}: ProductCardProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  const displayPrice = isSubscription ? Math.round(variant.priceDop * 0.85) : variant.priceDop;
  const comboPrice = Math.round(variant.priceDop * 0.85);
  const costPerServing = Math.max(1, Math.round(displayPrice / Math.max(1, variant.servings)));

  const animPrice = useAnimatedNumber(displayPrice, 210);
  const animComboPrice = useAnimatedNumber(comboPrice, 210);

  const variantIndex = Math.max(
    0,
    product.variants.findIndex((v) => v.id === variant.id)
  );
  const variantCount = product.variants.length;
  const hasMultipleVariants = variantCount > 1;
  const hasMultipleFlavors = product.flavors.length > 1;
  const isSingleFormatMultiFlavor = !hasMultipleVariants && hasMultipleFlavors;

  const { bottleScale, shadowScaleX } = getSizePhysics(variantIndex, variantCount);
  const { brand, model } = useMemo(() => splitBrandAndModel(product), [product]);

  const metaLeft = isSingleFormatMultiFlavor
    ? `${variant.servings} SERV · ${variant.grams} G (ÚNICO)`
    : `${variant.servings} SERVICIOS`;

  return (
    <article
      className={`group relative flex h-full bg-[#FFFFFF] ${
        isFlagshipLayout ? 'flex-col lg:col-span-2 lg:flex-row' : 'flex-col'
      }`}
    >
      {/* Flicker-free top 2px black hairline on hover */}
      <span
        aria-hidden="true"
        className="kx-top-rule pointer-events-none absolute top-0 right-0 left-0 z-20 h-[2px] bg-[#0B0D10]"
      />

      {/* Mineral Cyclorama Stage */}
      <div
        ref={stageRef}
        className={`kx-mineral-stage relative overflow-hidden ${
          isFlagshipLayout
            ? 'aspect-[5/4] w-full border-b border-[#E0DFD9] lg:aspect-auto lg:min-h-[420px] lg:w-[47%] lg:shrink-0 lg:border-r lg:border-b-0'
            : 'aspect-[5/4] w-full border-b border-[#E0DFD9]'
        }`}
      >
        {/* Flagship Badge: Volt Moment (a) — 5×5px Volt square inside black badge */}
        {product.isFlagship && (
          <span className="pointer-events-none absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-2 rounded-[2px] bg-[#0B0D10] px-2.5 py-1 text-[10px] font-bold tracking-[0.1em] text-[#FFFFFF] uppercase tabular-nums">
            <span className="h-[5px] w-[5px] shrink-0 bg-[#C8FF00]" aria-hidden="true" />
            <span>01 · FLAGSHIP #1</span>
          </span>
        )}

        {/* Horizon line */}
        <div
          aria-hidden="true"
          className="kx-stage-horizon pointer-events-none absolute inset-x-0 bottom-[16%] h-px"
        />

        {/* Synchronized elliptical contact shadow */}
        <div
          aria-hidden="true"
          style={{ transform: `translateX(-50%) scaleX(${shadowScaleX})` }}
          className={`kx-contact-shadow pointer-events-none absolute bottom-[9.5%] left-1/2 ${
            isFlagshipLayout ? 'h-4 w-36 lg:w-44' : 'h-3.5 w-32'
          }`}
        />

        {/* Clickable Bottle Stage with Bottom-Origin Physics (no z-index isolation so JPG multiply blends cleanly) */}
        <button
          type="button"
          onClick={onOpenDossier}
          aria-label={`Abrir ficha técnica de ${product.name}`}
          className={`relative flex h-full w-full cursor-pointer items-end justify-center px-6 pt-9 pb-[11%] text-left focus:outline-none ${
            WHITE_BG_IMAGES.has(variant.image ?? product.image) ? 'mix-blend-multiply' : ''
          }`}
        >
          <div
            style={{ transform: `scale(${bottleScale})` }}
            className="kx-bottle-physics h-full w-full"
          >
            <ProductVisual
              src={variant.image ?? product.image}
              alt={product.name}
              label={product.name}
              sizeLabel={variant.sizeLabel}
              priority={Boolean(product.isFlagship)}
              className="h-full w-full bg-transparent"
            />
          </div>
        </button>

        {/* Desktop fine-pointer "Ficha →" reveal */}
        <button
          type="button"
          onClick={onOpenDossier}
          aria-label={`Ver ficha técnica de ${product.name}`}
          className="kx-ficha-trigger absolute right-3.5 bottom-3 z-20 inline-flex h-7 items-center gap-1 rounded-[2px] border border-[#E0DFD9] bg-[#FFFFFF]/95 px-2.5 text-[11px] font-semibold text-[#0B0D10] hover:border-[#0B0D10] active:scale-[0.97]"
        >
          <span>Ficha</span>
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>

      {/* Architectural Specification & Control Body */}
      <div
        className={`flex flex-1 flex-col ${
          isFlagshipLayout ? 'p-5 sm:p-6 lg:justify-between lg:p-7' : 'p-5'
        }`}
      >
        <div>
          {/* Top Metadata Row: Servings left + Dynamic Cost/Serving right */}
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tracking-[0.06em] text-[#585D66] uppercase tabular-nums">
            <span className="truncate">{metaLeft}</span>
            <span className="shrink-0 text-[#0B0D10]">RD${costPerServing} / serv</span>
          </div>

          {/* Brand & ExtraBold Model Hierarchy */}
          <p className="mt-2.5 text-[11px] font-semibold tracking-[0.1em] text-[#585D66] uppercase">
            {brand}
          </p>
          <h3
            className={`mt-0.5 font-extrabold tracking-[-0.025em] text-[#0B0D10] ${
              isFlagshipLayout
                ? 'text-xl leading-[1.14] sm:text-[23px]'
                : 'truncate text-[17.5px] leading-[1.2]'
            }`}
            title={product.name}
          >
            {model}
          </h3>
          <p className="mt-1 truncate text-[12px] font-medium text-[#585D66]">
            {product.puritySpec}
          </p>

          {/* Flagship 3 Verified Micro-Cells */}
          {isFlagshipLayout && (
            <div className="mt-4 grid grid-cols-3 gap-px overflow-hidden rounded-[2px] border border-[#E0DFD9] bg-[#E0DFD9]">
              <div className="bg-[#F6F6F3] px-3 py-2.5">
                <p className="text-[10px] font-semibold tracking-[0.08em] text-[#585D66] uppercase">
                  Dosis pura
                </p>
                <p className="mt-0.5 text-[12.5px] font-bold text-[#0B0D10] tabular-nums">
                  5,000 mg
                </p>
              </div>
              <div className="bg-[#F6F6F3] px-3 py-2.5">
                <p className="text-[10px] font-semibold tracking-[0.08em] text-[#585D66] uppercase">
                  Rellenos
                </p>
                <p className="mt-0.5 text-[12.5px] font-bold text-[#0B0D10] tabular-nums">
                  0 g azúcar
                </p>
              </div>
              <div className="bg-[#F6F6F3] px-3 py-2.5">
                <p className="text-[10px] font-semibold tracking-[0.08em] text-[#585D66] uppercase">
                  Autenticidad
                </p>
                <p className="mt-0.5 text-[12.5px] font-bold text-[#0B0D10]">Sellado USA</p>
              </div>
            </div>
          )}

          {/* Adaptive Controls — Zero Dead States */}
          {hasMultipleVariants && (
            <div
              role="group"
              aria-label={`Tamaño de ${product.name}`}
              className="relative mt-4 grid rounded-[3px] border border-[#E0DFD9] bg-[#F6F6F3] p-[3px]"
              style={{ gridTemplateColumns: `repeat(${variantCount}, minmax(0, 1fr))` }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: `calc((100% - 6px) / ${variantCount})`,
                  transform: `translate3d(${variantIndex * 100}%, 0, 0)`,
                }}
                className="pointer-events-none absolute top-[3px] bottom-[3px] left-[3px] rounded-[2px] bg-[#0B0D10] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
              {product.variants.map((option) => {
                const selected = option.id === variant.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelectVariant(option.id)}
                    className={`relative z-10 h-7 rounded-[2px] text-[12px] font-semibold whitespace-nowrap tabular-nums transition-colors duration-150 ${
                      selected ? 'text-[#FFFFFF]' : 'text-[#585D66] hover:text-[#0B0D10]'
                    }`}
                  >
                    {option.sizeLabel}
                  </button>
                );
              })}
            </div>
          )}

          {hasMultipleFlavors && (
            <div
              role="group"
              aria-label={`Sabor de ${product.name}`}
              className={`flex flex-wrap items-center gap-1.5 ${
                hasMultipleVariants ? 'mt-2.5' : 'mt-4'
              }`}
            >
              {product.flavors.map((optionFlavor) => {
                const selected = optionFlavor === flavor;
                const swatch = getFlavorSwatch(optionFlavor);
                return (
                  <button
                    key={optionFlavor}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelectFlavor(optionFlavor)}
                    className={`inline-flex h-7 shrink-0 items-center gap-1.5 rounded-[2px] border px-2 text-[11px] font-semibold whitespace-nowrap transition-colors duration-150 active:scale-[0.97] ${
                      selected
                        ? 'border-[#0B0D10] bg-[#0B0D10] text-[#FFFFFF]'
                        : 'border-[#E0DFD9] bg-[#FFFFFF] text-[#585D66] hover:border-[#0B0D10]/45 hover:text-[#0B0D10]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        backgroundColor: swatch.bg,
                        boxShadow: swatch.border ? `inset 0 0 0 1px ${swatch.border}` : undefined,
                      }}
                      className="h-[7px] w-[7px] shrink-0 rounded-[1px]"
                    />
                    <span>{optionFlavor}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Price Odometer & Primary Black CTA */}
        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between gap-3 border-t border-[#E0DFD9] pt-4">
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <p className="text-[21px] font-extrabold tracking-[-0.03em] text-[#0B0D10] tabular-nums">
                  {formatDop(Math.round(animPrice))}
                </p>
                {isSubscription && (
                  <span className="text-xs font-medium text-[#8A8F99] line-through tabular-nums">
                    {formatDop(variant.priceDop)}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[11.5px] font-semibold text-[#1F5E3B] tabular-nums">
                {isSubscription
                  ? 'Mensual −15% aplicado'
                  : `En combo −15%: ${formatDop(Math.round(animComboPrice))}`}
              </p>
            </div>

            {/* Black CTA: Volt Moment (d) — momentary "✓ Agregado" in Volt on black for 1.4s */}
            <button
              type="button"
              onClick={() => onAdd(stageRef.current)}
              aria-label={`Agregar ${product.name} (${variant.sizeLabel}) al stack`}
              className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-[3px] px-4 text-[12px] font-semibold whitespace-nowrap transition-[background-color,color,transform] duration-150 active:scale-[0.97] ${
                isAdded
                  ? 'bg-[#0B0D10] text-[#C8FF00]'
                  : 'bg-[#0B0D10] text-[#FFFFFF] hover:bg-[#1E222A]'
              }`}
            >
              {isAdded ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Agregado</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Agregar</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

interface TechnicalDossierProps {
  product: Product;
  variant: ProductVariant;
  flavor: string;
  isSubscription: boolean;
  isClosing: boolean;
  isAdded: boolean;
  onClose: () => void;
  onSelectVariant: (variantId: string) => void;
  onSelectFlavor: (flavor: string) => void;
  onToggleSubscription: (sub: boolean) => void;
  onAdd: (sourceEl: HTMLElement | null) => void;
}

function TechnicalDossier({
  product,
  variant,
  flavor,
  isSubscription,
  isClosing,
  isAdded,
  onClose,
  onSelectVariant,
  onSelectFlavor,
  onToggleSubscription,
  onAdd,
}: TechnicalDossierProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const displayPrice = isSubscription ? Math.round(variant.priceDop * 0.85) : variant.priceDop;
  const costPerServing = Math.max(1, Math.round(displayPrice / Math.max(1, variant.servings)));
  const animPrice = useAnimatedNumber(displayPrice, 210);

  const variantIndex = Math.max(
    0,
    product.variants.findIndex((v) => v.id === variant.id)
  );
  const variantCount = product.variants.length;
  const { bottleScale, shadowScaleX } = getSizePhysics(variantIndex, variantCount);
  const { brand, model } = useMemo(() => splitBrandAndModel(product), [product]);
  const protocol = CATEGORY_PROTOCOL[product.category];

  return (
    <div
      className={`kx-dossier-shell fixed inset-0 z-50 flex justify-end ${
        isClosing ? 'kx-dossier-backdrop-exit' : 'kx-dossier-backdrop-enter'
      } bg-[#0B0D10]/45 backdrop-blur-[2px]`}
      role="dialog"
      aria-modal="true"
      aria-label={`Dossier técnico de ${product.name}`}
      onClick={onClose}
    >
      <div
        className={`flex h-full w-full max-w-[500px] flex-col border-l border-[#E0DFD9] bg-[#FFFFFF] ${
          isClosing ? 'kx-dossier-exit' : 'kx-dossier-enter'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Dossier Bar */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#E0DFD9] px-6 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.1em] text-[#585D66] uppercase tabular-nums">
              {brand} · {product.category} · {product.sku}
            </p>
            <h3 className="mt-1 truncate text-[19px] font-extrabold tracking-[-0.025em] text-[#0B0D10]">
              {model}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar dossier técnico"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-[#E0DFD9] text-[#0B0D10] transition-colors hover:border-[#0B0D10] hover:bg-[#F6F6F3] active:scale-[0.96]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Live Interactive Mineral Stage */}
          <div
            ref={stageRef}
            className="kx-mineral-stage relative aspect-[16/10] w-full overflow-hidden border-b border-[#E0DFD9]"
          >
            <span className="pointer-events-none absolute top-3.5 left-5 z-10 text-[11px] font-semibold tracking-[0.08em] text-[#585D66] uppercase tabular-nums">
              {variant.sizeLabel} · {variant.servings} SERV · RD${costPerServing} / serv
            </span>

            <div
              aria-hidden="true"
              className="kx-stage-horizon pointer-events-none absolute inset-x-0 bottom-[16%] h-px"
            />
            <div
              aria-hidden="true"
              style={{ transform: `translateX(-50%) scaleX(${shadowScaleX})` }}
              className="kx-contact-shadow pointer-events-none absolute bottom-[9.5%] left-1/2 h-3.5 w-36"
            />

            <div
              className={`relative flex h-full w-full items-end justify-center px-10 pt-9 pb-[11%] ${
                WHITE_BG_IMAGES.has(variant.image ?? product.image) ? 'mix-blend-multiply' : ''
              }`}
            >
              <div
                style={{ transform: `scale(${bottleScale})` }}
                className="kx-bottle-physics h-full w-full"
              >
                <ProductVisual
                  src={variant.image ?? product.image}
                  alt={product.name}
                  label={product.name}
                  sizeLabel={variant.sizeLabel}
                  priority
                  className="h-full w-full bg-transparent"
                />
              </div>
            </div>
          </div>

          <div className="space-y-6 p-6">
            {/* Live Purchase Mode, Size & Flavor Configurator */}
            <div className="space-y-3.5">
              {/* Purchase mode */}
              <div>
                <p className="text-[11px] font-semibold tracking-[0.08em] text-[#585D66] uppercase">
                  Modalidad
                </p>
                <div
                  role="group"
                  aria-label="Modalidad en dossier"
                  className="mt-1.5 grid grid-cols-2 gap-[3px] rounded-[3px] border border-[#E0DFD9] bg-[#F6F6F3] p-[3px]"
                >
                  <button
                    type="button"
                    aria-pressed={!isSubscription}
                    onClick={() => onToggleSubscription(false)}
                    className={`h-8 rounded-[2px] text-[12px] font-semibold transition-colors duration-150 ${
                      !isSubscription
                        ? 'bg-[#0B0D10] text-[#FFFFFF]'
                        : 'text-[#585D66] hover:text-[#0B0D10]'
                    }`}
                  >
                    Compra única
                  </button>
                  <button
                    type="button"
                    aria-pressed={isSubscription}
                    onClick={() => onToggleSubscription(true)}
                    className={`h-8 rounded-[2px] text-[12px] font-semibold transition-colors duration-150 ${
                      isSubscription
                        ? 'bg-[#0B0D10] text-[#FFFFFF]'
                        : 'text-[#585D66] hover:text-[#0B0D10]'
                    }`}
                  >
                    Mensual{' '}
                    <span className={isSubscription ? 'text-[#FFFFFF]' : 'text-[#1F5E3B]'}>
                      −15%
                    </span>
                  </button>
                </div>
              </div>

              {/* Size Selector (or single format indicator) */}
              {variantCount > 1 ? (
                <div>
                  <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.08em] text-[#585D66] uppercase tabular-nums">
                    <span>Formato</span>
                    <span className="text-[#0B0D10]">
                      {variant.servings} serv · {variant.grams} g
                    </span>
                  </div>
                  <div
                    role="group"
                    aria-label={`Formato de ${product.name} en dossier`}
                    className="relative mt-1.5 grid rounded-[3px] border border-[#E0DFD9] bg-[#F6F6F3] p-[3px]"
                    style={{ gridTemplateColumns: `repeat(${variantCount}, minmax(0, 1fr))` }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        width: `calc((100% - 6px) / ${variantCount})`,
                        transform: `translate3d(${variantIndex * 100}%, 0, 0)`,
                      }}
                      className="pointer-events-none absolute top-[3px] bottom-[3px] left-[3px] rounded-[2px] bg-[#0B0D10] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    />
                    {product.variants.map((option) => {
                      const selected = option.id === variant.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => onSelectVariant(option.id)}
                          className={`relative z-10 h-8 rounded-[2px] text-[12px] font-semibold tabular-nums transition-colors duration-150 ${
                            selected ? 'text-[#FFFFFF]' : 'text-[#585D66] hover:text-[#0B0D10]'
                          }`}
                        >
                          {option.sizeLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-[2px] border border-[#E0DFD9] bg-[#F6F6F3] px-3 py-2 text-[12px] tabular-nums">
                  <span className="font-semibold text-[#585D66]">Formato único</span>
                  <span className="font-bold text-[#0B0D10]">
                    {variant.servings} SERV · {variant.grams} G
                  </span>
                </div>
              )}

              {/* Flavor Selector */}
              {product.flavors.length > 1 && (
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.08em] text-[#585D66] uppercase">
                    Sabor
                  </p>
                  <div
                    role="group"
                    aria-label={`Sabor de ${product.name} en dossier`}
                    className="mt-1.5 flex flex-wrap gap-1.5"
                  >
                    {product.flavors.map((optionFlavor) => {
                      const selected = optionFlavor === flavor;
                      const swatch = getFlavorSwatch(optionFlavor);
                      return (
                        <button
                          key={optionFlavor}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => onSelectFlavor(optionFlavor)}
                          className={`inline-flex h-8 items-center gap-1.5 rounded-[2px] border px-3 text-[11.5px] font-semibold transition-colors duration-150 active:scale-[0.97] ${
                            selected
                              ? 'border-[#0B0D10] bg-[#0B0D10] text-[#FFFFFF]'
                              : 'border-[#E0DFD9] bg-[#FFFFFF] text-[#585D66] hover:border-[#0B0D10]/45 hover:text-[#0B0D10]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            style={{
                              backgroundColor: swatch.bg,
                              boxShadow: swatch.border
                                ? `inset 0 0 0 1px ${swatch.border}`
                                : undefined,
                            }}
                            className="h-[7px] w-[7px] shrink-0 rounded-[1px]"
                          />
                          <span>{optionFlavor}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Product Summary */}
            <p className="text-[13px] leading-relaxed text-[#585D66]">
              {product.shortDescription}
            </p>

            {/* 4 Nutritional Profile Cells with 2px Ink Bars */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.08em] text-[#585D66] uppercase">
                <span>Perfil nutricional</span>
                <span className="tabular-nums">{product.servingSize}</span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-px overflow-hidden rounded-[2px] border border-[#E0DFD9] bg-[#E0DFD9]">
                {product.macros.slice(0, 4).map((macro, idx) => {
                  const ratio = getMacroBarRatio(macro.value, idx);
                  return (
                    <div key={macro.label} className="bg-[#FFFFFF] p-3.5">
                      <p className="text-[10.5px] font-semibold text-[#585D66]">{macro.label}</p>
                      <p className="mt-1 text-[14px] font-bold text-[#0B0D10] tabular-nums">
                        {macro.value}
                      </p>
                      <div className="mt-2.5 h-[2px] w-full overflow-hidden bg-[#ECEBE6]">
                        <div
                          style={{ transform: `scaleX(${ratio})` }}
                          className="h-full w-full origin-left bg-[#0B0D10]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Category Timing Protocol */}
            <div className="rounded-[2px] border border-[#E0DFD9] bg-[#F6F6F3] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.08em] text-[#0B0D10] uppercase">
                  <Clock className="h-3.5 w-3.5 text-[#585D66]" aria-hidden="true" />
                  <span>Protocolo horario</span>
                </span>
                <span className="text-[11px] font-semibold text-[#585D66] tabular-nums">
                  {protocol.windowLabel}
                </span>
              </div>
              <p className="mt-2 text-[12.5px] font-semibold text-[#0B0D10]">
                {protocol.cadence}
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#585D66]">
                {product.usageProtocol}
              </p>
            </div>

            {/* Ingredients & Authenticity */}
            <div className="border-t border-[#E0DFD9] pt-4">
              <p className="text-[11px] font-semibold tracking-[0.08em] text-[#585D66] uppercase">
                Ingredientes activos
              </p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#0B0D10]">
                {product.ingredients.join(' · ')}
              </p>
              <p className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#1F5E3B]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Sello térmico original intacto · Lote verificado RD</span>
              </p>
            </div>
          </div>
        </div>

        {/* Sticky Bottom CTA */}
        <div className="sticky bottom-0 shrink-0 border-t border-[#E0DFD9] bg-[#FFFFFF] px-6 py-4">
          <div className="mb-2.5 flex items-center justify-between text-[11.5px] text-[#585D66] tabular-nums">
            <span className="truncate">
              {variant.sizeLabel}
              {product.flavors.length > 1 ? ` · ${flavor}` : ''} · RD${costPerServing} / serv
            </span>
            <span className="shrink-0 font-semibold text-[#1F5E3B]">
              {isSubscription ? 'Mensual −15%' : 'Apto para combo −15%'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onAdd(stageRef.current)}
            className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-[3px] px-5 text-[13px] font-semibold tabular-nums transition-[background-color,color,transform] duration-150 active:scale-[0.98] ${
              isAdded
                ? 'bg-[#0B0D10] text-[#C8FF00]'
                : 'bg-[#0B0D10] text-[#FFFFFF] hover:bg-[#1E222A]'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Agregado al stack</span>
              </>
            ) : (
              <span>+ Agregar al stack — {formatDop(Math.round(animPrice))}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CatalogSection({
  products,
  cartItems,
  activeFilter,
  onFilterChange,
  onOpenCart,
  onAddToCart,
}: CatalogSectionProps) {
  const [isSubscription, setIsSubscription] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selections, setSelections] = useState<Record<string, SelectionState>>(() => {
    const initial: Record<string, SelectionState> = {};
    for (const product of products) {
      initial[product.id] = {
        variantId: product.variants[0]!.id,
        flavor: product.flavors[0] ?? 'Sin Sabor',
      };
    }
    return initial;
  });

  const [addedKey, setAddedKey] = useState<string | null>(null);
  const [dossierProduct, setDossierProduct] = useState<Product | null>(null);
  const [isDossierClosing, setIsDossierClosing] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const addedTimerRef = useRef<number | null>(null);

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [tabIndicator, setTabIndicator] = useState<{ left: number; width: number }>({
    left: 0,
    width: 64,
  });

  const measureActiveTab = useCallback(() => {
    const el = tabRefs.current[activeFilter];
    if (!el) return;
    setTabIndicator({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeFilter]);

  useLayoutEffect(() => {
    measureActiveTab();
  }, [measureActiveTab]);

  useEffect(() => {
    window.addEventListener('resize', measureActiveTab);
    return () => window.removeEventListener('resize', measureActiveTab);
  }, [measureActiveTab]);

  const openDossier = useCallback((product: Product) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsDossierClosing(false);
    setDossierProduct(product);
  }, []);

  const closeDossier = useCallback(() => {
    if (!dossierProduct || isDossierClosing) return;
    setIsDossierClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      setDossierProduct(null);
      setIsDossierClosing(false);
      closeTimerRef.current = null;
    }, 180);
  }, [dossierProduct, isDossierClosing]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    };
  }, []);

  // Body scroll lock while Technical Dossier is open
  useEffect(() => {
    if (!dossierProduct) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [dossierProduct]);

  // Global keyboard shortcuts: "/" focuses search, "Escape" closes Dossier or clears search
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (dossierProduct) {
          event.preventDefault();
          closeDossier();
          return;
        }
        if (searchQuery) {
          event.preventDefault();
          setSearchQuery('');
        }
        return;
      }

      if (event.key === '/' && !dossierProduct && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        const isEditable =
          tag === 'input' ||
          tag === 'textarea' ||
          tag === 'select' ||
          Boolean(target?.isContentEditable);
        if (!isEditable) {
          event.preventDefault();
          searchInputRef.current?.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dossierProduct, closeDossier, searchQuery]);

  // Real counts per category for tab superscripts
  const categoryCounts = useMemo(() => {
    const counts: Record<CatalogFilter, number> = {
      Todos: products.length,
      Creatina: 0,
      Proteína: 0,
      'Pre-entreno': 0,
      Recuperación: 0,
    };
    for (const product of products) {
      counts[product.category] += 1;
    }
    return counts;
  }, [products]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    const byCategory =
      activeFilter === 'Todos'
        ? products
        : products.filter((product) => product.category === activeFilter);

    if (!normalizedQuery) return byCategory;

    return byCategory.filter((product) => {
      const haystack = [
        product.name,
        product.category,
        product.puritySpec,
        product.subtitle,
        product.sku,
        ...product.flavors,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [products, activeFilter, normalizedQuery]);

  // Distinct cart items for the 3-bay Stack Telemetry Rail
  const { distinctCartItems, totalUnits, filledSlots, progressRatio } = useMemo(() => {
    const unique: CartItem[] = [];
    const seen = new Set<string>();
    for (const item of cartItems) {
      if (!seen.has(item.productId)) {
        seen.add(item.productId);
        unique.push(item);
      }
    }
    const units = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const hasStack = cartItems.some((item) => item.fromStack);
    const filled = Math.min(3, Math.max(unique.length, hasStack ? units : unique.length));
    const ratio = filled === 0 ? 0.035 : filled === 1 ? 1 / 3 : filled === 2 ? 2 / 3 : 1;
    return {
      distinctCartItems: unique,
      totalUnits: units,
      filledSlots: filled,
      progressRatio: ratio,
    };
  }, [cartItems]);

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
      [productId]: {
        variantId,
        flavor: prev[productId]?.flavor ?? 'Sin Sabor',
      },
    }));
  };

  const updateFlavor = (productId: string, flavor: string) => {
    setSelections((prev) => ({
      ...prev,
      [productId]: {
        variantId: prev[productId]?.variantId ?? '',
        flavor,
      },
    }));
  };

  const handleAdd = (
    product: Product,
    variant: ProductVariant,
    flavor: string,
    sourceEl: HTMLElement | null = null,
    subMode = isSubscription
  ) => {
    const rawImg = variant.image ?? product.image;
    launchFlyToCart(sourceEl, STUDIO_IMAGE_MAP[rawImg] ?? rawImg);
    onAddToCart(product, variant, flavor, subMode);
    const key = `${product.id}-${variant.id}-${subMode ? 'sub' : 'once'}`;
    setAddedKey(key);
    if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => {
      setAddedKey((prev) => (prev === key ? null : prev));
    }, 1400);
  };

  const showAsymmetricFlagship = activeFilter === 'Todos' && normalizedQuery === '';
  const flagshipVisible =
    showAsymmetricFlagship && filteredProducts.some((product) => product.isFlagship);

  // Calculate trailing cells to prevent exposed #E0DFD9 gap voids in hairline grid
  const totalLgSlots = filteredProducts.length + (flagshipVisible ? 1 : 0);
  const lgRemainder = filteredProducts.length > 0 ? (3 - (totalLgSlots % 3)) % 3 : 0;
  const mdRemainder = filteredProducts.length > 0 ? (2 - (filteredProducts.length % 2)) % 2 : 0;

  return (
    <section
      id="catalogo"
      className="kx-mineral-root border-b border-[#E0DFD9] bg-[#F6F6F3] py-16 sm:py-22"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* ── 1. Architectural Header + Machined Purchase Switch ────────────── */}
        <div className="flex flex-col gap-5 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2">
              <span className="h-[2px] w-4 shrink-0 bg-[#0B0D10]" aria-hidden="true" />
              <span className="text-[10px] font-semibold tracking-[0.09em] text-[#585D66] uppercase tabular-nums sm:text-[11px] sm:tracking-[0.12em]">
                Catálogo oficial · {products.length} formulaciones selladas
              </span>
            </div>
            <h2 className="kx-display mt-2 text-3xl text-[#0B0D10] sm:text-[42px]">
              Configura tu arsenal.{' '}
              <span className="text-[#8A8F99]">Sin relleno.</span>
            </h2>
          </div>

          {/* Machined Purchase Mode Switch (radius 3px) */}
          <div
            role="group"
            aria-label="Modalidad de compra"
            className="inline-flex w-fit items-center rounded-[3px] border border-[#E0DFD9] bg-[#EFEFEB] p-[3px]"
          >
            <button
              type="button"
              aria-pressed={!isSubscription}
              onClick={() => setIsSubscription(false)}
              className={`h-8 rounded-[2px] px-3.5 text-[12px] font-semibold whitespace-nowrap transition-colors duration-150 ${
                !isSubscription
                  ? 'bg-[#0B0D10] text-[#FFFFFF]'
                  : 'text-[#585D66] hover:text-[#0B0D10]'
              }`}
            >
              Compra única
            </button>
            <button
              type="button"
              aria-pressed={isSubscription}
              onClick={() => setIsSubscription(true)}
              className={`h-8 rounded-[2px] px-3.5 text-[12px] font-semibold whitespace-nowrap transition-colors duration-150 ${
                isSubscription
                  ? 'bg-[#0B0D10] text-[#FFFFFF]'
                  : 'text-[#585D66] hover:text-[#0B0D10]'
              }`}
            >
              Mensual{' '}
              <span className={isSubscription ? 'text-[#FFFFFF]' : 'text-[#1F5E3B]'}>−15%</span>
            </button>
          </div>
        </div>

        {/* ── 2. Unified Command Bar (54px, underlined tabs + "/" search) ───── */}
        <div className="flex flex-col gap-3 border-b border-[#E0DFD9] sm:min-h-[54px] sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          {/* Underlined Category Tabs with 2px Black Indicator & Superscript Counts */}
          <div
            role="tablist"
            aria-label="Filtrar catálogo por categoría"
            className="kx-scroller relative flex items-center gap-4 overflow-x-auto pr-4 sm:gap-7 sm:pr-0"
          >
            {FILTERS.map((filter) => {
              const active = activeFilter === filter;
              return (
                <button
                  key={filter}
                  ref={(el) => {
                    tabRefs.current[filter] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onFilterChange(filter)}
                  className={`relative flex h-[48px] shrink-0 items-center gap-1 text-[13px] font-semibold whitespace-nowrap transition-colors duration-150 sm:h-[53px] ${
                    active ? 'text-[#0B0D10]' : 'text-[#585D66] hover:text-[#0B0D10]'
                  }`}
                >
                  <span>{filter}</span>
                  <sup
                    className={`-top-1 text-[10px] font-semibold tabular-nums ${
                      active ? 'text-[#0B0D10]' : 'text-[#8A8F99]'
                    }`}
                  >
                    {categoryCounts[filter]}
                  </sup>
                </button>
              );
            })}

            {/* GPU Sliding 2px Black Bottom Underline */}
            <span
              aria-hidden="true"
              style={{
                width: `${tabIndicator.width}px`,
                transform: `translate3d(${tabIndicator.left}px, 0, 0)`,
              }}
              className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-[#0B0D10] transition-[transform,width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
          </div>

          {/* Direct Search Input with "/" Shortcut Badge */}
          <div className="relative mb-2.5 w-full sm:mb-2 sm:w-[250px] lg:w-[280px]">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8A8F99]"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.stopPropagation();
                  if (searchQuery) {
                    setSearchQuery('');
                  } else {
                    searchInputRef.current?.blur();
                  }
                }
              }}
              placeholder="Buscar marca, fórmula o sabor..."
              aria-label="Buscar suplementos en el catálogo"
              className="h-9 w-full rounded-[3px] border border-[#E0DFD9] bg-[#FFFFFF] pr-9 pl-8.5 text-[12.5px] font-medium text-[#0B0D10] placeholder:text-[#8A8F99] transition-colors focus:border-[#0B0D10] focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                aria-label="Limpiar búsqueda"
                className="absolute top-1/2 right-2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-[2px] text-[#585D66] hover:bg-[#F6F6F3] hover:text-[#0B0D10]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <kbd
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded-[2px] border border-[#E0DFD9] bg-[#F6F6F3] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#585D66] sm:inline-block"
              >
                /
              </kbd>
            )}
          </div>
        </div>

        {/* ── 3. 3-Bay Live Stack Telemetry Rail (~56px) ────────────────────── */}
        <div
          aria-label="Progreso de tu stack de suplementos"
          className="relative mt-5 mb-6 overflow-hidden rounded-[3px] border border-[#E0DFD9] bg-[#FFFFFF]"
        >
          {/* Desktop / Tablet 3-Bay Rail */}
          <div className="hidden min-h-[56px] grid-cols-[1fr_1fr_1fr_auto] divide-x divide-[#E0DFD9] sm:grid">
            {[0, 1, 2].map((slotIdx) => {
              const slotItem = distinctCartItems[slotIdx];
              const slotNum = `0${slotIdx + 1}`;

              if (slotItem) {
                return (
                  <div
                    key={slotNum}
                    className="flex min-w-0 items-center justify-between gap-2.5 px-3.5 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="kx-mineral-stage h-9 w-9 shrink-0 overflow-hidden rounded-[2px] border border-[#E0DFD9] p-1">
                        <ProductVisual
                          src={slotItem.image}
                          alt={slotItem.name}
                          label={slotItem.name}
                          className="h-full w-full bg-transparent"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-bold text-[#0B0D10]">
                          {getShortProductName(slotItem.name)}
                        </p>
                        <p className="truncate text-[11px] font-medium text-[#585D66] tabular-nums">
                          {slotItem.sizeLabel}
                          {slotItem.quantity > 1 ? ` × ${slotItem.quantity}` : ''}
                        </p>
                      </div>
                    </div>

                    {/* Volt Moment (b) — "EN STACK ✓" micro-badge text in Volt on black */}
                    <span className="shrink-0 rounded-[2px] bg-[#0B0D10] px-1.5 py-0.5 text-[9.5px] font-bold tracking-[0.06em] whitespace-nowrap text-[#C8FF00] uppercase">
                      EN STACK ✓
                    </span>
                  </div>
                );
              }

              return (
                <div key={slotNum} className="flex min-w-0 items-center gap-2.5 px-3.5 py-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border border-dashed border-[#D3D1C9] text-[10px] font-bold text-[#8A8F99] tabular-nums">
                    {slotNum}
                  </span>
                  <p className="truncate text-[11.5px] font-medium text-[#585D66]">
                    {slotIdx === 0 && '+ Añade tu base'}
                    {slotIdx === 1 && (
                      <>
                        + Añade 1 producto más ·{' '}
                        <span className="font-semibold text-[#1F5E3B]">−10%</span>
                      </>
                    )}
                    {slotIdx === 2 && (
                      <>
                        + Completa el Stack Full ·{' '}
                        <span className="font-semibold text-[#1F5E3B]">−15% + ENVÍO</span>
                      </>
                    )}
                  </p>
                </div>
              );
            })}

            {/* Right Action Cell */}
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-1.5 px-4 text-[12px] font-semibold whitespace-nowrap text-[#0B0D10] tabular-nums transition-colors hover:bg-[#F6F6F3] active:bg-[#EFEFEB]"
            >
              <span>Ver bolsa ({totalUnits})</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Mobile Compact 1-Row Rail (<640px) */}
          <div className="flex h-[52px] items-center justify-between gap-3 px-3.5 sm:hidden">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex items-center gap-1" aria-hidden="true">
                {[0, 1, 2].map((seg) => (
                  <span
                    key={seg}
                    className={`h-2 w-4 rounded-[1px] transition-colors duration-200 ${
                      seg < filledSlots ? 'bg-[#0B0D10]' : 'bg-[#E0DFD9]'
                    }`}
                  />
                ))}
              </div>
              <p className="truncate text-[12px] font-semibold text-[#0B0D10] tabular-nums">
                {filledSlots === 0 && (
                  <>
                    Stack 0/3 · <span className="text-[#1F5E3B]">−15% con 3</span>
                  </>
                )}
                {filledSlots === 1 && (
                  <>
                    1/3 · <span className="text-[#1F5E3B]">+1 para −10%</span>
                  </>
                )}
                {filledSlots === 2 && (
                  <>
                    2/3 (−10%) · <span className="text-[#1F5E3B]">+1 para −15%</span>
                  </>
                )}
                {filledSlots >= 3 && (
                  <span className="text-[#1F5E3B]">Stack Full · −15% + Envío</span>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-[2px] border border-[#E0DFD9] px-2.5 text-[11.5px] font-semibold whitespace-nowrap text-[#0B0D10] tabular-nums active:scale-[0.97]"
            >
              <span>Bolsa ({totalUnits})</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>

          {/* Bottom 2px GPU Progress Bar + Volt Moment (c): 24px Laser Tip */}
          <div
            aria-hidden="true"
            className="relative h-[2px] w-full overflow-hidden bg-[#ECEBE6]"
          >
            <div
              style={{ transform: `scaleX(${progressRatio})` }}
              className="h-full w-full origin-left bg-[#0B0D10] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            <div
              style={{ transform: `translate3d(${(progressRatio - 1) * 100}%, 0, 0)` }}
              className="pointer-events-none absolute inset-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              <span className="absolute top-0 right-0 bottom-0 w-[24px] bg-[#C8FF00]" />
            </div>
          </div>
        </div>

        {/* ── 4. Architectural 1px Hairline Grid (No Destructive key) ───────── */}
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[3px] border border-[#E0DFD9] bg-[#FFFFFF] px-6 py-16 text-center">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#8A8F99] uppercase">
              Sin coincidencias
            </p>
            <p className="mt-2 text-lg font-extrabold tracking-[-0.02em] text-[#0B0D10]">
              No encontramos «{searchQuery.trim()}» en {activeFilter}.
            </p>
            <p className="mt-1 text-[13px] text-[#585D66]">
              Prueba con otro término o revisa las 12 formulaciones del catálogo oficial.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onFilterChange('Todos');
              }}
              className="mt-5 inline-flex h-9 items-center rounded-[3px] bg-[#0B0D10] px-4 text-[12px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1E222A] active:scale-[0.97]"
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[3px] border border-[#E0DFD9] bg-[#E0DFD9] md:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const { variant, flavor } = getSelection(product);
              const currentKey = `${product.id}-${variant.id}-${isSubscription ? 'sub' : 'once'}`;
              const isFlagshipLayout = Boolean(showAsymmetricFlagship && product.isFlagship);

              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  variant={variant}
                  flavor={flavor}
                  isSubscription={isSubscription}
                  isAdded={addedKey === currentKey}
                  isFlagshipLayout={isFlagshipLayout}
                  onSelectVariant={(variantId) => updateVariant(product.id, variantId)}
                  onSelectFlavor={(nextFlavor) => updateFlavor(product.id, nextFlavor)}
                  onOpenDossier={() => openDossier(product)}
                  onAdd={(sourceEl) => handleAdd(product, variant, flavor, sourceEl)}
                />
              );
            })}

            {/* Architectural Closing Bay in "Todos" (lg 2-col remainder) */}
            {flagshipVisible && lgRemainder === 2 && (
              <div className="hidden flex-col justify-between bg-[#FBFBF9] p-7 lg:col-span-2 lg:flex">
                <div>
                  <div className="inline-flex items-center gap-2">
                    <span className="h-[2px] w-3.5 bg-[#0B0D10]" aria-hidden="true" />
                    <span className="text-[11px] font-semibold tracking-[0.12em] text-[#585D66] uppercase">
                      Garantía de origen KINETIX
                    </span>
                  </div>
                  <h3 className="mt-3 max-w-md text-2xl font-extrabold tracking-[-0.03em] text-[#0B0D10]">
                    Cada unidad se despacha con sello térmico intacto de distribuidor autorizado.
                  </h3>
                  <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-[#585D66]">
                    Sin reenvasados ni intermediarios grises. Combina 2 o 3 formulaciones y el
                    ahorro de stack se aplica automáticamente en tu bolsa.
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-[#E0DFD9] pt-5">
                  <div className="grid grid-cols-3 gap-6">
                    <div>
                      <p className="text-[10.5px] font-semibold tracking-[0.08em] text-[#8A8F99] uppercase">
                        Gran Santo Domingo
                      </p>
                      <p className="mt-0.5 text-[13px] font-bold text-[#0B0D10] tabular-nums">
                        Entrega 24 h
                      </p>
                    </div>
                    <div>
                      <p className="text-[10.5px] font-semibold tracking-[0.08em] text-[#8A8F99] uppercase">
                        Interior RD
                      </p>
                      <p className="mt-0.5 text-[13px] font-bold text-[#0B0D10] tabular-nums">
                        24 – 48 h
                      </p>
                    </div>
                    <div>
                      <p className="text-[10.5px] font-semibold tracking-[0.08em] text-[#8A8F99] uppercase">
                        Modalidad
                      </p>
                      <p className="mt-0.5 text-[13px] font-bold text-[#0B0D10]">
                        Contra entrega
                      </p>
                    </div>
                  </div>

                  <a
                    href="#stack"
                    className="inline-flex h-9 items-center gap-1.5 rounded-[3px] border border-[#0B0D10] px-4 text-[12px] font-semibold text-[#0B0D10] transition-colors hover:bg-[#0B0D10] hover:text-[#FFFFFF]"
                  >
                    <span>Armar stack guiado</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}

            {/* Quiet Mineral Fillers when Filtered / Searched to Keep Hairline Grid Sealed */}
            {!flagshipVisible && lgRemainder > 0 && (
              <div
                aria-hidden="true"
                className={`hidden bg-[#F6F6F3] lg:block ${
                  lgRemainder === 2 ? 'lg:col-span-2' : 'lg:col-span-1'
                }`}
              />
            )}
            {mdRemainder === 1 && (
              <div aria-hidden="true" className="hidden bg-[#F6F6F3] md:block lg:hidden" />
            )}
          </div>
        )}
      </div>

      {/* ── 5. Slide-Over Technical Dossier (iOS Curve, 100% Live Synced) ──── */}
      {dossierProduct &&
        (() => {
          const { variant, flavor } = getSelection(dossierProduct);
          const currentKey = `${dossierProduct.id}-${variant.id}-${isSubscription ? 'sub' : 'once'}`;
          return (
            <TechnicalDossier
              product={dossierProduct}
              variant={variant}
              flavor={flavor}
              isSubscription={isSubscription}
              isClosing={isDossierClosing}
              isAdded={addedKey === currentKey}
              onClose={closeDossier}
              onSelectVariant={(variantId) => updateVariant(dossierProduct.id, variantId)}
              onSelectFlavor={(nextFlavor) => updateFlavor(dossierProduct.id, nextFlavor)}
              onToggleSubscription={setIsSubscription}
              onAdd={(sourceEl) => handleAdd(dossierProduct, variant, flavor, sourceEl)}
            />
          );
        })()}
    </section>
  );
}
