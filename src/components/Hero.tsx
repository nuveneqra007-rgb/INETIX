import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { useRef, useState } from 'react';
import type { Product, ProductVariant } from '../types/store';
import { formatDop } from '../utils/format';
import {
  launchFlyToCart,
  useMagnetic,
  useParallax,
  useVelocityMarquee,
} from '../utils/motion';
import { ProductVisual, STUDIO_IMAGE_MAP } from './ProductVisual';

interface HeroProps {
  flagshipProduct: Product;
  onAddToCart: (product: Product, variant: ProductVariant, flavor: string) => void;
}

const MARQUEE_ITEMS = [
  'OPTIMUM NUTRITION',
  'DYMATIZE ISO100',
  'GHOST LEGEND V4',
  'CELLUCOR C4',
  'MUSCLETECH PLATINUM',
  'ISOPURE ZERO CARB',
  'ARMA TU COMBO −15%',
  'NORDIC NATURALS',
  'NOW MAGNESIUM',
  'PAGO CONTRA ENTREGA RD',
] as const;

export function Hero({ flagshipProduct, onAddToCart }: HeroProps) {
  const defaultVariant = flagshipProduct.variants[0]!;
  const [justAdded, setJustAdded] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const bottleRef = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const primaryMagnetic = useMagnetic<HTMLAnchorElement>(5);
  const parallaxRef = useParallax<HTMLDivElement>(14);
  const { trackRef, setPaused } = useVelocityMarquee(52);

  if (!defaultVariant) return null;

  const handleQuickAdd = () => {
    const resolvedImg = STUDIO_IMAGE_MAP[flagshipProduct.image] ?? flagshipProduct.image;
    launchFlyToCart(bottleRef.current, resolvedImg);
    onAddToCart(flagshipProduct, defaultVariant, flagshipProduct.flavors[0] ?? 'Sin Sabor');
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1500);
  };

  const handleStageMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    setPointer({ x: nx, y: ny });
  };

  const handleStageLeave = () => setPointer({ x: 0, y: 0 });

  return (
    <section id="inicio" className="relative overflow-hidden bg-[#080A0D] text-[#F4F5F7]">
      {/* Full-Bleed Architectural KINETIX Background Watermark (settles smoothly on load) */}
      <div
        aria-hidden="true"
        className="kx-watermark-reveal pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden text-center select-none"
      >
        <span className="block font-sans text-[clamp(7rem,22vw,21rem)] font-black tracking-[0.06em] whitespace-nowrap text-white/[0.028] leading-none">
          KINETIX
        </span>
      </div>

      {/* Subtle Ambient Radial Studio Light behind right product stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-[8%] h-[460px] w-[460px] -translate-y-1/2 rounded-full bg-white/[0.045] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[55%] right-[16%] h-[280px] w-[280px] -translate-y-1/2 rounded-full bg-[#C8FF00]/[0.05] blur-[100px]"
      />

      {/* Open Cinematic Hero Stage (zero card box, zero text bloat) */}
      <div
        ref={stageRef}
        onMouseMove={handleStageMove}
        onMouseLeave={handleStageLeave}
        className="relative mx-auto max-w-[1280px] px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20 lg:px-8 lg:pt-20 lg:pb-24"
      >
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Monumental 2-Line Headline + 1-Line Copy + 2 Clean CTAs */}
          <div className="lg:col-span-7">
            <h1 className="kx-display text-[clamp(2.35rem,4.9vw,4.35rem)] text-[#F4F5F7]">
              <span className="kx-word-mask block">
                <span className="kx-word whitespace-nowrap" style={{ animationDelay: '90ms' }}>
                  Rendimiento real.
                </span>
              </span>
              <span className="kx-word-mask block">
                <span className="kx-word whitespace-nowrap" style={{ animationDelay: '185ms' }}>
                  Cero relleno.
                </span>
              </span>
            </h1>

            <p
              className="kx-hero-rise mt-5 text-[15px] leading-[1.6] text-[#9BA2B0] sm:text-[16.5px]"
              style={{ animationDelay: '300ms' }}
            >
              Suplementos originales sellados en RD. Ahorra hasta{' '}
              <span className="font-semibold text-[#F4F5F7]">−15% en combos</span>.
            </p>

            <div
              className="kx-hero-rise mt-8 flex flex-wrap items-center gap-5"
              style={{ animationDelay: '390ms' }}
            >
              <a
                ref={primaryMagnetic.ref}
                onMouseMove={primaryMagnetic.onMouseMove}
                onMouseLeave={primaryMagnetic.onMouseLeave}
                href="#catalogo"
                className="kx-sheen group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#C8FF00] px-7 text-sm font-bold tracking-[-0.01em] whitespace-nowrap text-[#0B0D10] hover:bg-[#D8FF42] active:scale-[0.96]"
              >
                <span>Explorar catálogo</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>

              <a
                href="#stack"
                className="inline-flex h-12 items-center text-sm font-medium text-[#D5D9E2] transition-colors duration-150 hover:text-[#C8FF00]"
              >
                Ver combos −15%
              </a>
            </div>
          </div>

          {/* Right Column: Open Floating Creatine + Preserved Original Badges Orbiting Around It */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div className="relative flex w-full max-w-[450px] items-center justify-center py-9 sm:py-10">
              {/* Soft Studio Ground Shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-4 left-1/2 h-10 w-56 -translate-x-1/2 rounded-full bg-black/80 blur-2xl"
              />

              {/* Bottle Cutout with Load Focus Reveal + Levitation + Subtle Scroll/Pointer Depth */}
              <div
                ref={bottleRef}
                className="relative z-10 w-full max-w-[235px] sm:max-w-[285px]"
              >
                <div ref={parallaxRef} className="will-change-transform">
                  <div
                    style={{
                      transform: `translate3d(${(pointer.x * 6).toFixed(1)}px, ${(pointer.y * 5).toFixed(1)}px, 0)`,
                    }}
                    className="transition-transform duration-300 ease-out"
                  >
                    <div className="kx-bottle-reveal">
                      <div className="kx-float">
                        <ProductVisual
                          src={flagshipProduct.image}
                          alt="Optimum Nutrition Micronized Creatine Monohydrate"
                          label={flagshipProduct.name}
                          priority
                          className="aspect-square w-full bg-transparent drop-shadow-[0_28px_38px_rgba(0,0,0,0.8)]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Preserved Original Badges — Cleanly Orbiting Around the Jar (zero label overlap) */}
              <div
                style={{
                  transform: `translate3d(${(pointer.x * 11).toFixed(1)}px, ${(pointer.y * 9).toFixed(1)}px, 0)`,
                }}
                className="pointer-events-none absolute inset-0 z-20 transition-transform duration-300 ease-out"
              >
                {/* 1. TOP #1 FUERZA (exact preserved Blaze solid pill) */}
                <span
                  style={{ animationDelay: '360ms' }}
                  className="kx-badge-reveal absolute top-1 left-2 inline-flex items-center rounded-full bg-[#FF441F] px-3 py-1 font-mono text-[10px] font-bold tracking-[0.06em] text-white uppercase shadow-lg sm:top-2 sm:left-4 sm:text-[10.5px]"
                >
                  TOP #1 FUERZA
                </span>

                {/* 2. ORIGINAL USA (exact preserved Volt + ShieldCheck design — clear of USNews badge) */}
                <span
                  style={{ animationDelay: '430ms' }}
                  className="kx-badge-reveal absolute top-1 right-1 inline-flex items-center gap-1 rounded-lg border border-white/12 bg-[#0B0D10]/85 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#C8FF00] backdrop-blur-sm sm:top-2 sm:right-2 sm:text-[11px]"
                >
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ORIGINAL USA
                </span>

                {/* 3. 5G PURA / SCOOP (exact preserved dark obsidian bordered tag) */}
                <span
                  style={{ animationDelay: '500ms' }}
                  className="kx-badge-reveal absolute bottom-16 left-0 rounded-lg border border-white/12 bg-[#0B0D10]/90 px-2.5 py-1 font-mono text-[10px] font-bold text-[#F4F5F7] backdrop-blur-sm sm:bottom-20 sm:left-0"
                >
                  5G PURA / SCOOP
                </span>

                {/* 4. COMBÍNALA −15% (exact preserved Volt-bordered obsidian tag) */}
                <span
                  style={{ animationDelay: '570ms' }}
                  className="kx-badge-reveal absolute right-0 bottom-7 rounded-lg border border-[#C8FF00]/35 bg-[#0B0D10]/90 px-2.5 py-1 font-mono text-[10px] font-bold text-[#C8FF00] backdrop-blur-sm sm:right-1 sm:bottom-9"
                >
                  COMBÍNALA −15%
                </span>
              </div>
            </div>

            {/* Minimal Centered Caption & Quick-Add Pill Underneath Bottle */}
            <div
              className="kx-hero-rise mt-1 flex flex-col items-center text-center"
              style={{ animationDelay: '460ms' }}
            >
              <p className="text-sm font-semibold tracking-[-0.01em] text-[#F4F5F7]">
                ON Micronized Creatine
              </p>
              <p className="mt-0.5 font-mono text-xs text-[#8D94A2]">
                {defaultVariant.sizeLabel} · {defaultVariant.servings} servicios
              </p>

              <button
                type="button"
                onClick={handleQuickAdd}
                className={`mt-3.5 inline-flex h-9 items-center gap-1.5 rounded-full border px-5 font-mono text-xs font-bold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.95] ${
                  justAdded
                    ? 'border-[#C8FF00] bg-[#C8FF00] text-[#0B0D10]'
                    : 'border-white/16 bg-white/[0.06] text-[#F4F5F7] hover:border-[#C8FF00] hover:bg-[#C8FF00] hover:text-[#0B0D10]'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>En bolsa</span>
                  </>
                ) : (
                  <span>+ {formatDop(defaultVariant.priceDop)}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll-Velocity Reactive Multi-Brand Ticker (60fps GPU rAF) */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative z-10 overflow-hidden border-y border-white/[0.08] bg-[#0D1015] py-3"
      >
        <div ref={trackRef} className="flex w-max items-center will-change-transform">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {MARQUEE_ITEMS.map((label) => (
                <span
                  key={`${dup}-${label}`}
                  className="inline-flex items-center gap-4 px-4 font-mono text-[11px] font-semibold tracking-[0.12em] text-[#9BA2B0] uppercase"
                >
                  <span>{label}</span>
                  <span className="h-1 w-1 rotate-45 bg-[#C8FF00]/80" aria-hidden="true" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
