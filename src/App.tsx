import { useEffect, useMemo, useState } from 'react';
import { Flame, ShoppingBag, Zap } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { LegalModal } from './components/LegalModal';
import { Navbar } from './components/Navbar';
import { ObjectivesSection } from './components/ObjectivesSection';
import { ReviewsAndFaq } from './components/ReviewsAndFaq';
import { StackBuilder } from './components/StackBuilder';
import { parseLegalHash, type LegalDocId } from './data/legal';
import { FAQ_ITEMS, PRODUCTS } from './data/products';
import type { CartItem, CatalogFilter, Product, ProductVariant } from './types/store';
import { formatDop } from './utils/format';
import { useAnimatedNumber } from './utils/motion';

const CART_STORAGE_KEY = 'kinetix_cart_v3';

function loadInitialCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CartItem).key === 'string' &&
        typeof (item as CartItem).quantity === 'number' &&
        (item as CartItem).quantity > 0
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocId | null>(() =>
    typeof window !== 'undefined' ? parseLegalHash(window.location.hash) : null
  );
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>('Todos');
  const [dockHitKey, setDockHitKey] = useState(0);

  useEffect(() => {
    const syncLegalFromHash = () => {
      const parsed = parseLegalHash(window.location.hash);
      if (parsed) {
        setActiveLegalDoc(parsed);
      }
    };
    window.addEventListener('hashchange', syncLegalFromHash);
    return () => window.removeEventListener('hashchange', syncLegalFromHash);
  }, []);

  const handleOpenLegal = (doc: LegalDocId) => {
    setActiveLegalDoc(doc);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${doc}`);
    }
  };

  const handleCloseLegal = () => {
    setActiveLegalDoc(null);
    if (typeof window !== 'undefined' && parseLegalHash(window.location.hash)) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [cartItems]);

  useEffect(() => {
    const onImpact = () => setDockHitKey((k) => k + 1);
    window.addEventListener('kx-bag-impact', onImpact);
    return () => window.removeEventListener('kx-bag-impact', onImpact);
  }, []);

  const flagshipCreatine = useMemo(
    () => PRODUCTS.find((product) => product.isFlagship) ?? PRODUCTS[0]!,
    []
  );

  const comboStats = useMemo(() => {
    const totalUnits = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const distinctProducts = new Set(cartItems.map((item) => item.productId)).size;
    const hasStack = cartItems.some((item) => item.fromStack);
    const subtotal = cartItems.reduce((sum, item) => sum + item.unitPriceDop * item.quantity, 0);

    let discountPct = 0;
    if (distinctProducts >= 3 || (hasStack && totalUnits >= 3)) {
      discountPct = 15;
    } else if (distinctProducts === 2 || (hasStack && totalUnits >= 2)) {
      discountPct = 10;
    }

    const totalAfterDiscount = subtotal - Math.round((subtotal * discountPct) / 100);
    return { totalUnits, distinctProducts, discountPct, totalAfterDiscount };
  }, [cartItems]);

  const animDockTotal = useAnimatedNumber(comboStats.totalAfterDiscount, 220);

  const upsertCartItems = (
    entries: {
      product: Product;
      variant: ProductVariant;
      flavor: string;
      fromStack?: boolean;
      isSubscription?: boolean;
    }[],
    openDrawerAfter = false
  ) => {
    setCartItems((prev) => {
      const next = [...prev];
      for (const entry of entries) {
        const subSuffix = entry.isSubscription ? '__sub' : '';
        const key = `${entry.product.id}__${entry.variant.id}__${entry.flavor}${subSuffix}`;
        const unitPriceDop = entry.isSubscription
          ? Math.round(entry.variant.priceDop * 0.85)
          : entry.variant.priceDop;
        const existingIdx = next.findIndex((item) => item.key === key);
        if (existingIdx >= 0) {
          const current = next[existingIdx]!;
          next[existingIdx] = {
            ...current,
            quantity: current.quantity + 1,
            fromStack: current.fromStack || entry.fromStack,
          };
        } else {
          next.push({
            key,
            productId: entry.product.id,
            variantId: entry.variant.id,
            name: entry.product.name,
            category: entry.product.category,
            sizeLabel: entry.variant.sizeLabel,
            flavor: entry.flavor,
            unitPriceDop,
            quantity: 1,
            image: entry.variant.image ?? entry.product.image,
            fromStack: entry.fromStack,
            isSubscription: entry.isSubscription,
          });
        }
      }
      return next;
    });

    if (openDrawerAfter) {
      setIsCartOpen(true);
    }
  };

  const handleAddSingleProduct = (
    product: Product,
    variant: ProductVariant,
    flavor: string,
    isSubscription = false
  ) => {
    upsertCartItems([{ product, variant, flavor, isSubscription }], false);
  };

  const handleAddStackBundle = (
    items: { product: Product; variant: ProductVariant; flavor: string }[]
  ) => {
    upsertCartItems(
      items.map((item) => ({ ...item, fromStack: true })),
      true
    );
  };

  const handleSelectObjective = (filter: CatalogFilter) => {
    setCatalogFilter(filter);
    const catalogEl = document.getElementById('catalogo');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  return (
    <div className="min-h-screen bg-[#F1F2F4] text-[#0B0D10]">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-[#C8FF00] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:text-[#0B0D10] focus:uppercase"
      >
        Saltar al contenido
      </a>

      <Navbar
        cartCount={comboStats.totalUnits}
        comboTierDiscount={comboStats.discountPct}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main id="contenido-principal">
        <Hero flagshipProduct={flagshipCreatine} onAddToCart={handleAddSingleProduct} />

        <ObjectivesSection onSelectGoal={handleSelectObjective} />

        <CatalogSection
          products={PRODUCTS}
          cartItems={cartItems}
          activeFilter={catalogFilter}
          onFilterChange={setCatalogFilter}
          onOpenCart={() => setIsCartOpen(true)}
          onAddToCart={handleAddSingleProduct}
        />

        <StackBuilder products={PRODUCTS} onAddStackToCart={handleAddStackBundle} />

        <ReviewsAndFaq faqItems={FAQ_ITEMS} />
      </main>

      <Footer onOpenLegal={handleOpenLegal} />

      <LegalModal
        activeDoc={activeLegalDoc}
        onSelectDoc={handleOpenLegal}
        onClose={handleCloseLegal}
      />

      {/* Live Floating Urban Combo Dock (safe-area aware on notched iPhones & Android) */}
      {comboStats.totalUnits > 0 && !isCartOpen && !activeLegalDoc && (
        <div
          style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
          className="kx-scale-in pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 sm:px-4"
        >
          <button
            key={dockHitKey}
            type="button"
            data-kx-bag-target="dock"
            onClick={() => setIsCartOpen(true)}
            className={`${
              dockHitKey > 0 ? 'kx-bag-hit' : ''
            } pointer-events-auto flex max-w-full items-center gap-2.5 rounded-full border border-[#C8FF00]/45 bg-[#0B0D10]/95 py-2 pr-2.5 pl-3.5 text-[#F4F5F7] shadow-[0_20px_50px_rgba(0,0,0,0.55)] backdrop-blur-md transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] sm:gap-3 sm:py-2.5 sm:pr-3 sm:pl-4`}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C8FF00] text-[#0B0D10]">
              {comboStats.discountPct >= 15 ? (
                <Flame className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              ) : (
                <Zap className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              )}
            </span>
            <div className="text-left">
              <p className="font-mono text-[10.5px] font-bold tracking-[0.06em] text-[#C8FF00] uppercase">
                {comboStats.discountPct === 0 && 'SUMA 1 MÁS PARA COMBO −10%'}
                {comboStats.discountPct === 10 && 'COMBO −10% ACTIVO · SUMA 1 MÁS PARA −15%'}
                {comboStats.discountPct >= 15 && 'COMBO MÁXIMO −15% ACTIVO'}
              </p>
              <p className="font-mono text-xs font-bold tabular-nums text-[#F4F5F7]">
                {comboStats.totalUnits} prod · {formatDop(Math.round(animDockTotal))}
              </p>
            </div>
            <span className="ml-1 inline-flex h-8 items-center gap-1.5 rounded-full bg-[#C8FF00] px-3.5 font-mono text-[11px] font-bold text-[#0B0D10] uppercase">
              <ShoppingBag className="h-3 w-3" aria-hidden="true" />
              Abrir
            </span>
          </button>
        </div>
      )}

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        upsellProducts={PRODUCTS}
        onAddUpsell={(product, variant, flavor) =>
          upsertCartItems([{ product, variant, flavor }], false)
        }
      />
    </div>
  );
}
