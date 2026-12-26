import { useEffect, useMemo, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { CreatineCalculator } from './components/CreatineCalculator';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { ObjectivesSection } from './components/ObjectivesSection';
import { ReviewsAndFaq } from './components/ReviewsAndFaq';
import { ScienceSection } from './components/ScienceSection';
import { StackBuilder } from './components/StackBuilder';
import { FAQ_ITEMS, LAB_CERTIFICATES, PRODUCTS, REVIEWS } from './data/products';
import type { CartItem, CatalogFilter, Product, ProductVariant } from './types/store';

const CART_STORAGE_KEY = 'kinetix_cart_v2';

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
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>('Todos');

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [cartItems]);

  const flagshipCreatine = useMemo(
    () => PRODUCTS.find((product) => product.isFlagship) ?? PRODUCTS[0]!,
    []
  );

  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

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

  const handleAddRecommendedCreatine = (
    product: Product,
    variant: ProductVariant,
    flavor: string
  ) => {
    upsertCartItems([{ product, variant, flavor }], true);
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
    <div className="min-h-screen bg-[#F5F2EB] text-[#161513]">
      <Navbar
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main>
        <Hero
          flagshipProduct={flagshipCreatine}
          onAddToCart={handleAddSingleProduct}
        />

        <ObjectivesSection onSelectGoal={handleSelectObjective} />

        <CatalogSection
          products={PRODUCTS}
          activeFilter={catalogFilter}
          onFilterChange={setCatalogFilter}
          onAddToCart={handleAddSingleProduct}
        />

        <StackBuilder
          products={PRODUCTS}
          onAddStackToCart={handleAddStackBundle}
        />

        <CreatineCalculator
          creatineProduct={flagshipCreatine}
          onAddRecommended={handleAddRecommendedCreatine}
        />

        <ScienceSection certificates={LAB_CERTIFICATES} />

        <ReviewsAndFaq reviews={REVIEWS} faqItems={FAQ_ITEMS} />
      </main>

      <Footer />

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
