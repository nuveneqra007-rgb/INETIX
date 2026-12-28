import { ArrowRight, Check } from 'lucide-react';
import { useRef, useState } from 'react';
import type { Product, ProductVariant } from '../types/store';
import { formatDop } from '../utils/format';
import {
  launchFlyToCart,
  useMagnetic,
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
  const bottleRef = useRef<HTMLDivElement>(null);

  const primaryMagnetic = useMagnetic<HTMLAnchorElement>(5);
  const { trackRef, setPaused } = useVelocityMarquee(52);

  if (!defaultVariant) return null;

  const handleQuickAdd = () => {
    const resolvedImg = STUDIO_IMAGE_MAP[flagshipProduct.image] ?? flagshipProduct.image;
    launchFlyToCart(bottleRef.current, resolvedImg);
    onAddToCart(flagshipProduct, defaultVariant, flagshipProduct.flavors[0] ?? 'Sin Sabor');
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1500);
  };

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

      {/* Open Cinematic Hero Stage (zero card box, zero text bloat) */}
      <div className="relative mx-auto max-w-[1280px] px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20 lg:px-8 lg:pt-20 lg:pb-24">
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

          {/* Right Column: Clean Grounded Creatine Physically Seated on Matte Obsidian Studio Floor */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div className="relative flex w-full max-w-[520px] flex-col items-center pt-4 pb-10 sm:pt-6 sm:pb-12">
              {/* Studio Floor Horizon Hairline (subtle wall-to-floor plane separation behind tub) */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.08) 28%, rgba(255, 255, 255, 0.14) 50%, rgba(255, 255, 255, 0.08) 72%, transparent 100%)',
                }}
                className="pointer-events-none absolute right-[-18%] bottom-[58px] left-[-18%] h-px sm:bottom-[64px]"
              />

              {/* Perspective Matte Floor Surface extending downward from the horizon */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(255, 255, 255, 0.045) 0%, rgba(255, 255, 255, 0.012) 48%, transparent 100%)',
                  maskImage:
                    'linear-gradient(90deg, transparent 0%, black 22%, black 78%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(90deg, transparent 0%, black 22%, black 78%, transparent 100%)',
                }}
                className="pointer-events-none absolute right-[-22%] bottom-0 left-[-22%] h-[58px] sm:h-[64px]"
              />

              {/* Flattened Overhead Key-Light Pool Resting ON the Floor Surface */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(ellipse 50% 44% at 50% 46%, rgba(242, 246, 252, 0.28) 0%, rgba(210, 218, 230, 0.14) 36%, rgba(165, 175, 190, 0.045) 62%, transparent 78%)',
                }}
                className="pointer-events-none absolute bottom-[6px] left-1/2 h-[108px] w-[580px] max-w-[145%] -translate-x-1/2 sm:bottom-[8px] sm:h-[118px] sm:w-[640px]"
              />

              {/* Bottle + Tightly Coupled Contact Occlusion & Matte Reflection */}
              <div
                ref={bottleRef}
                className="relative z-10 w-[230px] sm:w-[278px]"
              >
                {/* Wide Soft Cast Floor Shadow carved into the lit floor pool */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-[11px] left-1/2 z-0 h-[24px] w-[112%] -translate-x-1/2 rounded-full bg-black/92 blur-[11px]"
                />

                {/* Razor-Tight Ambient Occlusion Seam directly hugging the tub base */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-[3px] left-1/2 z-[1] h-[10px] w-[76%] -translate-x-1/2 rounded-full bg-black blur-[2.5px]"
                />

                {/* Subtle Matte Surface Bounce Reflection of the actual bottom of the tub */}
                <div
                  aria-hidden="true"
                  style={{
                    maskImage:
                      'linear-gradient(to bottom, rgba(0, 0, 0, 0.32) 0%, rgba(0, 0, 0, 0.08) 45%, transparent 82%)',
                    WebkitMaskImage:
                      'linear-gradient(to bottom, rgba(0, 0, 0, 0.32) 0%, rgba(0, 0, 0, 0.08) 45%, transparent 82%)',
                  }}
                  className="pointer-events-none absolute top-[calc(100%-6px)] left-1/2 z-[1] flex h-[48px] w-[86%] -translate-x-1/2 items-start overflow-hidden opacity-45 blur-[2.5px]"
                >
                  <img
                    src={STUDIO_IMAGE_MAP[flagshipProduct.image] ?? flagshipProduct.image}
                    alt=""
                    className="h-auto w-full shrink-0 -scale-y-100 object-contain"
                  />
                </div>

                {/* Clean Grounded Creatine Cutout (zero floating, zero stickers) */}
                <div className="kx-bottle-reveal relative z-10">
                  <ProductVisual
                    src={flagshipProduct.image}
                    alt="Optimum Nutrition Micronized Creatine Monohydrate"
                    label={flagshipProduct.name}
                    priority
                    className="w-full bg-transparent"
                    imageClassName="object-bottom"
                  />
                </div>
              </div>
            </div>

            {/* Minimal Centered Caption & Quick-Add Pill Underneath Floor */}
            <div
              className="kx-hero-rise mt-2 flex flex-col items-center text-center"
              style={{ animationDelay: '420ms' }}
            >
              <p className="text-sm font-semibold tracking-[-0.01em] text-[#F4F5F7]">
                ON Micronized Creatine
              </p>
              <p className="mt-0.5 text-xs text-[#8D94A2] tabular-nums">
                {defaultVariant.sizeLabel} · {defaultVariant.servings} servicios
              </p>

              <button
                type="button"
                onClick={handleQuickAdd}
                className={`mt-3.5 inline-flex h-9 items-center gap-1.5 rounded-full border px-5 text-xs font-bold tabular-nums transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.95] ${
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
