import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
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

/** Logo A — Corte Cinético K */
export function KxMark({
  className = '',
  variant = 'dark',
}: {
  className?: string;
  variant?: 'dark' | 'light';
}) {
  const bg = variant === 'dark' ? '#14171E' : '#0B0D10';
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
  const [activeHref, setActiveHref] = useState<string>('#objetivos');
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [dotStyle, setDotStyle] = useState<{ left: number; opacity: number }>({
    left: 0,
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
      setDotStyle((prev) => ({ ...prev, opacity: 0 }));
      return;
    }
    setDotStyle({ left: el.offsetLeft + el.offsetWidth / 2, opacity: 1 });
  }, [targetHref]);

  return (
    <header className="sticky top-0 z-40">
      {/* Subtle Flagship Dark Utility Bar (refined contrast, zero loud neon strip) */}
      <div className="border-b border-white/[0.06] bg-[#080A0D] text-[#8D94A2]">
        <div className="mx-auto flex h-8 max-w-[1280px] items-center justify-center gap-x-5 px-3 font-mono text-[10.5px] tracking-[0.06em] uppercase sm:px-6 lg:px-8">
          <span className="truncate whitespace-nowrap">
            ARMA TU COMBO: 2 PROD <strong className="font-semibold text-[#F4F5F7]">−10%</strong> ·
            3 PROD <strong className="font-semibold text-[#F4F5F7]">−15%</strong>
          </span>
          <span className="hidden opacity-30 md:inline" aria-hidden="true">
            ·
          </span>
          <span className="hidden whitespace-nowrap md:inline">
            ENVÍO GRATIS RD DESDE <strong className="font-semibold text-[#F4F5F7]">RD$3,500</strong>
          </span>
          <span className="hidden opacity-30 lg:inline" aria-hidden="true">
            ·
          </span>
          <span className="hidden whitespace-nowrap lg:inline">
            1RA COMPRA −10%: <strong className="font-semibold text-[#F4F5F7]">KINETIX10</strong>
          </span>
        </div>
      </div>

      {/* Flagship Minimal Dark Navbar */}
      <div
        className={`relative border-b transition-[background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? 'border-white/[0.1] bg-[#080A0D]/92 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.7)] backdrop-blur-md'
            : 'border-white/[0.07] bg-[#080A0D]'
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
              className="h-8 w-8 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
            />
            <span className="text-[17px] font-extrabold tracking-[0.14em] text-[#F4F5F7] uppercase">
              KINETIX
            </span>
          </a>

          {/* Clean Unboxed Navigation with Sliding Kinetic Volt Dot */}
          <nav
            aria-label="Navegación principal"
            onMouseLeave={() => setHoveredHref(null)}
            className="relative hidden items-center gap-1 lg:flex"
          >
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
                  className={`relative px-4 py-2 text-[13.5px] font-medium tracking-[-0.01em] transition-colors duration-150 ${
                    isCurrent ? 'text-[#F4F5F7]' : 'text-[#8D94A2] hover:text-[#F4F5F7]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <span
              aria-hidden="true"
              style={{
                transform: `translate3d(${dotStyle.left - 2.5}px, 0, 0)`,
                opacity: dotStyle.opacity,
              }}
              className="pointer-events-none absolute -bottom-0.5 left-0 h-[5px] w-[5px] rounded-full bg-[#C8FF00] transition-[transform,opacity] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
          </nav>

          <div className="flex items-center gap-2.5">
            {comboTierDiscount > 0 && (
              <span className="kx-scale-in hidden items-center gap-1 rounded-full border border-[#C8FF00]/35 bg-[#C8FF00]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#C8FF00] sm:inline-flex">
                Combo −{comboTierDiscount}%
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
              } group inline-flex h-10 items-center gap-2.5 rounded-full border border-white/14 bg-white/[0.04] pr-2.5 pl-4 text-xs font-medium text-[#F4F5F7] transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/28 hover:bg-white/[0.08] active:scale-[0.95]`}
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#A6ACB8]" aria-hidden="true" />
              <span>Bolsa</span>
              <span
                key={bumpKey}
                className={`${
                  bumpKey > 0 ? 'kx-pop' : ''
                } inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-bold tabular-nums transition-colors ${
                  cartCount > 0
                    ? 'bg-[#C8FF00] text-[#0B0D10]'
                    : 'bg-white/10 text-[#D5D9E2]'
                }`}
              >
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/14 bg-white/[0.04] text-[#F4F5F7] transition-transform duration-150 active:scale-[0.95] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* GPU Scroll Reading Progress Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] bg-transparent"
        >
          <div
            style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }}
            className="h-full w-full origin-left bg-[#C8FF00] will-change-transform"
          />
        </div>
      </div>

      {/* Smooth Mobile Menu Drawer */}
      <div
        className="kx-collapse border-b border-white/10 bg-[#080A0D] lg:hidden"
        data-open={mobileMenuOpen}
      >
        <div>
          <nav
            aria-label="Navegación móvil"
            className="mx-auto flex max-w-[1280px] flex-col divide-y divide-white/[0.08] px-4 py-2"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3.5 text-sm font-medium text-[#F4F5F7] transition-colors hover:text-[#C8FF00]"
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
