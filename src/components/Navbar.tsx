import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#catalogo', label: 'Catálogo' },
  { href: '#calculadora', label: 'Calculadora' },
  { href: '#stack', label: 'Stack' },
  { href: '#ciencia', label: 'Ciencia' },
  { href: '#resenas', label: 'Reseñas' },
] as const;

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E4DF] bg-[#F6F6F3]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#inicio"
          className="text-base font-bold tracking-[0.14em] text-[#111214] whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-75"
        >
          KINETIX LABS
        </a>

        {/* Zone 2: 5 concise single-line anchor links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52555A]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors duration-150 hover:border-[#0F766E] hover:text-[#111214]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action (Cart) + mobile menu toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Abrir carrito (${cartCount} productos)`}
            className="inline-flex h-10 items-center gap-2.5 rounded-md bg-[#111214] px-4 text-sm font-medium text-[#F6F6F3] whitespace-nowrap shrink-0 transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#23262C] active:scale-[0.98]"
          >
            <ShoppingBag className="h-4 w-4 text-[#2DD4BF]" aria-hidden="true" />
            <span>Carrito</span>
            <span className="font-mono text-xs font-semibold tabular-nums text-[#2DD4BF]">
              ({cartCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú de navegación'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E4E4DF] bg-white text-[#111214] md:hidden active:scale-[0.98]"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navegación móvil"
          className="border-t border-[#E4E4DF] bg-[#FFFFFF] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#E4E4DF]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 text-sm font-medium text-[#111214] transition-colors hover:text-[#0F766E]"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
