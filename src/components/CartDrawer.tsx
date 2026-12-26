import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import type { CartItem, CheckoutFormData, Product, ProductVariant } from '../types/store';
import {
  FREE_SHIPPING_THRESHOLD_DOP,
  STANDARD_SHIPPING_DOP,
  WHATSAPP_PHONE,
  formatDop,
} from '../utils/format';
import { useAnimatedNumber } from '../utils/motion';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  upsellProducts: Product[];
  onAddUpsell: (product: Product, variant: ProductVariant, flavor: string) => void;
}

const INITIAL_FORM: CheckoutFormData = {
  fullName: '',
  phone: '',
  city: 'Santo Domingo, DN',
  address: '',
  paymentMethod: 'contra_entrega',
  notes: '',
};

const RD_CITIES = [
  'Santo Domingo, DN',
  'Santo Domingo Este / Norte / Oeste',
  'Santiago de los Caballeros',
  'Punta Cana / Bávaro',
  'La Romana',
  'San Pedro de Macorís',
  'La Vega / San Francisco',
  'Puerto Plata',
  'Otra provincia (MetroPac / Caribe Tours)',
] as const;

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  upsellProducts,
  onAddUpsell,
}: CartDrawerProps) {
  const [checkoutMode, setCheckoutMode] = useState<'cart' | 'form' | 'confirmed'>('cart');
  const [formData, setFormData] = useState<CheckoutFormData>(INITIAL_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [removingKeys, setRemovingKeys] = useState<Record<string, boolean>>({});
  const [shipFlashKey, setShipFlashKey] = useState(0);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    totalDop: number;
    paymentLabel: string;
    whatsappUrl: string;
  } | null>(null);

  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setClosing(false);
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
    if (rendered) {
      setClosing(true);
      const timer = window.setTimeout(() => {
        setRendered(false);
        setClosing(false);
      }, 220);
      document.body.style.overflow = '';
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isOpen, rendered]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const summary = useMemo(() => {
    const subtotalDop = items.reduce((sum, item) => sum + item.unitPriceDop * item.quantity, 0);
    const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
    const distinctProducts = new Set(items.map((item) => item.productId)).size;
    const hasStackItems = items.some((item) => item.fromStack);

    let stackRate = 0;
    if (distinctProducts >= 3 || (hasStackItems && totalUnits >= 3)) {
      stackRate = 0.15;
    } else if (distinctProducts === 2 || (hasStackItems && totalUnits >= 2)) {
      stackRate = 0.1;
    }

    const stackDiscountDop = Math.round(subtotalDop * stackRate);
    const afterStack = subtotalDop - stackDiscountDop;
    const couponDiscountDop = couponApplied ? Math.round(afterStack * 0.1) : 0;
    const discountedSubtotal = afterStack - couponDiscountDop;
    const qualifiesFreeShipping =
      discountedSubtotal >= FREE_SHIPPING_THRESHOLD_DOP || items.length === 0;
    const shippingDop = qualifiesFreeShipping ? 0 : STANDARD_SHIPPING_DOP;
    const finalTotalDop = discountedSubtotal + shippingDop;
    const remainingForFreeShipping = Math.max(
      0,
      FREE_SHIPPING_THRESHOLD_DOP - discountedSubtotal
    );
    const shippingProgress = Math.min(
      100,
      Math.round((discountedSubtotal / FREE_SHIPPING_THRESHOLD_DOP) * 100)
    );

    return {
      subtotalDop,
      totalUnits,
      stackRate,
      stackDiscountDop,
      couponDiscountDop,
      discountedSubtotal,
      qualifiesFreeShipping,
      shippingDop,
      finalTotalDop,
      remainingForFreeShipping,
      shippingProgress,
    };
  }, [items, couponApplied]);

  const animFinalTotal = useAnimatedNumber(summary.finalTotalDop, 220);

  // Flash shipping bar once when crossing 100%
  const prevShipQualifiedRef = useRef(summary.qualifiesFreeShipping);
  useEffect(() => {
    if (items.length > 0 && summary.qualifiesFreeShipping && !prevShipQualifiedRef.current) {
      setShipFlashKey((k) => k + 1);
    }
    prevShipQualifiedRef.current = summary.qualifiesFreeShipping;
  }, [summary.qualifiesFreeShipping, items.length]);

  const handleSmoothRemove = (key: string) => {
    setRemovingKeys((prev) => ({ ...prev, [key]: true }));
    window.setTimeout(() => {
      onRemoveItem(key);
      setRemovingKeys((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }, 210);
  };

  const handleApplyCoupon = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (code === 'KINETIX10') {
      setCouponApplied(true);
      setCouponError(null);
    } else {
      setCouponApplied(false);
      setCouponError('Código no válido. Usa KINETIX10 para −10% en tu primera compra.');
    }
  };

  const buildWhatsAppUrl = (orderCode?: string): string => {
    const lines: string[] = [
      'Hola KINETIX, quiero confirmar mi pedido:',
      ...(orderCode ? [`Referencia web: ${orderCode}`] : []),
      '',
      ...items.map(
        (item) =>
          `- ${item.quantity}x ${item.name} (${item.sizeLabel}, ${item.flavor}${
            item.isSubscription ? ', Suscripción −15%' : ''
          }) — ${formatDop(item.unitPriceDop * item.quantity)}`
      ),
      '',
      `Subtotal: ${formatDop(summary.subtotalDop)}`,
    ];

    if (summary.stackDiscountDop > 0) {
      lines.push(
        `Descuento Combo (-${Math.round(summary.stackRate * 100)}%): -${formatDop(
          summary.stackDiscountDop
        )}`
      );
    }

    if (summary.couponDiscountDop > 0) {
      lines.push(`Cupón KINETIX10 (-10%): -${formatDop(summary.couponDiscountDop)}`);
    }

    lines.push(
      `Envío RD: ${summary.shippingDop === 0 ? 'Gratis' : formatDop(summary.shippingDop)}`,
      `Total a pagar: ${formatDop(summary.finalTotalDop)}`
    );

    if (formData.fullName.trim()) {
      lines.push(
        '',
        `Cliente: ${formData.fullName.trim()}`,
        `Teléfono: ${formData.phone.trim() || 'No indicado'}`,
        `Ciudad: ${formData.city}`,
        `Dirección: ${formData.address.trim() || 'A coordinar'}`,
        `Pago: ${
          formData.paymentMethod === 'contra_entrega'
            ? 'Pago contra entrega'
            : 'Transferencia bancaria (Popular / BHD / Banreservas)'
        }`
      );
    }

    return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const whatsappDirectUrl = buildWhatsAppUrl();

  const handleCheckoutSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formData.fullName.trim() || !formData.phone.trim() || !formData.address.trim()) {
      setFormError('Completa tu nombre, teléfono y dirección de entrega para confirmar.');
      return;
    }

    setFormError(null);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `KX-2026-${randomSuffix}`;
    const paymentLabel =
      formData.paymentMethod === 'contra_entrega'
        ? 'Pago contra entrega'
        : 'Transferencia bancaria';
    const orderWhatsappUrl = buildWhatsAppUrl(orderNumber);

    setConfirmedOrder({
      orderNumber,
      totalDop: summary.finalTotalDop,
      paymentLabel,
      whatsappUrl: orderWhatsappUrl,
    });
    onClearCart();
    setCouponApplied(false);
    setCouponInput('');
    setCheckoutMode('confirmed');
  };

  const upsellSuggestions = useMemo(() => {
    if (summary.qualifiesFreeShipping && summary.stackRate >= 0.15) return [];
    const inCart = new Set(items.map((item) => item.productId));
    const remaining = summary.remainingForFreeShipping;
    return upsellProducts
      .filter((product) => !inCart.has(product.id))
      .map((product) => {
        const sorted = [...product.variants].sort((a, b) => a.priceDop - b.priceDop);
        const variant = sorted.find((v) => v.priceDop >= remaining) ?? sorted[0]!;
        return { product, variant };
      })
      .slice(0, 2);
  }, [
    items,
    upsellProducts,
    summary.qualifiesFreeShipping,
    summary.remainingForFreeShipping,
    summary.stackRate,
  ]);

  if (!rendered) return null;

  return (
    <div
      className={`${closing ? 'kx-fade-out' : 'kx-fade-in'} fixed inset-0 z-50 flex justify-end bg-[#0B0D10]/70 backdrop-blur-xs`}
      role="dialog"
      aria-modal="true"
      aria-label="Bolsa de compras KINETIX"
      onClick={onClose}
    >
      <div
        className={`${closing ? 'kx-slide-out-right' : 'kx-slide-in-right'} flex h-[100dvh] w-full max-w-[460px] flex-col border-l border-[#DFE2E8] bg-[#FFFFFF] shadow-2xl`}
        onClick={(event) => event.stopPropagation()}
      >
        {/* Urban Dark Drawer Header */}
        <div className="flex items-center justify-between bg-[#0B0D10] px-5 py-4 text-[#F4F5F7] sm:px-6">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#C8FF00]" aria-hidden="true" />
            <h2 className="text-base font-bold tracking-[-0.02em]">
              {checkoutMode === 'confirmed'
                ? 'Pedido confirmado'
                : checkoutMode === 'form'
                  ? 'Datos de entrega en RD'
                  : 'Tu bolsa'}
            </h2>
            {checkoutMode !== 'confirmed' && (
              <span className="rounded-full bg-[#C8FF00] px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[#0B0D10]">
                {summary.totalUnits}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              if (checkoutMode === 'confirmed') {
                setCheckoutMode('cart');
                setConfirmedOrder(null);
              }
              onClose();
            }}
            aria-label="Cerrar bolsa"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#F4F5F7] transition-colors hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Shipping + Combo Progress Bar */}
        {items.length > 0 && checkoutMode !== 'confirmed' && (
          <div className="relative overflow-hidden border-b border-[#DFE2E8] bg-[#14171F] px-5 py-3.5 text-[#F4F5F7] sm:px-6">
            {shipFlashKey > 0 && (
              <div
                key={shipFlashKey}
                aria-hidden="true"
                className="kx-volt-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#C8FF00]/35 to-transparent"
              />
            )}
            <div className="relative z-10 flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Truck className="h-3.5 w-3.5 text-[#C8FF00]" aria-hidden="true" />
                {summary.qualifiesFreeShipping ? (
                  <span className="text-[#C8FF00]">Envío gratis desbloqueado en RD</span>
                ) : (
                  <span>
                    Te faltan{' '}
                    <strong className="font-mono text-[#C8FF00] tabular-nums">
                      {formatDop(summary.remainingForFreeShipping)}
                    </strong>{' '}
                    para envío gratis
                  </span>
                )}
              </span>
              <span className="font-mono text-[11px] font-bold tabular-nums text-[#C8FF00]">
                {summary.shippingProgress}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={summary.shippingProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progreso hacia envío gratis desde RD$3,500"
              className="relative z-10 mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10"
            >
              <div
                style={{ width: `${summary.shippingProgress}%` }}
                className="h-full rounded-full bg-[#C8FF00] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
            </div>
          </div>
        )}

        {/* Drawer Main Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {checkoutMode === 'confirmed' && confirmedOrder ? (
            <div className="py-6">
              <div className="flex items-center gap-3 text-[#0B0D10]">
                <CheckCircle2 className="h-7 w-7 shrink-0 text-[#FF441F]" aria-hidden="true" />
                <div>
                  <p className="font-mono text-xs font-bold tabular-nums text-[#FF441F]">
                    ORDEN {confirmedOrder.orderNumber}
                  </p>
                  <h3 className="text-lg font-bold text-[#0B0D10]">Pedido registrado con éxito</h3>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#555B66]">
                Registramos tu entrega para{' '}
                <strong className="text-[#0B0D10]">{formData.fullName}</strong> en{' '}
                <strong className="text-[#0B0D10]">{formData.city}</strong>. Envía tu confirmación
                por WhatsApp para despachar tu orden hoy mismo.
              </p>

              <dl className="mt-6 divide-y divide-[#ECEDF1] border-y border-[#ECEDF1] text-sm">
                <div className="flex justify-between py-3">
                  <dt className="text-[#555B66]">Número de orden</dt>
                  <dd className="font-mono font-bold tabular-nums text-[#0B0D10]">
                    {confirmedOrder.orderNumber}
                  </dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-[#555B66]">Pago</dt>
                  <dd className="font-medium text-[#0B0D10]">{confirmedOrder.paymentLabel}</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-[#555B66]">Total confirmado</dt>
                  <dd className="font-mono font-bold tabular-nums text-[#FF441F]">
                    {formatDop(confirmedOrder.totalDop)}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 space-y-3">
                <a
                  href={confirmedOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="kx-sheen flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#C8FF00] px-5 font-mono text-xs font-bold text-[#0B0D10] uppercase hover:bg-[#D8FF42]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Confirmar despacho por WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutMode('cart');
                    setConfirmedOrder(null);
                    onClose();
                  }}
                  className="flex h-11 w-full items-center justify-center rounded-full border border-[#DFE2E8] text-sm font-semibold text-[#0B0D10] hover:bg-[#F1F2F4]"
                >
                  Seguir viendo productos
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="h-10 w-10 text-[#8D94A2]" aria-hidden="true" />
              <p className="kx-display mt-4 text-3xl text-[#0B0D10]">TU BOLSA ESTÁ VACÍA</p>
              <p className="mt-1.5 max-w-[28ch] text-sm text-[#555B66]">
                Combina 2 productos para −10% o 3 productos para −15% automático + envío gratis.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <a
                  href="#catalogo"
                  onClick={onClose}
                  className="inline-flex h-10 items-center rounded-full bg-[#0B0D10] px-5 font-mono text-xs font-bold text-[#C8FF00] uppercase hover:bg-[#1E222B]"
                >
                  Ver catálogo
                </a>
                <a
                  href="#stack"
                  onClick={onClose}
                  className="inline-flex h-10 items-center rounded-full bg-[#C8FF00] px-5 font-mono text-xs font-bold text-[#0B0D10] uppercase hover:bg-[#D8FF42]"
                >
                  Combos −15%
                </a>
              </div>
            </div>
          ) : checkoutMode === 'form' ? (
            <form id="kinetix-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <button
                type="button"
                onClick={() => setCheckoutMode('cart')}
                className="font-mono text-xs font-bold text-[#FF441F] uppercase underline underline-offset-4"
              >
                ← Volver a tu bolsa
              </button>

              <div>
                <label htmlFor="checkout-name" className="block text-xs font-bold text-[#0B0D10]">
                  Nombre completo *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Ej. Rafael Mendoza"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DFE2E8] bg-[#FFFFFF] px-3 text-base text-[#0B0D10] focus:border-[#0B0D10] focus:outline-none sm:h-10 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block text-xs font-bold text-[#0B0D10]">
                  Teléfono / WhatsApp (RD) *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Ej. 809-555-0192"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DFE2E8] bg-[#FFFFFF] px-3 font-mono text-base text-[#0B0D10] focus:border-[#0B0D10] focus:outline-none sm:h-10 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="checkout-city" className="block text-xs font-bold text-[#0B0D10]">
                  Ciudad / Provincia
                </label>
                <select
                  id="checkout-city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DFE2E8] bg-[#FFFFFF] px-3 text-base text-[#0B0D10] focus:border-[#0B0D10] focus:outline-none sm:h-10 sm:text-sm"
                >
                  {RD_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-bold text-[#0B0D10]"
                >
                  Sector y dirección de entrega *
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  autoComplete="street-address"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Ej. Piantini, Calle Roberto Pastoriza #112, Apt 4B"
                  className="mt-1.5 w-full rounded-lg border border-[#DFE2E8] bg-[#FFFFFF] p-3 text-base text-[#0B0D10] focus:border-[#0B0D10] focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <span className="block text-xs font-bold text-[#0B0D10]">Método de pago</span>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'contra_entrega', label: 'Contra entrega' },
                      { id: 'transferencia', label: 'Transferencia RD' },
                    ] as const
                  ).map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, paymentMethod: method.id })}
                      className={`h-10 rounded-lg border text-xs font-bold transition-colors ${
                        formData.paymentMethod === method.id
                          ? 'border-[#0B0D10] bg-[#0B0D10] text-[#C8FF00]'
                          : 'border-[#DFE2E8] text-[#555B66] hover:text-[#0B0D10]'
                      }`}
                    >
                      {method.label}
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <p className="text-xs font-medium text-red-700" role="alert">
                  {formError}
                </p>
              )}
            </form>
          ) : (
            <ul className="divide-y divide-[#ECEDF1]">
              {items.map((item, idx) => (
                <li
                  key={item.key}
                  style={{ ['--kx-stagger' as string]: `${Math.min(idx, 6) * 35}ms` }}
                  className={`kx-row-enter flex max-h-[160px] gap-4 py-4 first:pt-0 ${
                    removingKeys[item.key] ? 'kx-row-exit' : ''
                  }`}
                >
                  <ProductVisual
                    src={item.image}
                    alt={item.name}
                    label={item.name}
                    sizeLabel={item.sizeLabel}
                    className="h-20 w-20 shrink-0 rounded-xl border border-[#ECEDF1] bg-[#F4F5F7] p-1.5"
                  />

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold leading-snug text-[#0B0D10]">{item.name}</p>
                        <p className="mt-0.5 font-mono text-xs tabular-nums text-[#555B66]">
                          {item.sizeLabel} · {item.flavor}
                        </p>
                        {item.isSubscription && (
                          <span className="mt-1 inline-flex items-center gap-1 rounded bg-[#0B0D10] px-2 py-0.5 font-mono text-[10px] font-bold text-[#C8FF00]">
                            <RefreshCw className="h-2.5 w-2.5" aria-hidden="true" />
                            MENSUAL −15%
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSmoothRemove(item.key)}
                        aria-label={`Eliminar ${item.name}`}
                        className="p-1 text-[#8D94A2] transition-colors hover:text-[#FF441F]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-full border border-[#DFE2E8]">
                        <button
                          type="button"
                          onClick={() =>
                            item.quantity === 1
                              ? handleSmoothRemove(item.key)
                              : onUpdateQuantity(item.key, -1)
                          }
                          aria-label={`Disminuir cantidad de ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#0B0D10] transition-colors hover:bg-[#F1F2F4] active:scale-[0.9]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span
                          key={item.quantity}
                          className="kx-pop w-8 text-center font-mono text-xs font-bold tabular-nums text-[#0B0D10]"
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, 1)}
                          aria-label={`Aumentar cantidad de ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#0B0D10] transition-colors hover:bg-[#F1F2F4] active:scale-[0.9]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="font-mono text-sm font-bold tabular-nums text-[#0B0D10]">
                        {formatDop(item.unitPriceDop * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* First-Purchase Coupon KINETIX10 */}
          {checkoutMode === 'cart' && items.length > 0 && (
            <form
              onSubmit={handleApplyCoupon}
              className="mt-5 rounded-xl border border-[#DFE2E8] bg-[#F4F5F7] p-3.5"
            >
              <label
                htmlFor="kinetix-coupon"
                className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold tracking-[0.06em] text-[#0B0D10] uppercase"
              >
                <Tag className="h-3 w-3 text-[#FF441F]" aria-hidden="true" />
                Cupón 1ra compra: KINETIX10 (−10%)
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="kinetix-coupon"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="KINETIX10"
                  className="h-10 min-w-0 flex-1 rounded-full border border-[#DFE2E8] bg-[#FFFFFF] px-3.5 font-mono text-base font-bold text-[#0B0D10] uppercase placeholder:text-[#8D94A2] focus:border-[#0B0D10] focus:outline-none sm:h-9 sm:text-xs"
                />
                <button
                  type="submit"
                  className="h-9 rounded-full bg-[#0B0D10] px-4 font-mono text-xs font-bold text-[#C8FF00] uppercase transition-colors hover:bg-[#1E222B] active:scale-[0.96]"
                >
                  Aplicar
                </button>
              </div>
              {couponApplied && (
                <p className="kx-fade-in mt-1.5 font-mono text-[11px] font-bold text-[#FF441F]">
                  Cupón KINETIX10 activo (−10% aplicado).
                </p>
              )}
              {couponError && (
                <p className="mt-1.5 text-[11px] text-red-700" role="alert">
                  {couponError}
                </p>
              )}
            </form>
          )}

          {/* 1-Click Combo / Free-Shipping Upsell */}
          {checkoutMode === 'cart' && items.length > 0 && upsellSuggestions.length > 0 && (
            <section
              aria-label="Completa tu combo"
              className="mt-5 rounded-xl border border-[#0B0D10] bg-[#0B0D10] p-4 text-[#F4F5F7]"
            >
              <p className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#C8FF00] uppercase">
                <Zap className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                {summary.stackRate < 0.15
                  ? 'Suma 1 producto más y sube tu descuento de combo'
                  : 'Completa tu envío gratis con 1 clic'}
              </p>
              <ul className="mt-3 space-y-2.5">
                {upsellSuggestions.map(({ product, variant }) => (
                  <li key={product.id} className="flex items-center gap-3">
                    <ProductVisual
                      src={product.image}
                      alt={product.name}
                      label={product.name}
                      sizeLabel={variant.sizeLabel}
                      className="h-12 w-12 shrink-0 rounded-lg bg-[#F4F5F7] p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#F4F5F7]">{product.name}</p>
                      <p className="font-mono text-[11px] tabular-nums text-[#A6ACB8]">
                        {variant.sizeLabel} · {formatDop(variant.priceDop)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onAddUpsell(product, variant, product.flavors[0] ?? 'Sin Sabor')
                      }
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-[#C8FF00] px-3 font-mono text-xs font-bold text-[#0B0D10] uppercase transition-colors hover:bg-[#D8FF42] active:scale-[0.95]"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      Sumar
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Sticky Footer Totals & CTAs (safe-area aware on iPhone/Android) */}
        {items.length > 0 && checkoutMode !== 'confirmed' && (
          <div
            style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
            className="border-t border-[#DFE2E8] bg-[#F4F5F7] px-5 pt-4 sm:px-6 sm:pt-5"
          >
            <dl className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-[#555B66]">
                <dt>Subtotal</dt>
                <dd className="font-mono tabular-nums">{formatDop(summary.subtotalDop)}</dd>
              </div>
              {summary.stackDiscountDop > 0 && (
                <div className="flex justify-between font-bold text-[#FF441F]">
                  <dt>Descuento Combo (−{Math.round(summary.stackRate * 100)}%)</dt>
                  <dd className="font-mono tabular-nums">−{formatDop(summary.stackDiscountDop)}</dd>
                </div>
              )}
              {summary.couponDiscountDop > 0 && (
                <div className="flex justify-between font-bold text-[#FF441F]">
                  <dt>Cupón KINETIX10 (−10%)</dt>
                  <dd className="font-mono tabular-nums">−{formatDop(summary.couponDiscountDop)}</dd>
                </div>
              )}
              <div className="flex justify-between text-[#555B66]">
                <dt>Envío en RD</dt>
                <dd className="font-mono font-semibold tabular-nums text-[#0B0D10]">
                  {summary.shippingDop === 0 ? 'Gratis' : formatDop(summary.shippingDop)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-[#DFE2E8] pt-2.5">
                <dt className="font-bold text-[#0B0D10]">Total a pagar</dt>
                <dd className="font-mono text-xl font-bold tabular-nums text-[#0B0D10]">
                  {formatDop(Math.round(animFinalTotal))}
                </dd>
              </div>
            </dl>

            <div className="mt-4 space-y-2.5">
              {checkoutMode === 'form' ? (
                <button
                  type="submit"
                  form="kinetix-checkout-form"
                  className="flex h-11 w-full items-center justify-center rounded-full bg-[#0B0D10] px-4 font-mono text-xs font-bold text-[#C8FF00] uppercase transition-all duration-150 hover:bg-[#1E222B] active:scale-[0.98]"
                >
                  Confirmar pedido ({formatDop(summary.finalTotalDop)})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCheckoutMode('form')}
                  className="flex h-11 w-full items-center justify-center rounded-full border border-[#0B0D10] bg-[#FFFFFF] px-4 font-mono text-xs font-bold text-[#0B0D10] uppercase transition-all duration-150 hover:bg-[#0B0D10] hover:text-[#F4F5F7] active:scale-[0.98]"
                >
                  Checkout rápido (Contra entrega / Transferencia)
                </button>
              )}

              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="kx-sheen flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#C8FF00] px-4 font-mono text-xs font-bold text-[#0B0D10] uppercase hover:bg-[#D8FF42] active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Pedir directo por WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
