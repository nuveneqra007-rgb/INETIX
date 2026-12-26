import { ArrowRight, Check, Flame, ShieldCheck, Zap } from 'lucide-react';
import { useRef, useState } from 'react';
import type { Product, ProductVariant } from '../types/store';
import { formatDop } from '../utils/format';
import {
  launchFlyToCart,
  useMagnetic,
  useParallax,
  useSpotlight,
  useVelocityMarquee,
} from '../utils/motion';
import { ProductVisual, STUDIO_IMAGE_MAP } from './ProductVisual';

interface HeroProps {
  flagshipProduct: Product;
  onAddToCart: (product: Product, variant: ProductVariant, flavor: string) => void;
}

const METRICS = [
  { value: '100%', label: 'SELLADOS ORIGINALES' },
  { value: '−15%', label: 'AHORRO EN COMBOS' },
  { value: '24–48H', label: 'ENTREGA EN TODO RD' },
] as const;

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
  const cardRef = useRef<HTMLDivElement>(null);
  const bottleStageRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const spotlight = useSpotlight();
  const primaryMagnetic = useMagnetic<HTMLAnchorElement>(5);
  const parallaxRef = useParallax<HTMLDivElement>(14);
  const { trackRef, setPaused } = useVelocityMarquee(54);

  if (!defaultVariant) return null;

  const handleQuickAdd = () => {
    const resolvedImg = STUDIO_IMAGE_MAP[flagshipProduct.image] ?? flagshipProduct.image;
    launchFlyToCart(bottleStageRef.current, resolvedImg);
    onAddToCart(flagshipProduct, defaultVariant, flagshipProduct.flavors[0] ?? 'Sin Sabor');
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1500);
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    spotlight.onMouseMove(event);
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 6, ry: nx * 7 });
  };

  const handleMouseLeave = (event: React.MouseEvent<HTMLDivElement>) => {
    spotlight.onMouseLeave(event);
    setTilt({ rx: 0, ry: 0 });
  };

  const wordDelay = (idx: number) => ({ animationDelay: `${idx * 48}ms` });
  const rise = (delay: number) => ({ animationDelay: `${delay}ms` });

  return (
    <section
      id="inicio"
      className="kx-urban-grid relative overflow-hidden bg-[#0B0D10] text-[#F4F5F7]"
    >
      {/* Subtle Radial Volt Energy Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-[-8%] h-[520px] w-[520px] rounded-full bg-[#C8FF00]/[0.08] blur-[120px]"
      />

      <div className="relative mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Urban Street-Performance Headline */}
          <div className="lg:col-span-7">
            <div
              className="kx-hero-rise inline-flex items-center gap-2 rounded-full border border-[#C8FF00]/30 bg-[#C8FF00]/10 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.08em] text-[#C8FF00] uppercase sm:px-3.5 sm:text-[11px] sm:tracking-[0.1em]"
              style={rise(0)}
            >
              <Flame className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
              <span className="whitespace-nowrap">SUPLEMENTOS ORIGINALES · RD</span>
            </div>

            <h1 className="kx-display mt-5 text-[clamp(3.2rem,7.2vw,5.8rem)] text-[#F4F5F7]">
              <span className="kx-word-mask mr-[0.18em]">
                <span className="kx-word" style={wordDelay(1)}>
                  SUBE
                </span>
              </span>
              <span className="kx-word-mask mr-[0.18em]">
                <span className="kx-word" style={wordDelay(2)}>
                  TU
                </span>
              </span>
              <span className="kx-word-mask">
                <span className="kx-word" style={wordDelay(3)}>
                  NIVEL.
                </span>
              </span>
              <br />
              <span className="kx-word-mask mr-[0.18em]">
                <span className="kx-word kx-display-italic text-[#C8FF00]" style={wordDelay(4)}>
                  ARMA
                </span>
              </span>
              <span className="kx-word-mask mr-[0.18em]">
                <span className="kx-word kx-display-italic text-[#C8FF00]" style={wordDelay(5)}>
                  TU
                </span>
              </span>
              <span className="kx-word-mask">
                <span className="kx-word kx-display-italic text-[#C8FF00]" style={wordDelay(6)}>
                  COMBO.
                </span>
              </span>
            </h1>

            <p
              className="kx-hero-rise mt-5 max-w-[48ch] text-[15.5px] leading-[1.6] text-[#A6ACB8] sm:text-[16.5px]"
              style={rise(200)}
            >
              Creatinas monohidratadas, proteínas whey, pre-entrenos explosivos y recuperación
              rápida de las marcas top del mundo. Combina 2 o 3 productos y desbloquea hasta{' '}
              <strong className="font-semibold text-[#F4F5F7]">15% de descuento directo</strong>.
            </p>

            <div
              className="kx-hero-rise mt-7 flex flex-wrap items-center gap-3"
              style={rise(270)}
            >
              <a
                ref={primaryMagnetic.ref}
                onMouseMove={primaryMagnetic.onMouseMove}
                onMouseLeave={primaryMagnetic.onMouseLeave}
                href="#catalogo"
                className="kx-sheen group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#C8FF00] px-7 font-mono text-xs font-bold tracking-[0.06em] whitespace-nowrap text-[#0B0D10] uppercase hover:bg-[#D8FF42] active:scale-[0.96]"
              >
                <span>Ir al catálogo</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>

              <a
                href="#stack"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-white/20 bg-[#151820] px-6 font-mono text-xs font-bold tracking-[0.06em] whitespace-nowrap text-[#F4F5F7] uppercase transition-[border-color,background-color,transform] duration-150 hover:border-[#C8FF00] hover:text-[#C8FF00] active:scale-[0.96]"
              >
                <Zap className="h-3.5 w-3.5 text-[#C8FF00]" aria-hidden="true" />
                <span>Ver Combos −15%</span>
              </a>
            </div>

            {/* Industrial Athletic Proof Strip */}
            <dl
              className="kx-hero-rise mt-10 grid max-w-[500px] grid-cols-3 gap-4 border-t border-white/12 pt-5"
              style={rise(340)}
            >
              {METRICS.map((metric) => (
                <div key={metric.label}>
                  <dt className="sr-only">{metric.label}</dt>
                  <dd className="kx-display text-3xl text-[#F4F5F7] sm:text-4xl">{metric.value}</dd>
                  <p className="mt-1 font-mono text-[10px] font-semibold tracking-[0.08em] text-[#8D94A2] uppercase">
                    {metric.label}
                  </p>
                </div>
              ))}
            </dl>
          </div>

          {/* Right Interactive 3D-Tilt + Spotlight Creatine Arena Card */}
          <div className="lg:col-span-5" style={{ perspective: '1100px' }}>
            <div
              ref={cardRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              style={{
                transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
              }}
              className="kx-settle kx-spotlight relative overflow-hidden rounded-3xl border border-white/14 bg-gradient-to-b from-[#181C26] to-[#101319] p-6 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.85)] transition-transform duration-200 ease-out sm:p-7"
            >
              {/* Spotlight ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C8FF00]/14 blur-3xl"
              />

              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF441F] px-3 py-1 font-mono text-[10.5px] font-bold tracking-[0.06em] text-white uppercase">
                  TOP #1 FUERZA
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#C8FF00]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  ORIGINAL USA
                </span>
              </div>

              {/* Floating Bottle Cutout with Scroll Parallax + Kinetic Spec Pills */}
              <div ref={bottleStageRef} className="relative z-10 my-5 flex items-center justify-center">
                <div ref={parallaxRef} className="w-full max-w-[300px] will-change-transform">
                  <div className="kx-float">
                    <ProductVisual
                      src={flagshipProduct.image}
                      alt="Optimum Nutrition Micronized Creatine Monohydrate"
                      label={flagshipProduct.name}
                      priority
                      className="aspect-square w-full bg-transparent p-1 drop-shadow-[0_24px_32px_rgba(0,0,0,0.65)]"
                    />
                  </div>
                </div>

                <span className="pointer-events-none absolute top-3 left-0 rounded-lg border border-white/12 bg-[#0B0D10]/85 px-2.5 py-1 font-mono text-[10px] font-bold text-[#F4F5F7] backdrop-blur-xs">
                  5G PURA / SCOOP
                </span>
                <span className="pointer-events-none absolute right-0 bottom-3 rounded-lg border border-[#C8FF00]/35 bg-[#0B0D10]/90 px-2.5 py-1 font-mono text-[10px] font-bold text-[#C8FF00] backdrop-blur-xs">
                  COMBÍNALA −15%
                </span>
              </div>

              {/* Bottom Quick-Buy Dock */}
              <div className="relative z-10 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0B0D10]/90 p-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#F4F5F7]">
                    ON Micronized Creatine
                  </p>
                  <p className="truncate font-mono text-[10.5px] text-[#9BA2B0] sm:text-[11px]">
                    {defaultVariant.sizeLabel} · {defaultVariant.servings} serv
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className={`kx-sheen inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 font-mono text-xs font-bold uppercase active:scale-[0.95] ${
                    justAdded
                      ? 'bg-[#F4F5F7] text-[#0B0D10]'
                      : 'bg-[#C8FF00] text-[#0B0D10] hover:bg-[#D8FF42]'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>EN BOLSA</span>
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

      {/* Scroll-Velocity Reactive Multi-Brand Ticker (60fps GPU rAF) */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="overflow-hidden border-y border-white/10 bg-[#12151C] py-3"
      >
        <div ref={trackRef} className="flex w-max items-center will-change-transform">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {MARQUEE_ITEMS.map((label) => (
                <span
                  key={`${dup}-${label}`}
                  className="inline-flex items-center gap-4 px-4 font-mono text-xs font-bold tracking-[0.12em] text-[#D5D9E2] uppercase"
                >
                  <span>{label}</span>
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#C8FF00]" aria-hidden="true" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
