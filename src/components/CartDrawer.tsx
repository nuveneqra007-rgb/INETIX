import { useEffect, useMemo, useState } from 'react';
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
} from 'lucide-react';
import type { CartItem, CheckoutFormData, Product, ProductVariant } from '../types/store';
import {
  FREE_SHIPPING_THRESHOLD_DOP,
  STANDARD_SHIPPING_DOP,
  WHATSAPP_PHONE,
  formatDop,
} from '../utils/format';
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
    if (summary.qualifiesFreeShipping) return [];
    const inCart = new Set(items.map((item) => item.productId));
    const remaining = summary.remainingForFreeShipping;
    return upsellProducts
      .filter((product) => !inCart.has(product.id))
      .map((product) => {
        const sorted = [...product.variants].sort((a, b) => a.priceDop - b.priceDop);
        const variant = sorted.find((v) => v.priceDop >= remaining) ?? sorted[sorted.length - 1]!;
        return { product, variant, covers: variant.priceDop >= remaining };
      })
      .sort((a, b) =>
        a.covers === b.covers
          ? a.variant.priceDop - b.variant.priceDop
          : a.covers
            ? -1
            : 1
      )
      .slice(0, 2);
  }, [items, upsellProducts, summary.qualifiesFreeShipping, summary.remainingForFreeShipping]);

  if (!rendered) return null;

  return (
    <div
      className={`${closing ? 'kx-fade-out' : 'kx-fade-in'} fixed inset-0 z-50 flex justify-end bg-[#161513]/60 backdrop-blur-xs`}
      role="dialog"
      aria-modal="true"
      aria-label="Bolsa de compras KINETIX"
      onClick={onClose}
    >
      <div
        className={`${closing ? 'kx-slide-out-right' : 'kx-slide-in-right'} flex h-full w-full max-w-[460px] flex-col border-l border-[#E4DFD4] bg-[#FFFFFF] shadow-2xl`}
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E4DFD4] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#B85A34]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#161513]">
              {checkoutMode === 'confirmed'
                ? 'Pedido confirmado'
                : checkoutMode === 'form'
                  ? 'Datos de entrega en RD'
                  : 'Tu bolsa'}
            </h2>
            {checkoutMode !== 'confirmed' && (
              <span className="font-mono text-xs tabular-nums text-[#57534E]">
                ({summary.totalUnits})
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E4DFD4] text-[#161513] transition-colors hover:bg-[#F5F2EB]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        {items.length > 0 && checkoutMode !== 'confirmed' && (
          <div className="border-b border-[#E4DFD4] bg-[#F5F2EB] px-5 py-3.5 sm:px-6">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#161513]">
                <Truck className="h-3.5 w-3.5 text-[#B85A34]" aria-hidden="true" />
                {summary.qualifiesFreeShipping ? (
                  <span className="text-[#B85A34]">Envío gratis desbloqueado en RD</span>
                ) : (
                  <span>
                    Te faltan{' '}
                    <strong className="font-mono tabular-nums">
                      {formatDop(summary.remainingForFreeShipping)}
                    </strong>{' '}
                    para envío gratis
                  </span>
                )}
              </span>
              <span className="font-mono text-[11px] tabular-nums text-[#57534E]">
                {summary.shippingProgress}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={summary.shippingProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progreso hacia envío gratis desde RD$3,500"
              className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#DDD7CB]"
            >
              <div
                style={{ width: `${summary.shippingProgress}%` }}
                className="h-full rounded-full bg-[#B85A34] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
            </div>
          </div>
        )}

        {/* Drawer Main Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {checkoutMode === 'confirmed' && confirmedOrder ? (
            <div className="py-6">
              <div className="flex items-center gap-3 text-[#B85A34]">
                <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-mono text-xs tabular-nums">
                    Pedido {confirmedOrder.orderNumber}
                  </p>
                  <h3 className="text-lg font-bold text-[#161513]">
                    Solicitud registrada con éxito
                  </h3>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#57534E]">
                Registramos tu entrega para{' '}
                <strong className="text-[#161513]">{formData.fullName}</strong> en{' '}
                <strong className="text-[#161513]">{formData.city}</strong>. Envía tu referencia por
                WhatsApp para coordinar la hora exacta de despacho.
              </p>

              <dl className="mt-6 divide-y divide-[#E4DFD4] border-y border-[#E4DFD4] text-sm">
                <div className="flex justify-between py-3">
                  <dt className="text-[#57534E]">Número de orden</dt>
                  <dd className="font-mono font-semibold tabular-nums text-[#161513]">
                    {confirmedOrder.orderNumber}
                  </dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-[#57534E]">Modalidad de pago</dt>
                  <dd className="text-[#161513]">{confirmedOrder.paymentLabel}</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-[#57534E]">Total confirmado</dt>
                  <dd className="font-mono font-bold tabular-nums text-[#B85A34]">
                    {formatDop(confirmedOrder.totalDop)}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 space-y-3">
                <a
                  href={confirmedOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#B85A34] px-5 text-sm font-semibold text-[#F5F2EB] transition-colors hover:bg-[#9E4A28]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Enviar confirmación por WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutMode('cart');
                    setConfirmedOrder(null);
                    onClose();
                  }}
                  className="flex h-11 w-full items-center justify-center rounded-full border border-[#E4DFD4] text-sm font-medium text-[#161513] hover:bg-[#F5F2EB]"
                >
                  Seguir explorando
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="h-8 w-8 text-[#8C877E]" aria-hidden="true" />
              <p className="mt-4 text-base font-semibold text-[#161513]">Tu bolsa está vacía</p>
              <p className="mt-1.5 max-w-[28ch] text-sm text-[#57534E]">
                Agrega una creatina o elige un combo para ahorrar hasta 15% y activar envío gratis.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <a
                  href="#catalogo"
                  onClick={onClose}
                  className="inline-flex h-10 items-center rounded-full bg-[#B85A34] px-5 text-xs font-semibold text-[#F5F2EB] hover:bg-[#9E4A28]"
                >
                  Ver catálogo
                </a>
                <a
                  href="#stack"
                  onClick={onClose}
                  className="inline-flex h-10 items-center rounded-full border border-[#DDD7CB] px-5 text-xs font-semibold text-[#161513] hover:bg-[#F5F2EB]"
                >
                  Ver combos −15%
                </a>
              </div>
            </div>
          ) : checkoutMode === 'form' ? (
            <form id="kinetix-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <button
                type="button"
                onClick={() => setCheckoutMode('cart')}
                className="text-xs font-medium text-[#B85A34] underline underline-offset-4"
              >
                Volver a tu bolsa
              </button>

              <div>
                <label htmlFor="checkout-name" className="block text-xs font-medium text-[#161513]">
                  Nombre completo *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Ej. Rafael Mendoza"
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#E4DFD4] bg-[#FFFFFF] px-3 text-sm text-[#161513] focus:border-[#B85A34] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block text-xs font-medium text-[#161513]">
                  Teléfono / WhatsApp (RD) *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Ej. 809-555-0192"
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#E4DFD4] bg-[#FFFFFF] px-3 font-mono text-sm text-[#161513] focus:border-[#B85A34] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="checkout-city" className="block text-xs font-medium text-[#161513]">
                  Ciudad / Provincia
                </label>
                <select
                  id="checkout-city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#E4DFD4] bg-[#FFFFFF] px-3 text-sm text-[#161513] focus:border-[#B85A34] focus:outline-none"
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
                  className="block text-xs font-medium text-[#161513]"
                >
                  Sector y dirección de entrega *
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Ej. Piantini, Calle Roberto Pastoriza #112, Apt 4B"
                  className="mt-1.5 w-full rounded-lg border border-[#E4DFD4] bg-[#FFFFFF] p-3 text-sm text-[#161513] focus:border-[#B85A34] focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-[#161513]">Método de pago</span>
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
                      className={`h-10 rounded-lg border text-xs font-semibold transition-colors ${
                        formData.paymentMethod === method.id
                          ? 'border-[#B85A34] bg-[#B85A34]/10 text-[#B85A34]'
                          : 'border-[#E4DFD4] text-[#57534E] hover:text-[#161513]'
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
            <ul className="divide-y divide-[#ECE7DC]">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                  <ProductVisual
                    src={item.image}
                    alt={item.name}
                    label={item.name}
                    sizeLabel={item.sizeLabel}
                    className="h-20 w-20 shrink-0 rounded-xl border border-[#ECE7DC] bg-[#F5F2EB] p-1"
                    imageClassName="!object-contain"
                  />

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold leading-snug text-[#161513]">
                          {item.name}
                        </p>
                        <p className="mt-0.5 font-mono text-xs tabular-nums text-[#57534E]">
                          {item.sizeLabel} · {item.flavor}
                        </p>
                        {item.isSubscription && (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#B85A34]/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#B85A34]">
                            <RefreshCw className="h-2.5 w-2.5" aria-hidden="true" />
                            Mensual −15%
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Eliminar ${item.name}`}
                        className="p-1 text-[#8C877E] transition-colors hover:text-[#161513]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-full border border-[#E4DFD4]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, -1)}
                          aria-label={`Disminuir cantidad de ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#161513] hover:bg-[#F5F2EB]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums text-[#161513]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, 1)}
                          aria-label={`Aumentar cantidad de ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#161513] hover:bg-[#F5F2EB]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="font-mono text-sm font-semibold tabular-nums text-[#161513]">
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
              className="mt-5 rounded-xl border border-[#E4DFD4] bg-[#F5F2EB] p-3.5"
            >
              <label
                htmlFor="kinetix-coupon"
                className="flex items-center gap-1.5 font-mono text-[10.5px] font-medium tracking-[0.06em] text-[#57534E] uppercase"
              >
                <Tag className="h-3 w-3 text-[#B85A34]" aria-hidden="true" />
                Código promocional (Primera compra: KINETIX10)
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="kinetix-coupon"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="KINETIX10"
                  className="h-9 flex-1 rounded-full border border-[#DDD7CB] bg-[#FFFFFF] px-3.5 font-mono text-xs text-[#161513] uppercase placeholder:text-[#8C877E] focus:border-[#B85A34] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-9 rounded-full bg-[#161513] px-4 text-xs font-semibold text-[#F5F2EB] transition-colors hover:bg-[#B85A34] active:scale-[0.97]"
                >
                  Aplicar
                </button>
              </div>
              {couponApplied && (
                <p className="mt-1.5 font-mono text-[11px] font-medium text-[#B85A34]">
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

          {/* 1-Click Free-Shipping Upsell */}
          {checkoutMode === 'cart' && items.length > 0 && upsellSuggestions.length > 0 && (
            <section
              aria-label="Completa tu envío gratis"
              className="mt-5 rounded-xl border border-[#B85A34]/25 bg-[#B85A34]/[0.05] p-4"
            >
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#B85A34]">
                <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                Completa tu envío gratis con 1 clic
              </p>
              <ul className="mt-3 space-y-2.5">
                {upsellSuggestions.map(({ product, variant, covers }) => (
                  <li key={product.id} className="flex items-center gap-3">
                    <ProductVisual
                      src={product.image}
                      alt={product.name}
                      label={product.name}
                      sizeLabel={variant.sizeLabel}
                      className="h-12 w-12 shrink-0 rounded-lg border border-[#ECE7DC] bg-[#F5F2EB] p-0.5"
                      imageClassName="!object-contain"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#161513]">
                        {product.name}
                      </p>
                      <p className="font-mono text-[11px] tabular-nums text-[#57534E]">
                        {variant.sizeLabel} · {formatDop(variant.priceDop)}
                        {covers ? ' · desbloquea envío' : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onAddUpsell(product, variant, product.flavors[0] ?? 'Sin Sabor')
                      }
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-[#161513] px-3 text-xs font-semibold text-[#F5F2EB] transition-colors hover:bg-[#B85A34] active:scale-[0.97]"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      Añadir
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Sticky Footer Totals & CTAs */}
        {items.length > 0 && checkoutMode !== 'confirmed' && (
          <div className="border-t border-[#E4DFD4] bg-[#F5F2EB] px-5 py-5 sm:px-6">
            <dl className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-[#57534E]">
                <dt>Subtotal</dt>
                <dd className="font-mono tabular-nums">{formatDop(summary.subtotalDop)}</dd>
              </div>
              {summary.stackDiscountDop > 0 && (
                <div className="flex justify-between text-[#B85A34]">
                  <dt>Descuento Combo (−{Math.round(summary.stackRate * 100)}%)</dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    −{formatDop(summary.stackDiscountDop)}
                  </dd>
                </div>
              )}
              {summary.couponDiscountDop > 0 && (
                <div className="flex justify-between text-[#B85A34]">
                  <dt>Cupón KINETIX10 (−10%)</dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    −{formatDop(summary.couponDiscountDop)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between text-[#57534E]">
                <dt>Envío en RD</dt>
                <dd className="font-mono tabular-nums">
                  {summary.shippingDop === 0 ? 'Gratis' : formatDop(summary.shippingDop)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-[#DDD7CB] pt-2.5">
                <dt className="font-semibold text-[#161513]">Total estimado</dt>
                <dd className="font-mono text-lg font-bold tabular-nums text-[#161513]">
                  {formatDop(summary.finalTotalDop)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 space-y-2.5">
              {checkoutMode === 'form' ? (
                <button
                  type="submit"
                  form="kinetix-checkout-form"
                  className="flex h-11 w-full items-center justify-center rounded-full bg-[#161513] px-4 text-sm font-semibold text-[#F5F2EB] transition-all duration-150 hover:bg-[#2A2825] active:scale-[0.98]"
                >
                  Confirmar pedido ({formatDop(summary.finalTotalDop)})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCheckoutMode('form')}
                  className="flex h-11 w-full items-center justify-center rounded-full border border-[#161513] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#161513] transition-all duration-150 hover:bg-[#161513] hover:text-[#F5F2EB] active:scale-[0.98]"
                >
                  Checkout rápido (Contra entrega / Transferencia)
                </button>
              )}

              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#B85A34] px-4 text-sm font-semibold text-[#F5F2EB] transition-all duration-150 hover:bg-[#9E4A28] active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Finalizar pedido por WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
