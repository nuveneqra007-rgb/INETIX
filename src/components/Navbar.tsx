import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#objetivos', label: 'Objetivos' },
  { href: '#catalogo', label: 'Catálogo' },
  { href: '#stack', label: 'Combos −15%' },
  { href: '#calculadora', label: 'Dosis' },
  { href: '#ciencia', label: 'Ciencia & COA' },
  { href: '#resenas', label: 'Reseñas' },
] as const;

/** Logo A — Corte Cinético K (Paleta 01: Carbón #161513 + Caliza #F5F2EB + Cobre Oxidado #B85A34) */
export function KxMark({
  className = '',
  variant = 'dark',
}: {
  className?: string;
  variant?: 'dark' | 'light';
}) {
  const bg = variant === 'dark' ? '#161513' : '#F5F2EB';
  const ink = variant === 'dark' ? '#F5F2EB' : '#161513';
  return (
    <svg
      viewBox="0 0 56 56"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="56" height="56" rx="12" fill={bg} />
      <path d="M16 12H23.5V44H16V12Z" fill={ink} />
      <path d="M35 12H44L29.5 28L25 23.2L35 12Z" fill="#B85A34" />
      <path d="M27.5 29.5L32.8 24.5L44 44H35.2L27.5 29.5Z" fill={ink} />
    </svg>
  );
}

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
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
  const previousCount = useRef(cartCount);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
      if (window.scrollY < 260) setActiveHref('');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const sections = NAV_LINKS.map((link) => document.querySelector(link.href)).filter(
      (node): node is Element => node !== null
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && window.scrollY >= 260) {
            setActiveHref(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: '-32% 0px -56% 0px' }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (cartCount > previousCount.current) setBumpKey((key) => key + 1);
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
      {/* Utility Trust Bar (One Nutrition + MFM Store RD) */}
      <div className="bg-[#161513] text-[#F5F2EB]">
        <div className="mx-auto flex h-9 max-w-[1280px] items-center justify-center gap-x-6 px-4 font-mono text-[10.5px] tracking-[0.08em] uppercase sm:px-6 lg:px-8">
          <span className="whitespace-nowrap">Envío gratis en RD desde RD$3,500</span>
          <span className="hidden text-[#B85A34] md:inline" aria-hidden="true">
            ·
          </span>
          <span className="hidden whitespace-nowrap text-[#E8C5B0] md:inline">
            10% primera compra: KINETIX10
          </span>
          <span className="hidden text-[#B85A34] lg:inline" aria-hidden="true">
            ·
          </span>
          <span className="hidden whitespace-nowrap text-[#A8A29E] lg:inline">
            100% original · Lote auditado ISO/IEC 17025
          </span>
        </div>
      </div>

      {/* Main Limestone Editorial Navbar */}
      <div
        className={`border-b transition-[background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? 'border-[#DDD7CB] bg-[#F5F2EB]/94 shadow-[0_10px_28px_-20px_rgba(22,21,19,0.28)] backdrop-blur-md'
            : 'border-[#E4DFD4] bg-[#F5F2EB]'
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <a
            href="#inicio"
            className="group inline-flex shrink-0 items-center gap-3 text-[#161513]"
            aria-label="KINETIX — inicio"
          >
            <KxMark className="h-9 w-9 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] group-active:scale-95" />
            <span className="text-[18px] font-bold tracking-[0.2em] whitespace-nowrap">
              KINETIX
            </span>
          </a>

          <nav
            aria-label="Navegación principal"
            onMouseLeave={() => setHoveredHref(null)}
            className="relative hidden items-center rounded-full border border-[#E4DFD4] bg-[#EFECE3]/85 p-1 text-[13px] font-medium md:flex"
          >
            <span
              aria-hidden="true"
              style={{
                transform: `translateX(${pillStyle.left}px)`,
                width: `${pillStyle.width}px`,
                opacity: pillStyle.opacity,
              }}
              className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-[#FFFFFF] shadow-[0_1px_3px_rgba(22,21,19,0.08)] transition-[transform,width,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            {NAV_LINKS.map((link) => {
              const active = activeHref === link.href;
              return (
                <a
                  key={link.href}
                  ref={(el) => {
                    linkRefs.current[link.href] = el;
                  }}
                  href={link.href}
                  onMouseEnter={() => setHoveredHref(link.href)}
                  aria-current={active ? 'true' : undefined}
                  className={`relative z-10 whitespace-nowrap rounded-full px-3.5 py-1.5 transition-colors duration-150 ${
                    active || hoveredHref === link.href ? 'text-[#161513]' : 'text-[#57534E]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Abrir bolsa (${cartCount} productos)`}
              className="group inline-flex h-10 items-center gap-2.5 rounded-full bg-[#161513] pr-3.5 pl-4 text-[13px] font-medium text-[#F5F2EB] whitespace-nowrap transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#B85A34] active:scale-[0.97]"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bolsa</span>
              <span
                key={bumpKey}
                className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-semibold tabular-nums ${
                  cartCount > 0
                    ? 'bg-[#B85A34] text-[#FFFFFF] group-hover:bg-[#161513]'
                    : 'bg-white/15 text-[#F5F2EB]'
                } ${bumpKey > 0 ? 'kx-pop' : ''}`}
              >
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DDD7CB] bg-[#FFFFFF] text-[#161513] transition-transform duration-150 active:scale-95 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="kx-collapse md:hidden" data-open={mobileMenuOpen}>
          <div>
            <nav
              aria-label="Navegación móvil"
              className="border-t border-[#E4DFD4] bg-[#F5F2EB] px-4 py-2"
            >
              <div className="flex flex-col divide-y divide-[#E4DFD4]">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-3.5 text-sm font-medium text-[#161513] transition-colors hover:text-[#B85A34]"
                  >
                    <span>{link.label}</span>
                    <span className="font-mono text-xs text-[#78716C]">→</span>
                  </a>
                ))}
              </div>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
