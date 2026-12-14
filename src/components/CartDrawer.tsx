import React, { useEffect, useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  BEAN_OPTIONS,
  FREE_DELIVERY_THRESHOLD,
  MILK_OPTIONS,
  STANDARD_DELIVERY_FEE,
} from '../data/menu';
import type {
  CartItem,
  CustomerDetails,
  DeliveryMethod,
  PaymentMethod,
} from '../types/cafe';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onPlaceOrder: (payload: {
    deliveryMethod: DeliveryMethod;
    paymentMethod: PaymentMethod;
    customer: CustomerDetails;
    promoCode: string;
    discount: number;
    deliveryFee: number;
    subtotal: number;
    total: number;
  }) => void;
}

function formatCustomizationSummary(item: CartItem): string {
  const parts: string[] = [];
  const c = item.customization;
  if (c.temperature) parts.push(c.temperature);
  if (c.beanId) {
    const bean = BEAN_OPTIONS.find((b) => b.id === c.beanId);
    if (bean) parts.push(bean.label);
  }
  if (c.milkId) {
    const milk = MILK_OPTIONS.find((m) => m.id === c.milkId);
    if (milk) parts.push(milk.label);
  }
  if (c.sweetness) parts.push(c.sweetness);
  if (c.extraShot) parts.push('เพิ่ม 1 ช็อต');
  if (c.warming) parts.push(c.warming);
  if (c.note) parts.push(`หมายเหตุ: ${c.note}`);
  return parts.join(' · ');
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('promptpay');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [customer, setCustomer] = useState<CustomerDetails>({
    name: '',
    phone: '',
    address: '',
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (items.length === 0) {
      setStep('cart');
    }
  }, [items.length]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discount = appliedPromo === 'FAH10' ? Math.round(subtotal * 0.1) : 0;
  const qualifiesFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee =
    deliveryMethod === 'pickup' || subtotal === 0 || qualifiesFreeDelivery
      ? 0
      : STANDARD_DELIVERY_FEE;
  const total = Math.max(0, subtotal - discount + deliveryFee);
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'FAH10') {
      setAppliedPromo('FAH10');
      setPromoError('');
    } else {
      setAppliedPromo(null);
      setPromoError('ไม่พบรหัสส่วนลดนี้ (ลองใช้รหัส FAH10 ลด 10%)');
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer.name.trim()) {
      setFormError('กรุณากรอกชื่อผู้รับ');
      return;
    }
    if (!/^[0-9\-\s]{9,15}$/.test(customer.phone.trim())) {
      setFormError('กรุณากรอกเบอร์โทรศัพท์ที่ติดต่อได้ (9–10 หลัก)');
      return;
    }
    if (deliveryMethod === 'delivery' && customer.address.trim().length < 8) {
      setFormError('กรุณากรอกที่อยู่จัดส่งโดยละเอียด');
      return;
    }
    setFormError('');
    onPlaceOrder({
      deliveryMethod,
      paymentMethod,
      customer: {
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        address:
          deliveryMethod === 'pickup'
            ? 'รับด้วยตนเองที่หน้าร้าน Fah Coffee สุขุมวิท 39'
            : customer.address.trim(),
      },
      promoCode: appliedPromo || '',
      discount,
      deliveryFee,
      subtotal,
      total,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="ตะกร้าสินค้าและการชำระเงิน"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {step === 'cart' ? 'ตะกร้าสินค้าของคุณ' : 'ยืนยันข้อมูลสั่งซื้อ'}
            </h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {items.reduce((acc, i) => acc + i.quantity, 0)} รายการในตะกร้า
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดตะกร้าสินค้า"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Delivery Progress Notice */}
        {items.length > 0 && deliveryMethod === 'delivery' && (
          <div className="border-b border-slate-200 bg-[#F8FAFC] px-5 py-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">
                {qualifiesFreeDelivery
                  ? 'ได้รับสิทธิ์จัดส่งฟรีแล้ว'
                  : `สั่งเพิ่มอีก ฿${remainingForFreeDelivery} เพื่อรับสิทธิ์ส่งฟรี`}
              </span>
              <span className="tabular-nums font-mono text-slate-500">
                ฿{subtotal} / ฿{FREE_DELIVERY_THRESHOLD}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-[#1D4ED8] transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100))}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Drawer Content */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              ตะกร้าสินค้ายังว่างอยู่
            </h3>
            <p className="mt-1.5 max-w-xs text-sm text-slate-500">
              เลือกกาแฟแก้วโปรดหรือขนมอบสดจากเตาเพื่อเริ่มต้นคำสั่งซื้อของคุณ
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 min-h-[42px] rounded-lg bg-[#0F172A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer"
            >
              เลือกดูเมนูเลย
            </button>
          </div>
        ) : step === 'cart' ? (
          <>
            <div className="flex-1 divide-y divide-slate-100 overflow-y-auto px-5 py-2">
              {items.map((item) => (
                <div key={item.cartItemId} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {item.menuItem.nameTh}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        {formatCustomizationSummary(item) || 'สูตรมาตรฐานของร้าน'}
                      </p>
                    </div>
                    <p className="tabular-nums text-sm font-semibold text-slate-900 shrink-0">
                      ฿{item.unitPrice * item.quantity}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-1 rounded-lg border border-slate-200 p-0.5">
                      <button
                        type="button"
                        aria-label="ลดจำนวน"
                        onClick={() => onUpdateQty(item.cartItemId, -1)}
                        className="flex h-8 w-8 items-center justify-center rounded text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="tabular-nums w-7 text-center text-xs font-semibold text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="เพิ่มจำนวน"
                        onClick={() => onUpdateQty(item.cartItemId, 1)}
                        className="flex h-8 w-8 items-center justify-center rounded text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.cartItemId)}
                      className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>ลบ</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Promo & Totals */}
            <div className="border-t border-slate-200 bg-[#F8FAFC] p-5 space-y-4">
              {/* Delivery Mode Toggle */}
              <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-200/70 p-1">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('delivery')}
                  className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    deliveryMethod === 'delivery'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  จัดส่งด่วน (Delivery)
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('pickup')}
                  className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    deliveryMethod === 'pickup'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  รับที่หน้าร้าน (Pick-up)
                </button>
              </div>

              {/* Promo Code */}
              <div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="โค้ดส่วนลด (เช่น FAH10)"
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                  >
                    ใช้โค้ด
                  </button>
                </div>
                {appliedPromo && (
                  <p className="mt-1.5 text-xs font-medium text-emerald-700">
                    ใช้โค้ด {appliedPromo} สำเร็จ (ลด 10%)
                  </p>
                )}
                {promoError && (
                  <p className="mt-1.5 text-xs text-rose-600">{promoError}</p>
                )}
              </div>

              {/* Breakdown */}
              <div className="space-y-1.5 border-t border-slate-200 pt-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>ยอดรวมสินค้า</span>
                  <span className="tabular-nums">฿{subtotal}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>ส่วนลด ({appliedPromo})</span>
                    <span className="tabular-nums">-฿{discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>
                    {deliveryMethod === 'pickup' ? 'รับที่ร้าน' : 'ค่าจัดส่ง'}
                  </span>
                  <span className="tabular-nums">
                    {deliveryFee === 0 ? 'ฟรี' : `฿${deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-semibold text-slate-900">
                  <span>ยอดสุทธิ</span>
                  <span className="tabular-nums font-mono">฿{total}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer"
              >
                <span>ดำเนินการสั่งซื้อ</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleCheckoutSubmit} className="flex flex-1 flex-col overflow-y-auto">
            <div className="flex-1 space-y-4 p-5">
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
              >
                ← กลับไปแก้ไขตะกร้าสินค้า
              </button>

              <div>
                <label className="block text-xs font-semibold text-slate-800">
                  ชื่อผู้รับ *
                </label>
                <input
                  type="text"
                  required
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  placeholder="เช่น คุณภัทรพล หรือ คุณฟ้า"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800">
                  เบอร์โทรศัพท์ติดต่อ *
                </label>
                <input
                  type="tel"
                  required
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  placeholder="08X-XXX-XXXX"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>

              {deliveryMethod === 'delivery' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-800">
                    ที่อยู่จัดส่ง *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={customer.address}
                    onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                    placeholder="บ้านเลขที่ อาคาร ซอย ถนน จุดสังเกต"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                  />
                </div>
              ) : (
                <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs leading-relaxed text-slate-700">
                  <p className="font-semibold text-slate-900">รับสินค้าที่สาขาสุขุมวิท 39</p>
                  <p className="mt-1">
                    ซอยพร้อมพงษ์ (สุขุมวิท 39) แขวงคลองตันเหนือ เขตวัฒนา กรุงเทพฯ · พร้อมรับใน ~15 นาที
                  </p>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-800">
                  วิธีชำระเงิน
                </label>
                <div className="mt-2 space-y-2">
                  {(
                    [
                      { id: 'promptpay', label: 'พร้อมเพย์ (PromptPay QR)', desc: 'สแกนจ่ายทันทีหลังยืนยันออเดอร์' },
                      { id: 'card', label: 'บัตรเครดิต / เดบิต', desc: 'Visa, Mastercard, JCB' },
                      { id: 'cod', label: 'ชำระเงินสดเมื่อรับสินค้า (COD)', desc: 'เตรียมเงินทอนสำหรับไรเดอร์หรือชำระที่เคาน์เตอร์' },
                    ] as const
                  ).map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`flex w-full items-start justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        paymentMethod === pm.id
                          ? 'border-[#1D4ED8] bg-[#1D4ED8]/5'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">{pm.label}</p>
                        <p className="text-xs text-slate-500">{pm.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {formError}
                </p>
              )}
            </div>

            <div className="border-t border-slate-200 bg-[#F8FAFC] p-5">
              <div className="mb-3 flex items-center justify-between text-sm font-semibold text-slate-900">
                <span>ยอดที่ต้องชำระ</span>
                <span className="tabular-nums font-mono text-base">฿{total}</span>
              </div>
              <button
                type="submit"
                className="flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#1D4ED8] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                ยืนยันคำสั่งซื้อ · ฿{total}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
