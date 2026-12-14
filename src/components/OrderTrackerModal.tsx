import React, { useEffect } from 'react';
import { CheckCircle2, Clock, Coffee, PackageCheck, Truck, X } from 'lucide-react';
import type { Order, OrderStatus } from '../types/cafe';

interface OrderTrackerModalProps {
  isOpen: boolean;
  orders: Order[];
  activeOrderNumber: string | null;
  onSelectOrder: (orderNumber: string) => void;
  onAdvanceStatus: (orderNumber: string) => void;
  onClose: () => void;
}

const STATUS_STEPS: {
  key: OrderStatus;
  label: string;
  description: string;
  Icon: React.FC<{ className?: string }>;
}[] = [
  {
    key: 'confirmed',
    label: 'ยืนยันคำสั่งซื้อ',
    description: 'รับออเดอร์เข้าสู่ระบบบาริสต้าและครัวเบเกอรี่แล้ว',
    Icon: CheckCircle2,
  },
  {
    key: 'preparing',
    label: 'กำลังชงและจัดเตรียม',
    description: 'บาริสต้ากำลังสกัดกาแฟสดและอุ่นขนมตามคำขอของคุณ',
    Icon: Coffee,
  },
  {
    key: 'ready',
    label: 'กำลังจัดส่ง / พร้อมรับ',
    description: 'บรรจุกล่องรักษาอุณหภูมิเรียบร้อย พร้อมส่งถึงมือคุณ',
    Icon: Truck,
  },
  {
    key: 'completed',
    label: 'ส่งมอบสำเร็จ',
    description: 'ขอให้มีความสุขกับกาแฟและขนมจาก Fah Coffee',
    Icon: PackageCheck,
  },
];

const PAYMENT_LABELS: Record<Order['paymentMethod'], string> = {
  promptpay: 'พร้อมเพย์ (PromptPay QR)',
  card: 'บัตรเครดิต / เดบิต',
  cod: 'เงินสดเมื่อรับสินค้า (COD)',
};

export const OrderTrackerModal: React.FC<OrderTrackerModalProps> = ({
  isOpen,
  orders,
  activeOrderNumber,
  onSelectOrder,
  onAdvanceStatus,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentOrder =
    orders.find((o) => o.orderNumber === activeOrderNumber) || orders[0] || null;

  const currentStepIndex = currentOrder
    ? STATUS_STEPS.findIndex((s) => s.key === currentOrder.status)
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="ติดตามสถานะคำสั่งซื้อ"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              ติดตามสถานะคำสั่งซื้อ
            </h2>
            <p className="text-xs text-slate-500">
              อัปเดตสถานะการชงและการจัดส่งแบบเรียลไทม์
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างติดตามคำสั่งซื้อ"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!currentOrder ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Clock className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              ยังไม่มีคำสั่งซื้อในขณะนี้
            </h3>
            <p className="mt-1.5 max-w-sm text-sm text-slate-500">
              เมื่อคุณยืนยันการสั่งซื้อกาแฟหรือขนม หมายเลขคำสั่งซื้อและใบเสร็จจะแสดงที่นี่ทันที
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 min-h-[42px] rounded-lg bg-[#0F172A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer"
            >
              เลือกสั่งเมนู
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Order Selector if multiple orders exist */}
            {orders.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {orders.map((order) => (
                  <button
                    key={order.orderNumber}
                    type="button"
                    onClick={() => onSelectOrder(order.orderNumber)}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      order.orderNumber === currentOrder.orderNumber
                        ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    #{order.orderNumber}
                  </button>
                ))}
              </div>
            )}

            {/* Order Summary Banner */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <div>
                <p className="font-mono text-xs font-medium text-slate-500">
                  คำสั่งซื้อ #{currentOrder.orderNumber} ·{' '}
                  {new Date(currentOrder.createdAt).toLocaleTimeString('th-TH', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}{' '}
                  น.
                </p>
                <p className="mt-1 text-base font-semibold text-slate-900">
                  {STATUS_STEPS[currentStepIndex]?.label}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {currentOrder.deliveryMethod === 'pickup'
                    ? 'รับที่ร้าน Fah Coffee สุขุมวิท 39'
                    : `จัดส่งถึงคุณ ${currentOrder.customer.name}`}
                </p>
              </div>
              <div className="text-right tabular-nums">
                <p className="text-xs text-slate-500">เวลาโดยประมาณ</p>
                <p className="text-base font-semibold text-[#1D4ED8]">
                  {currentOrder.status === 'completed'
                    ? 'เรียบร้อยแล้ว'
                    : `~${currentOrder.estimatedMinutes} นาที`}
                </p>
              </div>
            </div>

            {/* 4-Stage Progress Timeline */}
            <div className="space-y-4">
              {STATUS_STEPS.map((step, idx) => {
                const isDone = idx <= currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                const StepIcon = step.Icon;
                return (
                  <div key={step.key} className="flex items-start gap-3.5">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                        isDone
                          ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                          : 'border-slate-200 bg-white text-slate-400'
                      }`}
                    >
                      <StepIcon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 pt-0.5">
                      <p
                        className={`text-sm font-semibold ${
                          isCurrent
                            ? 'text-[#1D4ED8]'
                            : isDone
                            ? 'text-slate-900'
                            : 'text-slate-400'
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">{step.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive status advance button for live preview */}
            {currentOrder.status !== 'completed' && (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
                <span className="text-xs text-slate-600">
                  อัปเดตความคืบหน้าสถานะคำสั่งซื้อ
                </span>
                <button
                  type="button"
                  onClick={() => onAdvanceStatus(currentOrder.orderNumber)}
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap"
                >
                  อัปเดตขั้นตอนถัดไป
                </button>
              </div>
            )}

            {/* Receipt Details */}
            <div className="border-t border-slate-200 pt-5">
              <h3 className="text-sm font-semibold text-slate-900">รายการคำสั่งซื้อ</h3>
              <ul className="mt-3 divide-y divide-slate-100">
                {currentOrder.items.map((item) => (
                  <li
                    key={item.cartItemId}
                    className="flex items-start justify-between gap-4 py-2.5 text-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        <span className="tabular-nums font-mono text-xs text-slate-500 mr-2">
                          {item.quantity}x
                        </span>
                        {item.menuItem.nameTh}
                      </p>
                      {item.customization.sweetness && (
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.customization.temperature
                            ? `${item.customization.temperature} · `
                            : ''}
                          {item.customization.sweetness}
                        </p>
                      )}
                    </div>
                    <span className="tabular-nums font-medium text-slate-900 shrink-0">
                      ฿{item.unitPrice * item.quantity}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-1.5 border-t border-slate-200 pt-3 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>วิธีชำระเงิน</span>
                  <span className="font-medium text-slate-800">
                    {PAYMENT_LABELS[currentOrder.paymentMethod]}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>ที่อยู่ / จุดรับ</span>
                  <span className="max-w-[65%] text-right text-slate-800">
                    {currentOrder.customer.address}
                  </span>
                </div>
                <div className="flex justify-between pt-2 text-sm font-semibold text-slate-900">
                  <span>ยอดชำระสุทธิ</span>
                  <span className="tabular-nums font-mono">฿{currentOrder.total}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
