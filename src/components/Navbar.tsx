import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, ShoppingBag, X, Zap } from 'lucide-react';
import { useScrollProgress } from '../utils/motion';

interface NavbarProps {
  cartCount: number;
  comboTierDiscount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#objetivos', label: 'Objetivos' },
  { href: '#catalogo', label: 'Catálogo' },
  { href: '#stack', label: 'Combos −15%' },
  { href: '#faq', label: 'Envíos RD' },
] as const;

/** Logo A — Corte Cinético K en edición Street Performance (Asphalt #0B0D10 + Stark White + Kinetic Volt #C8FF00) */
export function KxMark({
  className = '',
  variant = 'dark',
}: {
  className?: string;
  variant?: 'dark' | 'light';
}) {
  const bg = variant === 'dark' ? '#171A21' : '#0B0D10';
  return (
    <svg
      viewBox="0 0 56 56"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        width="56"
        height="56"
        rx="12"
        fill={bg}
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="1.5"
      />
      <path d="M16 12H23.5V44H16V12Z" fill="#F4F5F7" />
      <path d="M35 12H44L29.5 28L25 23.2L35 12Z" fill="#C8FF00" />
      <path d="M27.5 29.5L32.8 24.5L44 44H35.2L27.5 29.5Z" fill="#F4F5F7" />
    </svg>
  );
}

export function Navbar({ cartCount, comboTierDiscount, onOpenCart }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState<string>('');
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });
  const [bumpKey, setBumpKey] = useState(0);
  const [impactKey, setImpactKey] = useState(0);
  const previousCount = useRef(cartCount);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const scrollProgress = useScrollProgress();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onImpact = () => setImpactKey((k) => k + 1);
    window.addEventListener('kx-bag-impact', onImpact);
    return () => window.removeEventListener('kx-bag-impact', onImpact);
  }, []);

  useEffect(() => {
    const ids = NAV_LINKS.map((link) => link.href.slice(1));
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveHref(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: [0, 0.2, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (cartCount > previousCount.current) {
      setBumpKey((k) => k + 1);
    }
    previousCount.current = cartCount;
  }, [cartCount]);

  const targetHref = hoveredHref ?? activeHref;

  useLayoutEffect(() => {
    const el = targetHref ? linkRefs.current[targetHref] : null;
    if (!el) {
      setPillStyle((prev) => ({ ...prev, opacity: 0 }));
      return;
    }
    setPillStyle({ left: el.offsetLeft, width: el.offsetWidth, opacity: 1 });
  }, [targetHref]);

  return (
    <header className="sticky top-0 z-40">
      {/* High-Impact Volt Utility Bar */}
      <div className="bg-[#C8FF00] text-[#0B0D10]">
        <div className="mx-auto flex h-8 max-w-[1280px] items-center justify-center gap-x-5 px-4 font-mono text-[10.5px] font-bold tracking-[0.08em] uppercase sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Zap className="h-3 w-3 fill-current" aria-hidden="true" />
            ARMA TU COMBO: 2 PROD −10% · 3 PROD −15%
          </span>
          <span className="hidden opacity-35 md:inline" aria-hidden="true">
            ·
          </span>
          <span className="hidden whitespace-nowrap md:inline">
            ENVÍO GRATIS RD DESDE RD$3,500
          </span>
          <span className="hidden opacity-35 lg:inline" aria-hidden="true">
            ·
          </span>
          <span className="hidden whitespace-nowrap lg:inline">
            1RA COMPRA −10%: KINETIX10
          </span>
        </div>
      </div>

      {/* Urban Asphalt Navbar */}
      <div
        className={`relative border-b transition-[background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? 'border-white/12 bg-[#0B0D10]/94 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.65)] backdrop-blur-md'
            : 'border-white/10 bg-[#0B0D10]'
        }`}
      >
        <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <a
            href="#inicio"
            className="group inline-flex items-center gap-2.5 text-[#F4F5F7]"
            aria-label="KINETIX — Inicio"
          >
            <KxMark
              variant="dark"
              className="h-9 w-9 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
            />
            <span className="kx-display text-[26px] tracking-[0.08em] text-[#F4F5F7]">
              KINETIX
            </span>
          </a>

          <nav
            aria-label="Navegación principal"
            onMouseLeave={() => setHoveredHref(null)}
            className="relative hidden items-center rounded-full border border-white/10 bg-[#151820] p-1 lg:flex"
          >
            <span
              aria-hidden="true"
              style={{
                transform: `translateX(${pillStyle.left}px)`,
                width: `${pillStyle.width}px`,
                opacity: pillStyle.opacity,
              }}
              className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-[#C8FF00] transition-[transform,width,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            {NAV_LINKS.map((link) => {
              const isCurrent = targetHref === link.href;
              return (
                <a
                  key={link.href}
                  ref={(el) => {
                    linkRefs.current[link.href] = el;
                  }}
                  href={link.href}
                  onMouseEnter={() => setHoveredHref(link.href)}
                  onFocus={() => setHoveredHref(link.href)}
                  className={`relative z-10 rounded-full px-4 py-1.5 font-mono text-[11.5px] font-semibold tracking-[0.05em] uppercase transition-colors duration-150 ${
                    isCurrent ? 'text-[#0B0D10]' : 'text-[#A6ACB8] hover:text-[#F4F5F7]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            {comboTierDiscount > 0 && (
              <span className="kx-scale-in hidden items-center gap-1 rounded-full border border-[#C8FF00]/40 bg-[#C8FF00]/12 px-3 py-1 font-mono text-[11px] font-bold text-[#C8FF00] sm:inline-flex">
                COMBO −{comboTierDiscount}% ACTIVO
              </span>
            )}

            <button
              key={impactKey}
              type="button"
              data-kx-bag-target="navbar"
              onClick={onOpenCart}
              aria-label={`Abrir bolsa con ${cartCount} productos`}
              className={`${
                impactKey > 0 ? 'kx-bag-hit' : ''
              } group inline-flex h-10 items-center gap-2.5 rounded-full bg-[#C8FF00] pr-2.5 pl-4 text-xs font-bold tracking-[0.04em] text-[#0B0D10] uppercase transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#D6FF38] active:scale-[0.95]`}
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bolsa</span>
              <span
                key={bumpKey}
                className={`${
                  bumpKey > 0 ? 'kx-pop' : ''
                } inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0B0D10] px-1.5 font-mono text-[11px] font-bold tabular-nums text-[#C8FF00]`}
              >
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#151820] text-[#F4F5F7] transition-transform duration-150 active:scale-[0.95] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* GPU Scroll Reading Progress Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] bg-white/[0.06]"
        >
          <div
            style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }}
            className="h-full w-full origin-left bg-[#C8FF00] will-change-transform"
          />
        </div>
      </div>

      {/* Smooth Mobile Menu Drawer */}
      <div
        className="kx-collapse border-b border-white/10 bg-[#0B0D10] lg:hidden"
        data-open={mobileMenuOpen}
      >
        <div>
          <nav
            aria-label="Navegación móvil"
            className="mx-auto flex max-w-[1280px] flex-col divide-y divide-white/10 px-4 py-2"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3.5 font-mono text-xs font-semibold tracking-[0.08em] text-[#F4F5F7] uppercase transition-colors hover:text-[#C8FF00]"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
