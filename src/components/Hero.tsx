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

const STUDIO_GRAIN_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.6'/%3E%3C/svg%3E\")";

export function Hero({ flagshipProduct, onAddToCart }: HeroProps) {
  const defaultVariant = flagshipProduct.variants[0]!;
  const [justAdded, setJustAdded] = useState(false);
  const bottleRef = useRef<HTMLDivElement>(null);

  const primaryMagnetic = useMagnetic<HTMLAnchorElement>(5);
  const { trackRef, setPaused } = useVelocityMarquee(52);

  if (!defaultVariant) return null;

  const resolvedBottleSrc = STUDIO_IMAGE_MAP[flagshipProduct.image] ?? flagshipProduct.image;

  const handleQuickAdd = () => {
    launchFlyToCart(bottleRef.current, resolvedBottleSrc);
    onAddToCart(flagshipProduct, defaultVariant, flagshipProduct.flavors[0] ?? 'Sin Sabor');
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <section id="inicio" className="relative overflow-hidden bg-[#060709] text-[#F4F5F7]">
      {/* Main Studio Stage (Wall + 3D Lit KINETIX Wall Relief + Full-Bleed Satin Floor) */}
      <div className="relative overflow-hidden [--kx-spot-x:50%] lg:[--kx-spot-x:68%]">
        {/* 1. Matte Obsidian Studio Wall + Overhead Key Light Centered on T–I & Jar */}
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(54% 62% at var(--kx-spot-x) 28%, rgba(226, 234, 248, 0.095) 0%, rgba(154, 166, 186, 0.036) 40%, transparent 72%), linear-gradient(180deg, #07080B 0%, #090B0F 54%, #06070A 100%)',
          }}
          className="pointer-events-none absolute inset-0 z-0"
        />

        {/* Subtle Tactile Matte Basalt Micro-Grain on Wall */}
        <div
          aria-hidden="true"
          style={{ backgroundImage: STUDIO_GRAIN_SVG }}
          className="pointer-events-none absolute inset-0 z-[1] opacity-[0.048] mix-blend-overlay"
        />

        {/* 2. Sculpted 3D Beveled, Extruded & Lit KINETIX Architectural Wall Signage */}
        <div
          aria-hidden="true"
          className="kx-watermark-reveal pointer-events-none absolute inset-x-0 top-[46%] z-[2] flex items-center justify-center overflow-hidden opacity-85 select-none sm:top-[44%] lg:top-[11%] lg:opacity-100"
        >
          <svg
            viewBox="0 0 1440 330"
            preserveAspectRatio="xMidYMid meet"
            className="h-auto w-[104%] max-w-none lg:h-[345px] lg:w-full"
            role="presentation"
          >
            <defs>
              {/* Directional studio spotlight across matte anodized titanium-obsidian faces:
                  deepest charcoal behind left headline (K-I-N), peaking in brushed pewter at T-I */}
              <linearGradient id="kx-wall-face" x1="0%" y1="10%" x2="100%" y2="75%">
                <stop offset="0%" stopColor="#0E1015" />
                <stop offset="22%" stopColor="#14171E" />
                <stop offset="46%" stopColor="#20252F" />
                <stop offset="65%" stopColor="#343B48" />
                <stop offset="76%" stopColor="#2A303B" />
                <stop offset="92%" stopColor="#1A1E26" />
                <stop offset="100%" stopColor="#12151B" />
              </linearGradient>

              {/* Vertical bevel shading across the letter face */}
              <linearGradient id="kx-wall-vert" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.14" />
                <stop offset="14%" stopColor="#FFFFFF" stopOpacity="0.02" />
                <stop offset="76%" stopColor="#000000" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.52" />
              </linearGradient>

              {/* Razor-crisp top bevel specular metallic rim brightest above E–T–I */}
              <linearGradient id="kx-wall-rim" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.04" />
                <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.13" />
                <stop offset="56%" stopColor="#FFFFFF" stopOpacity="0.34" />
                <stop offset="69%" stopColor="#FFFFFF" stopOpacity="0.58" />
                <stop offset="84%" stopColor="#FFFFFF" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.10" />
              </linearGradient>

              {/* Physical 3D architectural cast shadow against studio wall */}
              <filter id="kx-wall-relief" x="-8%" y="-12%" width="116%" height="140%">
                <feDropShadow
                  dx="3"
                  dy="6"
                  stdDeviation="2"
                  floodColor="#000000"
                  floodOpacity="0.98"
                />
                <feDropShadow
                  dx="8"
                  dy="20"
                  stdDeviation="14"
                  floodColor="#000000"
                  floodOpacity="0.92"
                />
              </filter>

              {/* Fine isotropic bead-blasted anodized aluminum micro-texture (zero vertical banding) */}
              <filter id="kx-anodized-grain">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.72"
                  numOctaves="3"
                  result="grain"
                />
                <feColorMatrix type="saturate" values="0" in="grain" result="bw" />
                <feComponentTransfer in="bw" result="softGrain">
                  <feFuncA type="linear" slope="0.065" />
                </feComponentTransfer>
                <feComposite in="softGrain" in2="SourceGraphic" operator="in" result="clipped" />
                <feBlend in="SourceGraphic" in2="clipped" mode="overlay" />
              </filter>
            </defs>

            {/* Layer A: Deep 3D Extruded Backplate & Architectural Wall Cast Shadow */}
            <text
              x="50%"
              y="264"
              textAnchor="middle"
              fontFamily="var(--font-display), Geist, system-ui, sans-serif"
              fontWeight="900"
              fontSize="296"
              letterSpacing="12"
              fill="#040507"
              filter="url(#kx-wall-relief)"
            >
              KINETIX
            </text>

            {/* Layer B: Physical 3D Side-Wall Extrusion Depth Step */}
            <text
              x="50.28%"
              y="267"
              textAnchor="middle"
              fontFamily="var(--font-display), Geist, system-ui, sans-serif"
              fontWeight="900"
              fontSize="296"
              letterSpacing="12"
              fill="#0A0C10"
            >
              KINETIX
            </text>

            {/* Layer C: Crisp 1.8px Top Metallic Specular Bevel Rim */}
            <text
              x="50%"
              y="262.1"
              textAnchor="middle"
              fontFamily="var(--font-display), Geist, system-ui, sans-serif"
              fontWeight="900"
              fontSize="296"
              letterSpacing="12"
              fill="url(#kx-wall-rim)"
            >
              KINETIX
            </text>

            {/* Layer D: Illuminated Bead-Blasted Anodized Obsidian Face */}
            <text
              x="50%"
              y="264"
              textAnchor="middle"
              fontFamily="var(--font-display), Geist, system-ui, sans-serif"
              fontWeight="900"
              fontSize="296"
              letterSpacing="12"
              fill="url(#kx-wall-face)"
              filter="url(#kx-anodized-grain)"
            >
              KINETIX
            </text>

            {/* Layer E: Vertical Bevel Contour Shading Pass */}
            <text
              x="50%"
              y="264"
              textAnchor="middle"
              fontFamily="var(--font-display), Geist, system-ui, sans-serif"
              fontWeight="900"
              fontSize="296"
              letterSpacing="12"
              fill="url(#kx-wall-vert)"
            >
              KINETIX
            </text>
          </svg>

          {/* Overhead Studio Spotlight Wash hitting the top bevel of T–I directly behind jar */}
          <div
            style={{
              background:
                'radial-gradient(ellipse 30% 42% at var(--kx-spot-x) 16%, rgba(255, 255, 255, 0.14) 0%, rgba(210, 222, 240, 0.045) 45%, transparent 74%)',
            }}
            className="pointer-events-none absolute inset-0"
          />
        </div>

        {/* 3. Full-Bleed Satin Anodized Obsidian Studio Floor (seamless soft horizon plane) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[270px] sm:h-[290px] lg:h-[268px]"
        >
          {/* Seamless Wall-to-Floor Horizon Falloff (no hard CSS box seam) */}
          <div
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(6, 7, 10, 0.72) 14%, rgba(26, 31, 40, 0.30) 32%, rgba(16, 19, 25, 0.42) 58%, #050608 100%)',
            }}
            className="absolute inset-0"
          />

          {/* Broad Satin Specular Pool on Floor (brightest directly under jar, washing gently left) */}
          <div
            style={{
              background:
                'radial-gradient(ellipse 52% 68% at var(--kx-spot-x) 36%, rgba(232, 238, 248, 0.21) 0%, rgba(168, 178, 194, 0.11) 36%, rgba(92, 102, 118, 0.042) 64%, transparent 88%)',
            }}
            className="absolute inset-0"
          />

          {/* Soft Secondary Satin Bounce Wash under Left CTA Zone */}
          <div
            style={{
              background:
                'radial-gradient(ellipse 38% 58% at 34% 40%, rgba(190, 200, 214, 0.068) 0%, transparent 72%)',
            }}
            className="absolute inset-0"
          />

          {/* Fine Satin Anodized Floor Micro-Grain */}
          <div
            style={{ backgroundImage: STUDIO_GRAIN_SVG }}
            className="absolute inset-0 opacity-[0.07] mix-blend-overlay"
          />
        </div>

        {/* 4. Foreground Content Grid */}
        <div className="relative z-10 mx-auto max-w-[1280px] px-4 pt-12 pb-12 sm:px-6 sm:pt-16 sm:pb-14 lg:px-8 lg:pt-20 lg:pb-14">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
            {/* Left Column: Monumental 2-Line Headline + 1-Line Copy + 2 Clean CTAs */}
            <div className="lg:col-span-7 lg:mt-6">
              <h1 className="kx-display text-[clamp(2.45rem,4.95vw,4.45rem)] text-[#F4F5F7] drop-shadow-[0_12px_30px_rgba(0,0,0,0.75)]">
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
                className="kx-hero-rise mt-6 text-[15px] leading-[1.6] text-[#A2A9B7] sm:text-[16.5px]"
                style={{ animationDelay: '280ms' }}
              >
                Suplementos originales sellados en RD. Ahorra hasta{' '}
                <span className="font-semibold text-[#F4F5F7]">−15% en combos</span>.
              </p>

              <div
                className="kx-hero-rise mt-8 flex flex-wrap items-center gap-5"
                style={{ animationDelay: '360ms' }}
              >
                <a
                  ref={primaryMagnetic.ref}
                  onMouseMove={primaryMagnetic.onMouseMove}
                  onMouseLeave={primaryMagnetic.onMouseLeave}
                  href="#catalogo"
                  className="kx-sheen group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#C8FF00] px-7 text-sm font-bold tracking-[-0.01em] whitespace-nowrap text-[#0B0D10] shadow-[0_14px_30px_-10px_rgba(200,255,0,0.38)] hover:bg-[#D8FF42] active:scale-[0.96]"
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

            {/* Right Column: Clean Grounded Creatine Resting on Satin Floor with Real Reflection */}
            <div className="flex flex-col items-center lg:col-span-5">
              <div className="relative flex w-full max-w-[460px] flex-col items-center pt-2">
                {/* Bottle + Contact Occlusion + Authentic Satin Floor Reflection */}
                <div
                  ref={bottleRef}
                  className="relative z-10 w-[235px] sm:w-[292px]"
                >
                  {/* Soft Directional Floor Cast Shadow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-[11px] left-[52%] z-0 h-[24px] w-[108%] -translate-x-1/2 rounded-full bg-black/92 blur-[11px]"
                  />

                  {/* Razor-Tight Ambient Occlusion Rim Hugging Jar Base */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-[2px] left-1/2 z-[2] h-[8px] w-[82%] -translate-x-1/2 rounded-full bg-black blur-[2px]"
                  />

                  {/* Authentic 1:1 Width Satin Floor Reflection of Jar Bottom & Emerald Band */}
                  <div
                    aria-hidden="true"
                    style={{
                      maskImage:
                        'linear-gradient(to bottom, rgba(0, 0, 0, 0.68) 0%, rgba(0, 0, 0, 0.30) 42%, rgba(0, 0, 0, 0.07) 76%, transparent 100%)',
                      WebkitMaskImage:
                        'linear-gradient(to bottom, rgba(0, 0, 0, 0.68) 0%, rgba(0, 0, 0, 0.30) 42%, rgba(0, 0, 0, 0.07) 76%, transparent 100%)',
                    }}
                    className="pointer-events-none absolute top-[calc(100%-6px)] left-1/2 z-[1] flex h-[120px] w-[98%] -translate-x-1/2 items-start overflow-hidden opacity-[0.60] saturate-[0.88] brightness-[0.86] blur-[1.4px]"
                  >
                    <img
                      src={resolvedBottleSrc}
                      alt=""
                      className="h-auto w-full shrink-0 -scale-y-100 object-contain"
                    />
                  </div>

                  {/* Clean Grounded Creatine Cutout */}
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

                {/* Minimal Caption & Quick-Add Pill cleanly layered over the Satin Reflection */}
                <div
                  className="kx-hero-rise relative z-20 mt-7 flex flex-col items-center text-center"
                  style={{ animationDelay: '400ms' }}
                >
                  <p className="text-sm font-semibold tracking-[-0.01em] text-[#F4F5F7] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                    ON Micronized Creatine
                  </p>
                  <p className="mt-0.5 text-xs text-[#A2A9B7] tabular-nums drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                    {defaultVariant.sizeLabel} · {defaultVariant.servings} servicios
                  </p>

                  <button
                    type="button"
                    onClick={handleQuickAdd}
                    className={`mt-3.5 inline-flex h-9 items-center gap-1.5 rounded-full border px-5 text-xs font-bold tabular-nums shadow-[0_8px_20px_-6px_rgba(0,0,0,0.9)] backdrop-blur-xs transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.95] ${
                      justAdded
                        ? 'border-[#C8FF00] bg-[#C8FF00] text-[#0B0D10]'
                        : 'border-white/16 bg-[#101319]/82 text-[#F4F5F7] hover:border-[#C8FF00] hover:bg-[#C8FF00] hover:text-[#0B0D10]'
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
        </div>
      </div>

      {/* Scroll-Velocity Reactive Multi-Brand Ticker (60fps GPU rAF) */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative z-10 overflow-hidden border-y border-white/[0.08] bg-[#0B0D11] py-3"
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
