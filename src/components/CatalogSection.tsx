import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, Flame, Plus, RefreshCw, SlidersHorizontal, Sparkles, X, Zap } from 'lucide-react';
import type { CartItem, CatalogFilter, Product, ProductVariant } from '../types/store';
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

const SPARK_VECTORS = [
  { sx: '-26px', sy: '-20px', color: '#C8FF00' },
  { sx: '28px', sy: '-18px', color: '#C8FF00' },
  { sx: '-16px', sy: '22px', color: '#FF441F' },
  { sx: '22px', sy: '20px', color: '#C8FF00' },
  { sx: '0px', sy: '-28px', color: '#FF441F' },
  { sx: '34px', sy: '2px', color: '#F4F5F7' },
] as const;

interface SelectionState {
  variantId: string;
  flavor: string;
}

interface ProductCardProps {
  product: Product;
  index: number;
  variant: ProductVariant;
  flavor: string;
  isSubscription: boolean;
  isAdded: boolean;
  inCartAlready: boolean;
  onSelectVariant: (variantId: string) => void;
  onSelectFlavor: (flavor: string) => void;
  onQuickView: () => void;
  onAdd: (sourceEl: HTMLElement | null) => void;
}

function ProductCard({
  product,
  index,
  variant,
  flavor,
  isSubscription,
  isAdded,
  inCartAlready,
  onSelectVariant,
  onSelectFlavor,
  onQuickView,
  onAdd,
}: ProductCardProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const displayPrice = isSubscription ? Math.round(variant.priceDop * 0.85) : variant.priceDop;
  const comboPrice = Math.round(variant.priceDop * 0.85);
  const animPrice = useAnimatedNumber(displayPrice, 210);
  const animComboPrice = useAnimatedNumber(comboPrice, 210);

  const variantIndex = Math.max(
    0,
    product.variants.findIndex((v) => v.id === variant.id)
  );
  const variantCount = product.variants.length;

  // Subtle physical size cue when switching formats (e.g. 300g -> 600g -> 1.2kg)
  const formatScale =
    variantCount <= 1
      ? 1
      : variantCount === 2
        ? variantIndex === 0
          ? 0.96
          : 1.05
        : variantIndex === 0
          ? 0.94
          : variantIndex === 1
            ? 1.0
            : 1.06;

  return (
    <article
      style={{ ['--kx-stagger' as string]: `${Math.min(index, 11) * 36}ms` }}
      className="kx-card-enter kx-lift group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#DFE2E8] bg-[#FFFFFF]"
    >
      {/* Top Kinetic Accent Hairline on Hover / In-Combo */}
      <div
        aria-hidden="true"
        className={`h-1 w-full transition-colors duration-200 ${
          inCartAlready ? 'bg-[#C8FF00]' : 'bg-transparent group-hover:bg-[#0B0D10]'
        }`}
      />

      {/* Concrete Studio Cutout Stage */}
      <div
        ref={stageRef}
        className="relative aspect-[5/4] w-full overflow-hidden border-b border-[#ECEDF1] bg-[#F4F5F7]"
      >
        <button
          type="button"
          onClick={onQuickView}
          aria-label={`Ver detalles de ${product.name}`}
          className="block h-full w-full cursor-pointer text-left focus:outline-none"
        >
          <div
            style={{ transform: `scale(${formatScale})` }}
            className="h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          >
            <ProductVisual
              src={variant.image ?? product.image}
              alt={product.name}
              label={product.name}
              sizeLabel={variant.sizeLabel}
              className="h-full w-full bg-transparent p-5"
              imageClassName="group-hover:scale-[1.08] group-hover:-translate-y-1"
            />
          </div>
        </button>

        {product.isFlagship && (
          <span className="pointer-events-none absolute top-3 left-3.5 rounded bg-[#FF441F] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.08em] text-white uppercase">
            TOP VENTAS
          </span>
        )}

        {inCartAlready && (
          <span className="kx-scale-in pointer-events-none absolute top-3 right-3.5 inline-flex items-center gap-1 rounded bg-[#0B0D10] px-2.5 py-1 font-mono text-[10px] font-bold text-[#C8FF00] uppercase">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            EN TU COMBO
          </span>
        )}

        <button
          type="button"
          onClick={onQuickView}
          aria-label={`Ficha técnica de ${product.name}`}
          className="absolute right-3.5 bottom-3 inline-flex h-8 items-center gap-1.5 rounded-full border border-[#DFE2E8] bg-[#FFFFFF]/95 px-3 font-mono text-[10.5px] font-bold text-[#0B0D10] uppercase backdrop-blur-xs transition-[opacity,transform,border-color] duration-200 hover:border-[#0B0D10] active:scale-[0.96] [@media(hover:hover)]:translate-y-1 [@media(hover:hover)]:opacity-0 group-hover:[@media(hover:hover)]:translate-y-0 group-hover:[@media(hover:hover)]:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
        >
          <SlidersHorizontal className="h-3 w-3 text-[#FF441F]" aria-hidden="true" />
          <span>Ficha</span>
        </button>
      </div>

      {/* Athletic Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] font-bold tracking-[0.08em] uppercase">
          <span className="text-[#FF441F]">{product.category}</span>
          <span className="tabular-nums text-[#636A78]">{variant.servings} SERVICIOS</span>
        </div>

        <h3
          className="mt-1 truncate text-[17px] font-bold tracking-[-0.02em] text-[#0B0D10]"
          title={product.name}
        >
          {product.name}
        </h3>

        <p className="mt-0.5 truncate font-mono text-[11.5px] font-medium text-[#555B66]">
          {product.puritySpec}
        </p>

        {/* Tactile Sliding Segmented Size Track */}
        <div
          role="group"
          aria-label={`Tamaño de ${product.name}`}
          className="relative mt-4 grid rounded-lg bg-[#F1F2F4] p-1"
          style={{ gridTemplateColumns: `repeat(${variantCount}, minmax(0, 1fr))` }}
        >
          <span
            aria-hidden="true"
            style={{
              width: `calc((100% - 8px) / ${variantCount})`,
              transform: `translateX(${variantIndex * 100}%)`,
            }}
            className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-md bg-[#0B0D10] shadow-2xs transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
          {product.variants.map((option) => {
            const selected = option.id === variant.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelectVariant(option.id)}
                className={`relative z-10 h-7 rounded-md font-mono text-xs font-bold tabular-nums transition-colors duration-150 ${
                  selected ? 'text-[#F4F5F7]' : 'text-[#555B66] hover:text-[#0B0D10]'
                }`}
              >
                {option.sizeLabel}
              </button>
            );
          })}
        </div>

        {/* Flavor Selector */}
        {product.flavors.length > 1 ? (
          <div className="kx-scroller mt-2.5 flex items-center gap-1.5 overflow-x-auto">
            {product.flavors.map((optionFlavor) => {
              const selected = optionFlavor === flavor;
              return (
                <button
                  key={optionFlavor}
                  type="button"
                  onClick={() => onSelectFlavor(optionFlavor)}
                  className={`h-7 shrink-0 rounded-full border px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors duration-150 active:scale-[0.96] ${
                    selected
                      ? 'border-[#0B0D10] bg-[#0B0D10] text-[#C8FF00]'
                      : 'border-[#DFE2E8] text-[#555B66] hover:border-[#0B0D10]/40'
                  }`}
                >
                  {optionFlavor}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="mt-2.5 h-7 truncate leading-7 font-mono text-[11px] text-[#636A78]">
            {product.flavors[0]} · {product.servingSize}
          </p>
        )}

        {/* Odometer Price & Fly-to-Bag CTA */}
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-3 border-t border-[#ECEDF1] pt-3.5">
            <div>
              <div className="flex items-baseline gap-2">
                <p className="font-mono text-xl font-bold tracking-[-0.02em] tabular-nums text-[#0B0D10]">
                  {formatDop(Math.round(animPrice))}
                </p>
                {isSubscription && (
                  <span className="font-mono text-xs text-[#8D94A2] line-through tabular-nums">
                    {formatDop(variant.priceDop)}
                  </span>
                )}
              </div>
              <p className="font-mono text-[10.5px] font-semibold tabular-nums text-[#FF441F]">
                {isSubscription
                  ? 'Ahorro mensual −15%'
                  : `En combo −15%: ${formatDop(Math.round(animComboPrice))}`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onAdd(stageRef.current)}
              className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 font-mono text-xs font-bold whitespace-nowrap uppercase transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.94] ${
                isAdded
                  ? 'bg-[#C8FF00] text-[#0B0D10]'
                  : 'bg-[#0B0D10] text-[#F4F5F7] hover:bg-[#C8FF00] hover:text-[#0B0D10]'
              }`}
            >
              {isAdded ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>¡Listo!</span>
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

export function CatalogSection({
  products,
  cartItems,
  activeFilter,
  onFilterChange,
  onOpenCart,
  onAddToCart,
}: CatalogSectionProps) {
  const [isSubscription, setIsSubscription] = useState(false);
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
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [unlockBurstKey, setUnlockBurstKey] = useState(0);

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [tabPill, setTabPill] = useState<{ left: number; width: number }>({ left: 4, width: 64 });

  useLayoutEffect(() => {
    const el = tabRefs.current[activeFilter];
    if (!el) return;
    setTabPill({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeFilter]);

  useEffect(() => {
    if (!quickViewProduct) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setQuickViewProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickViewProduct]);

  const filteredProducts =
    activeFilter === 'Todos'
      ? products
      : products.filter((product) => product.category === activeFilter);

  // Live Combo Synergy Calculation (ties Catalog directly to Combos)
  const distinctCount = new Set(cartItems.map((i) => i.productId)).size;
  const totalUnits = cartItems.reduce((s, i) => s + i.quantity, 0);
  const comboStep = Math.min(
    3,
    Math.max(distinctCount, cartItems.some((i) => i.fromStack) ? totalUnits : distinctCount)
  );
  const comboProgressPct = comboStep === 0 ? 8 : comboStep === 1 ? 36 : comboStep === 2 ? 70 : 100;

  const prevStepRef = useRef(comboStep);
  useEffect(() => {
    if (comboStep > prevStepRef.current && comboStep >= 2) {
      setUnlockBurstKey((k) => k + 1);
    }
    prevStepRef.current = comboStep;
  }, [comboStep]);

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
    window.setTimeout(() => {
      setAddedKey((prev) => (prev === key ? null : prev));
    }, 1400);
  };

  return (
    <section id="catalogo" className="bg-[#FFFFFF] py-16 sm:py-22">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Clean Header (zero // code-comment clutter) + Subscribe Toggle & Sliding Tabs */}
        <div className="flex flex-col gap-6 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2">
              <span className="h-[3px] w-4 rounded-full bg-[#FF441F]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#555B66] uppercase">
                CATÁLOGO MULTI-MARCA · {products.length} PRODUCTOS
              </span>
            </div>
            <h2 className="kx-display mt-1.5 text-4xl text-[#0B0D10] sm:text-5xl">
              ELIGE Y COMBINA{' '}
              <span className="kx-display-italic text-[#FF441F]">TUS SUPLEMENTOS</span>
            </h2>
          </div>

          <div className="flex flex-col gap-3 lg:items-end">
            {/* Compra Única vs Mensual -15% */}
            <div
              role="group"
              aria-label="Modalidad de compra"
              className="inline-flex w-fit items-center rounded-full border border-[#DFE2E8] bg-[#F1F2F4] p-1"
            >
              <button
                type="button"
                onClick={() => setIsSubscription(false)}
                className={`h-8 rounded-full px-3.5 font-mono text-[11px] font-bold uppercase transition-all duration-150 ${
                  !isSubscription
                    ? 'bg-[#0B0D10] text-[#F4F5F7] shadow-2xs'
                    : 'text-[#555B66] hover:text-[#0B0D10]'
                }`}
              >
                Compra única
              </button>
              <button
                type="button"
                onClick={() => setIsSubscription(true)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 font-mono text-[11px] font-bold uppercase transition-all duration-150 ${
                  isSubscription
                    ? 'bg-[#C8FF00] text-[#0B0D10] shadow-2xs'
                    : 'text-[#555B66] hover:text-[#0B0D10]'
                }`}
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                <span>Mensual −15%</span>
              </button>
            </div>

            {/* Sliding Category Filter Track */}
            <div
              role="tablist"
              aria-label="Filtrar catálogo por categoría"
              className="kx-scroller relative inline-flex max-w-full items-center overflow-x-auto rounded-full border border-[#DFE2E8] bg-[#F1F2F4] p-1"
            >
              <span
                aria-hidden="true"
                style={{
                  transform: `translateX(${tabPill.left}px)`,
                  width: `${tabPill.width}px`,
                }}
                className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-[#0B0D10] transition-[transform,width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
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
                    className={`relative z-10 h-8 shrink-0 rounded-full px-4 font-mono text-xs font-bold whitespace-nowrap uppercase transition-colors duration-150 ${
                      active ? 'text-[#C8FF00]' : 'text-[#555B66] hover:text-[#0B0D10]'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* LIVE CATALOG <-> COMBO SYNERGY BAR with Tier Unlock Sweep & Geometric Sparks */}
        <div className="relative mb-8 overflow-hidden rounded-2xl border border-[#0B0D10] bg-[#0B0D10] p-4 text-[#F4F5F7] sm:px-6">
          {unlockBurstKey > 0 && (
            <div
              key={unlockBurstKey}
              aria-hidden="true"
              className="kx-volt-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#C8FF00]/30 to-transparent"
            />
          )}

          <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C8FF00] text-[#0B0D10]">
                {comboStep >= 3 ? (
                  <Flame className="h-4 w-4 fill-current" aria-hidden="true" />
                ) : (
                  <Zap className="h-4 w-4 fill-current" aria-hidden="true" />
                )}

                {/* Urban Geometric Sparks on -10% / -15% Unlock */}
                {unlockBurstKey > 0 && (
                  <span
                    key={`sparks-${unlockBurstKey}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    {SPARK_VECTORS.map((vec, i) => (
                      <span
                        key={i}
                        style={{
                          ['--sx' as string]: vec.sx,
                          ['--sy' as string]: vec.sy,
                          backgroundColor: vec.color,
                        }}
                        className="kx-spark absolute h-1.5 w-1.5 rounded-[1px]"
                      />
                    ))}
                  </span>
                )}
              </span>

              <div>
                <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#C8FF00] uppercase">
                  {comboStep === 0 && 'SINERGIA DE COMBO ACTIVA EN TODO EL CATÁLOGO'}
                  {comboStep === 1 && 'LLEVAS 1 DE 3 · TE FALTA 1 PRODUCTO PARA −10%'}
                  {comboStep === 2 && '−10% DESBLOQUEADO · AGREGA 1 MÁS PARA −15% + ENVÍO GRATIS'}
                  {comboStep >= 3 && 'COMBO MÁXIMO −15% + ENVÍO GRATIS RD DESBLOQUEADO'}
                </p>
                <p className="mt-0.5 text-xs text-[#A6ACB8]">
                  {comboStep === 0 &&
                    'Combina cualquier Creatina + Proteína + Pre-entreno o Recuperación y el descuento se aplica solo.'}
                  {comboStep === 1 &&
                    'Elige una Proteína, Pre-entreno o Recuperación aquí abajo para activar tu combo.'}
                  {comboStep === 2 &&
                    'Suma un tercer suplemento para alcanzar el máximo ahorro del 15%.'}
                  {comboStep >= 3 &&
                    'Ya tienes el descuento máximo aplicado automáticamente en tu bolsa.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold">
                <span
                  className={`rounded-md px-2 py-1 transition-colors duration-200 ${
                    comboStep >= 2
                      ? 'bg-[#C8FF00] text-[#0B0D10]'
                      : 'border border-white/15 bg-white/5 text-[#A6ACB8]'
                  }`}
                >
                  2 PROD −10%
                </span>
                <span
                  className={`rounded-md px-2 py-1 transition-colors duration-200 ${
                    comboStep >= 3
                      ? 'bg-[#C8FF00] text-[#0B0D10]'
                      : 'border border-white/15 bg-white/5 text-[#A6ACB8]'
                  }`}
                >
                  3 PROD −15%
                </span>
              </div>
              {comboStep > 0 && (
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="ml-1 rounded-full border border-[#C8FF00]/50 px-3 py-1 font-mono text-[11px] font-bold text-[#C8FF00] uppercase transition-colors hover:bg-[#C8FF00] hover:text-[#0B0D10]"
                >
                  Ver combo →
                </button>
              )}
            </div>
          </div>

          {/* Animated Volt Progress Fill */}
          <div className="relative z-10 mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              style={{ width: `${comboProgressPct}%` }}
              className="h-full rounded-full bg-[#C8FF00] transition-[width] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
          </div>
        </div>

        {/* Dynamic Staggered 3-Column Product Grid */}
        <div key={activeFilter} className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product, index) => {
            const { variant, flavor } = getSelection(product);
            const currentKey = `${product.id}-${variant.id}-${isSubscription ? 'sub' : 'once'}`;
            return (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                variant={variant}
                flavor={flavor}
                isSubscription={isSubscription}
                isAdded={addedKey === currentKey}
                inCartAlready={cartItems.some((item) => item.productId === product.id)}
                onSelectVariant={(variantId) => updateVariant(product.id, variantId)}
                onSelectFlavor={(nextFlavor) => updateFlavor(product.id, nextFlavor)}
                onQuickView={() => setQuickViewProduct(product)}
                onAdd={(sourceEl) => handleAdd(product, variant, flavor, sourceEl)}
              />
            );
          })}
        </div>
      </div>

      {/* Quick-View Specification Modal */}
      {quickViewProduct && (
        <div
          className="kx-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Ficha de ${quickViewProduct.name}`}
          onClick={() => setQuickViewProduct(null)}
        >
          <div
            className="kx-scale-in max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#DFE2E8] bg-[#FFFFFF] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const { variant: modalVariant, flavor: modalFlavor } = getSelection(quickViewProduct);
              const modalPrice = isSubscription
                ? Math.round(modalVariant.priceDop * 0.85)
                : modalVariant.priceDop;
              return (
                <>
                  <div className="flex items-start justify-between gap-4 border-b border-[#ECEDF1] px-6 py-4">
                    <div>
                      <span className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#FF441F] uppercase">
                        {quickViewProduct.category} · {quickViewProduct.sku}
                      </span>
                      <h3 className="mt-0.5 text-xl font-bold tracking-[-0.02em] text-[#0B0D10]">
                        {quickViewProduct.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(null)}
                      aria-label="Cerrar ficha"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFE2E8] text-[#0B0D10] hover:bg-[#F1F2F4]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <div className="aspect-square w-full rounded-xl border border-[#ECEDF1] bg-[#F4F5F7] p-4">
                        <ProductVisual
                          src={modalVariant.image ?? quickViewProduct.image}
                          alt={quickViewProduct.name}
                          label={quickViewProduct.name}
                          className="h-full w-full bg-transparent"
                        />
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-[#555B66]">
                        {quickViewProduct.shortDescription}
                      </p>
                    </div>

                    <div className="space-y-4 sm:col-span-7">
                      <div>
                        <h4 className="font-mono text-[10.5px] font-bold tracking-[0.1em] text-[#555B66] uppercase">
                          Perfil por servicio ({quickViewProduct.servingSize})
                        </h4>
                        <dl className="mt-2 divide-y divide-[#ECEDF1] rounded-xl border border-[#ECEDF1] bg-[#F8F9FA] px-3.5 text-xs">
                          {quickViewProduct.macros.map((macro) => (
                            <div key={macro.label} className="flex justify-between py-2.5">
                              <dt className="text-[#555B66]">{macro.label}</dt>
                              <dd className="font-mono font-bold text-[#0B0D10]">{macro.value}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>

                      <div>
                        <h4 className="font-mono text-[10.5px] font-bold tracking-[0.1em] text-[#555B66] uppercase">
                          Cómo tomarlo
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-[#0B0D10]">
                          {quickViewProduct.usageProtocol}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#ECEDF1] pt-4">
                        <div>
                          <p className="font-mono text-xl font-bold tabular-nums text-[#0B0D10]">
                            {formatDop(modalPrice)}
                          </p>
                          <p className="font-mono text-[11px] text-[#555B66]">
                            {modalVariant.sizeLabel} · {modalFlavor}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            handleAdd(quickViewProduct, modalVariant, modalFlavor, e.currentTarget);
                            setQuickViewProduct(null);
                          }}
                          className="kx-sheen inline-flex h-11 items-center gap-2 rounded-full bg-[#C8FF00] px-6 font-mono text-xs font-bold text-[#0B0D10] uppercase hover:bg-[#D8FF42] active:scale-[0.97]"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          <span>Agregar al combo</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </section>
  );
}
