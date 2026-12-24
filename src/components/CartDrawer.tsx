import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type { CartItem, CheckoutFormData } from '../types/store';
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
}: CartDrawerProps) {
  const [checkoutMode, setCheckoutMode] = useState<'cart' | 'form' | 'confirmed'>('cart');
  const [formData, setFormData] = useState<CheckoutFormData>(INITIAL_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    totalDop: number;
    paymentLabel: string;
    whatsappUrl: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const summary = useMemo(() => {
    const subtotalDop = items.reduce(
      (sum, item) => sum + item.unitPriceDop * item.quantity,
      0
    );
    const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
    const distinctProducts = new Set(items.map((item) => item.productId)).size;
    const hasStackItems = items.some((item) => item.fromStack);

    // Automatic stack discount: -10% with 2 distinct products/stack, -15% with 3+
    let discountRate = 0;
    if (distinctProducts >= 3 || (hasStackItems && totalUnits >= 3)) {
      discountRate = 0.15;
    } else if (distinctProducts === 2 || (hasStackItems && totalUnits >= 2)) {
      discountRate = 0.1;
    }

    const discountDop = Math.round(subtotalDop * discountRate);
    const discountedSubtotal = subtotalDop - discountDop;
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
      discountRate,
      discountDop,
      discountedSubtotal,
      qualifiesFreeShipping,
      shippingDop,
      finalTotalDop,
      remainingForFreeShipping,
      shippingProgress,
    };
  }, [items]);

  const buildWhatsAppUrl = (orderCode?: string): string => {
    const lines: string[] = [
      'Hola KINETIX LABS, quiero confirmar mi pedido:',
      ...(orderCode ? [`Referencia web: ${orderCode}`] : []),
      '',
      ...items.map(
        (item) =>
          `- ${item.quantity}x ${item.name} (${item.sizeLabel}, ${item.flavor}) — ${formatDop(
            item.unitPriceDop * item.quantity
          )}`
      ),
      '',
      `Subtotal: ${formatDop(summary.subtotalDop)}`,
    ];

    if (summary.discountDop > 0) {
      lines.push(
        `Descuento Stack (-${Math.round(summary.discountRate * 100)}%): -${formatDop(
          summary.discountDop
        )}`
      );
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
    setCheckoutMode('confirmed');
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111214]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras Kinetix Labs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-[460px] flex-col border-l border-[#E4E4DF] bg-[#FFFFFF]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E4E4DF] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#111214]">
              {checkoutMode === 'confirmed'
                ? 'Pedido confirmado'
                : checkoutMode === 'form'
                  ? 'Datos de entrega en RD'
                  : 'Tu carrito'}
            </h2>
            {checkoutMode !== 'confirmed' && (
              <span className="font-mono text-xs tabular-nums text-[#52555A]">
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
            aria-label="Cerrar carrito"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E4E4DF] text-[#111214] hover:bg-[#F6F6F3]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        {items.length > 0 && checkoutMode !== 'confirmed' && (
          <div className="border-b border-[#E4E4DF] bg-[#F6F6F3] px-5 py-3.5 sm:px-6">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#111214]">
                <Truck className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                {summary.qualifiesFreeShipping ? (
                  <span className="text-[#0F766E]">
                    Envío gratis desbloqueado en República Dominicana
                  </span>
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
              <span className="font-mono text-[11px] tabular-nums text-[#52555A]">
                {summary.shippingProgress}%
              </span>
            </div>
            <progress
              value={summary.shippingProgress}
              max={100}
              aria-label="Progreso hacia envío gratis desde RD$3,500"
              className="mt-2 block h-1.5 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-[#0F766E] [&::-webkit-progress-bar]:bg-[#E4E4DF] [&::-webkit-progress-value]:bg-[#0F766E] [&::-webkit-progress-value]:transition-all [&::-webkit-progress-value]:duration-200"
            />
          </div>
        )}

        {/* Drawer Main Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {checkoutMode === 'confirmed' && confirmedOrder ? (
            <div className="py-6">
              <div className="flex items-center gap-3 text-[#0F766E]">
                <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-mono text-xs tabular-nums">
                    Pedido {confirmedOrder.orderNumber}
                  </p>
                  <h3 className="text-lg font-bold text-[#111214]">
                    Solicitud registrada con éxito
                  </h3>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#52555A]">
                Hemos registrado los detalles de entrega para{' '}
                <strong className="text-[#111214]">{formData.fullName}</strong> en{' '}
                <strong className="text-[#111214]">{formData.city}</strong>. Envía tu referencia
                por WhatsApp para coordinar la hora exacta de despacho.
              </p>

              <dl className="mt-6 divide-y divide-[#E4E4DF] border-y border-[#E4E4DF] text-sm">
                <div className="flex justify-between py-3">
                  <dt className="text-[#52555A]">Número de orden</dt>
                  <dd className="font-mono font-semibold tabular-nums text-[#111214]">
                    {confirmedOrder.orderNumber}
                  </dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-[#52555A]">Modalidad de pago</dt>
                  <dd className="text-[#111214]">{confirmedOrder.paymentLabel}</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-[#52555A]">Total confirmado</dt>
                  <dd className="font-mono font-bold tabular-nums text-[#0F766E]">
                    {formatDop(confirmedOrder.totalDop)}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 space-y-3">
                <a
                  href={confirmedOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#0F766E] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0C625B]"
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
                  className="flex h-11 w-full items-center justify-center rounded-md border border-[#E4E4DF] text-sm font-medium text-[#111214] hover:bg-[#F6F6F3]"
                >
                  Seguir explorando el catálogo
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="h-8 w-8 text-[#A3A8B2]" aria-hidden="true" />
              <p className="mt-4 text-base font-semibold text-[#111214]">
                Tu carrito está vacío
              </p>
              <p className="mt-1.5 max-w-[28ch] text-sm text-[#52555A]">
                Agrega una creatina o arma tu stack de 2 a 3 pasos para activar hasta 15% de
                descuento automático.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <a
                  href="#catalogo"
                  onClick={onClose}
                  className="inline-flex h-10 items-center rounded-md bg-[#0F766E] px-4 text-xs font-semibold text-white hover:bg-[#0C625B]"
                >
                  Ver catálogo
                </a>
                <a
                  href="#stack"
                  onClick={onClose}
                  className="inline-flex h-10 items-center rounded-md border border-[#E4E4DF] px-4 text-xs font-semibold text-[#111214] hover:bg-[#F6F6F3]"
                >
                  Armar mi Stack
                </a>
              </div>
            </div>
          ) : checkoutMode === 'form' ? (
            <form id="kinetix-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <button
                type="button"
                onClick={() => setCheckoutMode('cart')}
                className="text-xs font-medium text-[#0F766E] underline underline-offset-4"
              >
                Volver al resumen del carrito
              </button>

              <div>
                <label htmlFor="checkout-name" className="block text-xs font-medium text-[#111214]">
                  Nombre completo *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Ej. Rafael Mendoza"
                  className="mt-1.5 h-10 w-full rounded-md border border-[#E4E4DF] bg-[#FFFFFF] px-3 text-sm text-[#111214] focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block text-xs font-medium text-[#111214]">
                  Teléfono / WhatsApp (RD) *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Ej. 809-555-0192"
                  className="mt-1.5 h-10 w-full rounded-md border border-[#E4E4DF] bg-[#FFFFFF] px-3 font-mono text-sm text-[#111214] focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="checkout-city" className="block text-xs font-medium text-[#111214]">
                  Ciudad / Provincia
                </label>
                <select
                  id="checkout-city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="mt-1.5 h-10 w-full rounded-md border border-[#E4E4DF] bg-[#FFFFFF] px-3 text-sm text-[#111214] focus:border-[#0F766E] focus:outline-none"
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
                  className="block text-xs font-medium text-[#111214]"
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
                  className="mt-1.5 w-full rounded-md border border-[#E4E4DF] bg-[#FFFFFF] p-3 text-sm text-[#111214] focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-[#111214]">Método de pago</span>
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
                      className={`h-10 rounded-md border text-xs font-semibold transition-colors ${
                        formData.paymentMethod === method.id
                          ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E]'
                          : 'border-[#E4E4DF] text-[#52555A] hover:text-[#111214]'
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
            <ul className="divide-y divide-[#E4E4DF]">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                  <ProductVisual
                    src={item.image}
                    alt={item.name}
                    label={item.name}
                    sizeLabel={item.sizeLabel}
                    className="h-20 w-20 shrink-0 rounded-md border border-[#E4E4DF]"
                  />

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold leading-snug text-[#111214]">
                          {item.name}
                        </p>
                        <p className="mt-0.5 font-mono text-xs tabular-nums text-[#52555A]">
                          {item.sizeLabel} · {item.flavor}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Eliminar ${item.name}`}
                        className="p-1 text-[#52555A] transition-colors hover:text-[#111214]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded border border-[#E4E4DF]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, -1)}
                          aria-label={`Disminuir cantidad de ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#111214] hover:bg-[#F6F6F3]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums text-[#111214]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, 1)}
                          aria-label={`Aumentar cantidad de ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#111214] hover:bg-[#F6F6F3]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="font-mono text-sm font-semibold tabular-nums text-[#111214]">
                        {formatDop(item.unitPriceDop * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Sticky Footer Totals & CTAs */}
        {items.length > 0 && checkoutMode !== 'confirmed' && (
          <div className="border-t border-[#E4E4DF] bg-[#F6F6F3] px-5 py-5 sm:px-6">
            <dl className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-[#52555A]">
                <dt>Subtotal</dt>
                <dd className="font-mono tabular-nums">{formatDop(summary.subtotalDop)}</dd>
              </div>
              {summary.discountDop > 0 && (
                <div className="flex justify-between text-[#0F766E]">
                  <dt>
                    Descuento Stack automático (-{Math.round(summary.discountRate * 100)}%)
                  </dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    -{formatDop(summary.discountDop)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between text-[#52555A]">
                <dt>Envío en RD</dt>
                <dd className="font-mono tabular-nums">
                  {summary.shippingDop === 0 ? 'Gratis' : formatDop(summary.shippingDop)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-[#E4E4DF] pt-2.5">
                <dt className="font-semibold text-[#111214]">Total estimado</dt>
                <dd className="font-mono text-lg font-bold tabular-nums text-[#111214]">
                  {formatDop(summary.finalTotalDop)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 space-y-2.5">
              {checkoutMode === 'form' ? (
                <button
                  type="submit"
                  form="kinetix-checkout-form"
                  className="flex h-11 w-full items-center justify-center rounded-md bg-[#111214] px-4 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#23262C] active:scale-[0.98]"
                >
                  Confirmar pedido ({formatDop(summary.finalTotalDop)})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCheckoutMode('form')}
                  className="flex h-11 w-full items-center justify-center rounded-md border border-[#111214] bg-white px-4 text-sm font-semibold text-[#111214] transition-all duration-150 hover:bg-[#111214] hover:text-white active:scale-[0.98]"
                >
                  Checkout rápido (Contra entrega / Transferencia)
                </button>
              )}

              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#0F766E] px-4 text-sm font-semibold text-white transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#0C625B] active:scale-[0.98]"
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
