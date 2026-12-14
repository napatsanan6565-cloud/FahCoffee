import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import {
  BEAN_OPTIONS,
  EXTRA_SHOT_PRICE,
  MILK_OPTIONS,
  SWEETNESS_LEVELS,
} from '../data/menu';
import type {
  BeanOptionId,
  CartCustomization,
  MenuItem,
  MilkOptionId,
  PastryWarmingOption,
  SweetnessLevel,
  TemperatureOption,
} from '../types/cafe';
import { ArtisanIllustration } from './ArtisanIllustration';

interface ProductModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (
    item: MenuItem,
    quantity: number,
    unitPrice: number,
    customization: CartCustomization
  ) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  item,
  onClose,
  onAddToCart,
}) => {
  const [temperature, setTemperature] = useState<TemperatureOption | undefined>(undefined);
  const [sweetness, setSweetness] = useState<SweetnessLevel>('50% หวานน้อย');
  const [milkId, setMilkId] = useState<MilkOptionId>('dairy');
  const [beanId, setBeanId] = useState<BeanOptionId>('house');
  const [extraShot, setExtraShot] = useState(false);
  const [warming, setWarming] = useState<PastryWarmingOption>('อุ่นร้อนพร้อมทาน');
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (!item) return;
    setTemperature(item.supportsTemperature?.[0]);
    setSweetness('50% หวานน้อย');
    setMilkId('dairy');
    setBeanId('house');
    setExtraShot(false);
    setWarming('อุ่นร้อนพร้อมทาน');
    setNote('');
    setQuantity(1);
    setImageFailed(false);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) return null;

  const milkPrice = item.supportsMilk
    ? MILK_OPTIONS.find((m) => m.id === milkId)?.priceDelta ?? 0
    : 0;
  const beanPrice = item.supportsBeanSelection
    ? BEAN_OPTIONS.find((b) => b.id === beanId)?.priceDelta ?? 0
    : 0;
  const shotPrice = item.supportsExtraShot && extraShot ? EXTRA_SHOT_PRICE : 0;

  const unitPrice = item.price + milkPrice + beanPrice + shotPrice;
  const totalPrice = unitPrice * quantity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const customization: CartCustomization = {
      ...(item.supportsTemperature ? { temperature } : {}),
      ...(item.supportsSweetness ? { sweetness } : {}),
      ...(item.supportsMilk ? { milkId } : {}),
      ...(item.supportsBeanSelection ? { beanId } : {}),
      ...(item.supportsExtraShot ? { extraShot } : {}),
      ...(item.supportsWarming ? { warming } : {}),
      ...(note.trim() ? { note: note.trim() } : {}),
    };
    onAddToCart(item, quantity, unitPrice, customization);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl md:grid md:grid-cols-12">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่าง"
          className="absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left Column: Visual & Tasting Profile */}
        <div className="md:col-span-5 flex flex-col border-b border-slate-100 bg-[#F8FAFC] md:border-r md:border-b-0">
          <div className="aspect-[4/3] w-full overflow-hidden bg-[#F1F5F9] md:aspect-auto md:h-64">
            {item.imageUrl && !imageFailed ? (
              <img
                src={item.imageUrl}
                alt={item.nameTh}
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <ArtisanIllustration
                variant={item.illustrationKey || 'pour-over'}
                title={item.nameTh}
              />
            )}
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">
              {item.subCategory} · {item.volumeOrWeight}
            </p>
            <h2
              id="pdp-modal-title"
              className="mt-1.5 text-xl font-semibold text-slate-900"
            >
              {item.nameTh}
            </h2>
            <p className="font-display text-sm italic text-slate-500">{item.nameEn}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.description}</p>
            <div className="mt-4 border-t border-slate-200/80 pt-3">
              <p className="text-xs font-medium text-slate-500">โน้ตรสชาติ</p>
              <p className="mt-1 text-sm font-medium text-slate-800">{item.tastingNotes}</p>
            </div>
          </div>
        </div>

        {/* Right Column: Contiguous Configuration & Purchase Module */}
        <form
          onSubmit={handleSubmit}
          className="md:col-span-7 flex flex-col overflow-y-auto"
        >
          <div className="flex-1 space-y-5 p-5 sm:p-6">
            {/* Temperature */}
            {item.supportsTemperature && item.supportsTemperature.length > 0 && (
              <div>
                <label className="block text-sm font-semibold text-slate-900">
                  รูปแบบเครื่องดื่ม
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  {item.supportsTemperature.map((temp) => (
                    <button
                      key={temp}
                      type="button"
                      onClick={() => setTemperature(temp)}
                      className={`min-h-[42px] rounded-lg border px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        temperature === temp
                          ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 text-[#1D4ED8]'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {temp}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Bean Selection */}
            {item.supportsBeanSelection && (
              <div>
                <label className="block text-sm font-semibold text-slate-900">
                  เลือกเมล็ดกาแฟ
                </label>
                <div className="mt-2 space-y-2">
                  {BEAN_OPTIONS.map((bean) => (
                    <button
                      key={bean.id}
                      type="button"
                      onClick={() => setBeanId(bean.id)}
                      className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        beanId === bean.id
                          ? 'border-[#1D4ED8] bg-[#1D4ED8]/5'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="pr-3">
                        <p className="text-sm font-medium text-slate-900">{bean.label}</p>
                        <p className="text-xs text-slate-500">{bean.originNote}</p>
                      </div>
                      <span className="tabular-nums text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0">
                        {bean.priceDelta > 0 ? `+฿${bean.priceDelta}` : 'รวมในราคา'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Milk Option */}
            {item.supportsMilk && (
              <div>
                <label className="block text-sm font-semibold text-slate-900">
                  ชนิดนม
                </label>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {MILK_OPTIONS.map((milk) => (
                    <button
                      key={milk.id}
                      type="button"
                      onClick={() => setMilkId(milk.id)}
                      className={`flex min-h-[42px] flex-col items-start justify-center rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                        milkId === milk.id
                          ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 text-[#1D4ED8]'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="text-xs font-medium">{milk.label}</span>
                      <span className="tabular-nums text-[11px] text-slate-500">
                        {milk.priceDelta > 0 ? `+฿${milk.priceDelta}` : '+฿0'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sweetness */}
            {item.supportsSweetness && (
              <div>
                <label className="block text-sm font-semibold text-slate-900">
                  ระดับความหวาน
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {SWEETNESS_LEVELS.map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setSweetness(level)}
                      className={`min-h-[40px] rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        sweetness === level
                          ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 text-[#1D4ED8]'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Extra Shot */}
            {item.supportsExtraShot && (
              <div>
                <label className="block text-sm font-semibold text-slate-900">
                  เพิ่มเติม
                </label>
                <button
                  type="button"
                  onClick={() => setExtraShot((prev) => !prev)}
                  className={`mt-2 flex w-full min-h-[44px] items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm transition-colors cursor-pointer ${
                    extraShot
                      ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 text-[#1D4ED8]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-2 font-medium">
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded border ${
                        extraShot
                          ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {extraShot && <Check className="h-3 w-3" />}
                    </span>
                    เพิ่มเอสเพรสโซ่ 1 ช็อต
                  </span>
                  <span className="tabular-nums text-xs font-semibold">+฿{EXTRA_SHOT_PRICE}</span>
                </button>
              </div>
            )}

            {/* Pastry Warming */}
            {item.supportsWarming && (
              <div>
                <label className="block text-sm font-semibold text-slate-900">
                  การจัดเตรียมขนม
                </label>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(
                    ['อุ่นร้อนพร้อมทาน', 'แยกแพ็กสำหรับอุ่นเอง'] as PastryWarmingOption[]
                  ).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setWarming(opt)}
                      className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        warming === opt
                          ? 'border-[#1D4ED8] bg-[#1D4ED8]/5 text-[#1D4ED8]'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Special Note */}
            <div>
              <label
                htmlFor="item-special-note"
                className="block text-sm font-semibold text-slate-900"
              >
                หมายเหตุถึงบาริสต้า / ครัวเบเกอรี่
              </label>
              <input
                id="item-special-note"
                type="text"
                maxLength={120}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="เช่น แยกน้ำแข็ง, ไม่รับช้อนส้อมพลาสติก"
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
              />
            </div>
          </div>

          {/* Sticky Bottom Purchase Bar inside Modal */}
          <div className="flex items-center justify-between gap-4 border-t border-slate-200 bg-[#F8FAFC] px-5 py-4 sm:px-6">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-1">
              <button
                type="button"
                aria-label="ลดจำนวน"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="tabular-nums w-8 text-center text-sm font-semibold text-slate-900">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="เพิ่มจำนวน"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="submit"
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>เพิ่มลงตะกร้า</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-mono">฿{totalPrice}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
