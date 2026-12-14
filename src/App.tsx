import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, Check, Search, SlidersHorizontal, X } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { Header } from './components/Header';
import { OrderTrackerModal } from './components/OrderTrackerModal';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { HERO_IMAGE_URL, MENU_ITEMS } from './data/menu';
import type {
  CartCustomization,
  CartItem,
  CustomerDetails,
  DeliveryMethod,
  MenuItem,
  Order,
  OrderStatus,
  PaymentMethod,
} from './types/cafe';

type FilterTab = 'all' | 'coffee' | 'pastry' | 'featured';
type SortOption = 'featured' | 'price-asc' | 'price-desc';

const CART_STORAGE_KEY = 'fah_coffee_cart_v1';
const ORDERS_STORAGE_KEY = 'fah_coffee_orders_v1';

const STATUS_SEQUENCE: OrderStatus[] = ['confirmed', 'preparing', 'ready', 'completed'];

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Order[]) : [];
    } catch {
      return [];
    }
  });

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [activeOrderNumber, setActiveOrderNumber] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = MENU_ITEMS.filter((item) => {
      if (activeTab === 'coffee' && item.category !== 'coffee') return false;
      if (activeTab === 'pastry' && item.category !== 'pastry') return false;
      if (activeTab === 'featured' && !item.isFeatured) return false;
      if (q) {
        const haystack = `${item.nameTh} ${item.nameEn} ${item.subCategory} ${item.tastingNotes}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [activeTab, searchQuery, sortBy]);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (
    menuItem: MenuItem,
    quantity: number,
    unitPrice: number,
    customization: CartCustomization
  ) => {
    const customizationKey = JSON.stringify(customization);
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (ci) =>
          ci.menuItem.id === menuItem.id &&
          JSON.stringify(ci.customization) === customizationKey
      );
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity,
        };
        return next;
      }
      return [
        ...prev,
        {
          cartItemId: `${menuItem.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          menuItem,
          quantity,
          unitPrice,
          customization,
        },
      ];
    });
    setToastMessage(`เพิ่ม ${menuItem.nameTh} (${quantity}) ลงตะกร้าแล้ว`);
  };

  const handleUpdateQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handlePlaceOrder = (payload: {
    deliveryMethod: DeliveryMethod;
    paymentMethod: PaymentMethod;
    customer: CustomerDetails;
    promoCode: string;
    discount: number;
    deliveryFee: number;
    subtotal: number;
    total: number;
  }) => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `FAH-${randomNum}`;
    const newOrder: Order = {
      orderNumber,
      createdAt: new Date().toISOString(),
      items: cart,
      subtotal: payload.subtotal,
      discount: payload.discount,
      deliveryFee: payload.deliveryFee,
      total: payload.total,
      deliveryMethod: payload.deliveryMethod,
      paymentMethod: payload.paymentMethod,
      customer: payload.customer,
      status: 'confirmed',
      estimatedMinutes: payload.deliveryMethod === 'pickup' ? 15 : 30,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setIsCartOpen(false);
    setActiveOrderNumber(orderNumber);
    setIsTrackerOpen(true);
  };

  const handleAdvanceStatus = (orderNumber: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.orderNumber !== orderNumber) return order;
        const idx = STATUS_SEQUENCE.indexOf(order.status);
        const nextStatus = STATUS_SEQUENCE[Math.min(STATUS_SEQUENCE.length - 1, idx + 1)];
        const remainingMinutes =
          nextStatus === 'preparing'
            ? 20
            : nextStatus === 'ready'
            ? 10
            : nextStatus === 'completed'
            ? 0
            : order.estimatedMinutes;
        return {
          ...order,
          status: nextStatus,
          estimatedMinutes: remainingMinutes,
        };
      })
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenTracker={() => {
          if (orders.length > 0 && !activeOrderNumber) {
            setActiveOrderNumber(orders[0].orderNumber);
          }
          setIsTrackerOpen(true);
        }}
        onSelectCategoryNav={(cat) => {
          setActiveTab(cat);
        }}
      />

      <main className="flex-1">
        {/* Section 1: Storefront Hero */}
        <section className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 lg:px-8 lg:pt-12 lg:pb-16">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Copy Column */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-7 sm:p-10 lg:col-span-5">
              <div>
                <p className="text-xs font-medium tracking-wide text-slate-500">
                  Fah Coffee Roastery &amp; Bakery · สุขุมวิท 39
                </p>
                <h1
                  className="mt-4 text-3xl font-bold leading-[1.2] tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem]"
                  style={{ textWrap: 'balance' }}
                >
                  กาแฟคั่วสดและขนมอบสูตรฝรั่งเศส เสิร์ฟตรงถึงมือคุณทุกเช้า
                </h1>
                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  คัดสรรเมล็ดกาแฟสเปเชียลตี้จากดอยแม่จันใต้และเอธิโอเปีย จับคู่กับครัวซองต์เนยสด AOP
                  และชีสเค้กอบใหม่ทุกวัน พร้อมปรับความหวานและชนิดนมได้ตามชอบ
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#menu"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1D4ED8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>เลือกสั่งเมนูเลย</span>
                  <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>

                {orders.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveOrderNumber(orders[0].orderNumber);
                      setIsTrackerOpen(true);
                    }}
                    className="inline-flex min-h-[44px] items-center px-3 py-2 text-sm font-medium text-slate-700 hover:text-[#1D4ED8] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    ติดตามออเดอร์ล่าสุด (#{orders[0].orderNumber})
                  </button>
                ) : (
                  <a
                    href="#story"
                    className="inline-flex min-h-[44px] items-center px-3 py-2 text-sm font-medium text-slate-700 hover:text-[#1D4ED8] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                  >
                    เกี่ยวกับเมล็ดกาแฟของเรา
                  </a>
                )}
              </div>
            </div>

            {/* Right Visual Column */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-[#E2E8F0] lg:col-span-7">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMAGE_URL}
                  alt="บรรยากาศเคาน์เตอร์กาแฟ Fah Coffee พร้อมลาเต้เย็นและครัวซองต์เนยสด"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="aspect-[16/10] w-full object-cover lg:aspect-auto lg:h-full"
                />
              ) : (
                <div className="flex aspect-[16/10] h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-8 text-center">
                  <p className="font-display text-2xl font-semibold text-slate-700">
                    Fah Coffee — Specialty Coffee &amp; Artisanal Bakery
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* 4-Column Store Highlights Strip (Full Width Below Split) */}
          <div className="mt-8 grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200/90 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            <div className="p-5">
              <p className="tabular-nums text-sm font-semibold text-slate-900">07:30 – 18:30 น.</p>
              <p className="mt-1 text-xs text-slate-500">เปิดรับออเดอร์จัดส่งและรับหน้าร้านทุกวัน</p>
            </div>
            <div className="p-5">
              <p className="text-sm font-semibold text-slate-900">คั่วสดใหม่รายสัปดาห์</p>
              <p className="mt-1 text-xs text-slate-500">เมล็ดไทยแม่จันใต้และ Single Origin นำเข้า</p>
            </div>
            <div className="p-5">
              <p className="tabular-nums text-sm font-semibold text-slate-900">อบใหม่ทุก 07:00 น.</p>
              <p className="mt-1 text-xs text-slate-500">เนยสดฝรั่งเศส AOP ไม่ใส่สารกันเสีย</p>
            </div>
            <div className="p-5">
              <p className="tabular-nums text-sm font-semibold text-slate-900">ส่งฟรีเมื่อครบ ฿500</p>
              <p className="mt-1 text-xs text-slate-500">โค้ดส่วนลด 10% สำหรับสั่งออนไลน์: FAH10</p>
            </div>
          </div>
        </section>

        {/* Section 2: Interactive Menu & Ordering Catalog */}
        <section
          id="menu"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
        >
          <div className="flex flex-col gap-6 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                เมนูกาแฟและขนมอบสด
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                คลิกที่เมนูเพื่อเลือกระดับความหวาน ชนิดนม หรือบริการอุ่นร้อนก่อนเพิ่มลงตะกร้า
              </p>
            </div>

            {/* Search & Sort Controls */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาเมนู เช่น ลาเต้, ยูซุ..."
                  aria-label="ค้นหาเมนู"
                  className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none sm:w-60"
                />
              </div>

              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
                <select
                  aria-label="เรียงลำดับเมนู"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#1D4ED8] focus:outline-none cursor-pointer"
                >
                  <option value="featured">เรียงตาม: แนะนำ</option>
                  <option value="price-asc">ราคา: น้อยไปมาก</option>
                  <option value="price-desc">ราคา: มากไปน้อย</option>
                </select>
              </div>
            </div>
          </div>

          {/* Interactive Category Segmented Filter Tabs */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="หมวดหมู่เมนู"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1"
            >
              {(
                [
                  { id: 'all', label: 'ทั้งหมด' },
                  { id: 'coffee', label: 'กาแฟและเครื่องดื่ม' },
                  { id: 'pastry', label: 'ขนมและเบเกอรี่' },
                  { id: 'featured', label: 'เมนูแนะนำ' },
                ] as { id: FilterTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[38px] rounded-md px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <p className="tabular-nums text-xs text-slate-500">
              แสดง {filteredItems.length} จาก {MENU_ITEMS.length} รายการ
            </p>
          </div>

          {/* 3-Column Uniform Product Grid */}
          {filteredItems.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {filteredItems.map((item) => (
                <ProductCard
                  key={item.id}
                  item={item}
                  onSelect={(product) => setSelectedProduct(product)}
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
              <p className="text-base font-semibold text-slate-900">
                ไม่พบเมนูที่ตรงกับคำค้นหา "{searchQuery}"
              </p>
              <p className="mt-1.5 text-sm text-slate-500">
                ลองเปลี่ยนคำค้นหาหรือเลือกดูจากหมวดหมู่ทั้งหมด
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveTab('all');
                }}
                className="mt-5 min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                ล้างตัวกรองทั้งหมด
              </button>
            </div>
          )}
        </section>

        {/* Section 3: Craftsmanship & Roasting Story */}
        <section
          id="story"
          className="border-t border-slate-200 bg-white py-14 lg:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-[#1D4ED8]">
                  มาตรฐานของ Fah Coffee
                </p>
                <h2
                  className="mt-2.5 text-2xl font-bold leading-snug tracking-tight text-slate-900 sm:text-3xl"
                  style={{ textWrap: 'balance' }}
                >
                  ความใส่ใจในทุกขั้นตอน ตั้งแต่โรงคั่วถึงกล่องส่งมอบ
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  เราเชื่อว่ากาแฟแก้วที่ดีและขนมชิ้นที่อร่อยในตอนเช้าควรเข้าถึงได้ง่ายในทุกวัน
                  ทุกคำสั่งซื้อจึงถูกสกัดและจัดเตรียมแบบแก้วต่อแก้วโดยบาริสต้าและเชฟเบเกอรี่ประจำร้าน
                </p>
              </div>

              <div className="divide-y divide-slate-200 lg:col-span-7">
                <div className="pb-6">
                  <h3 className="text-base font-semibold text-slate-900">
                    01. เมล็ดกาแฟคั่วสดใหม่ทุกสัปดาห์
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    เบลนด์หลักจากดอยแม่จันใต้ จังหวัดเชียงราย ผสานเมล็ดบราซิลและเอธิโอเปีย
                    ควบคุมโปรไฟล์การคั่วด้วยเครื่องคั่วขนาดเล็กเพื่อให้ได้ความหวานของคาราเมลและกลิ่นผลไม้ที่ชัดเจน
                  </p>
                </div>

                <div className="py-6">
                  <h3 className="text-base font-semibold text-slate-900">
                    02. เบเกอรี่เนยฝรั่งเศส AOP อบสดทุกเช้า
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    ครัวซองต์และคาเนเล่ทุกชิ้นใช้แป้งหมักธรรมชาติ 48 ชั่วโมงกับเนย Lescure AOP
                    สามารถเลือกให้อุ่นร้อนพร้อมทานหรือแยกแพ็กสำหรับนำไปอบกรอบเองที่บ้านได้
                  </p>
                </div>

                <div className="pt-6">
                  <h3 className="text-base font-semibold text-slate-900">
                    03. แยกน้ำแข็งและซีลฝาแน่นหนาสำหรับเดลิเวอรี
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    เครื่องดื่มเย็นทุกแก้วบรรจุในแก้วหนาพิเศษพร้อมถุงเก็บความเย็นและซองแยกน้ำแข็งเมื่อแจ้งในหมายเหตุ
                    เพื่อรักษารสชาติให้ใกล้เคียงกับการดื่มที่บาร์มากที่สุด
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Section 4: Footer */}
      <footer className="border-t border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <p className="font-display text-lg font-bold text-slate-900">Fah Coffee</p>
            <p className="mt-1 text-xs text-slate-500">
              ซอยสุขุมวิท 39 แขวงคลองตันเหนือ เขตวัฒนา กรุงเทพฯ · เปิดบริการทุกวัน 07:30 – 18:30 น.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
            <a href="#menu" className="hover:text-slate-900 transition-colors">
              เมนูกาแฟและขนม
            </a>
            <a href="#story" className="hover:text-slate-900 transition-colors">
              เรื่องราวของเรา
            </a>
            <button
              type="button"
              onClick={() => setIsTrackerOpen(true)}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              ติดตามคำสั่งซื้อ
            </button>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              ตะกร้าสินค้า ({totalCartCount})
            </button>
          </div>
        </div>
      </footer>

      {/* Non-blocking Add-to-Cart Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-40 flex items-center gap-3 rounded-xl border border-slate-200 bg-[#0F172A] px-4 py-3 text-sm text-white shadow-lg sm:right-6 sm:bottom-6"
        >
          <Check className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
          <span className="font-medium">{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setIsCartOpen(true);
            }}
            className="ml-1 text-xs font-semibold text-sky-300 underline underline-offset-2 hover:text-white cursor-pointer whitespace-nowrap"
          >
            ดูตะกร้า
          </button>
          <button
            type="button"
            aria-label="ปิดการแจ้งเตือน"
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Product Customization Modal */}
      <ProductModal
        item={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-Over Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* Live Order Confirmation & Tracking Modal */}
      <OrderTrackerModal
        isOpen={isTrackerOpen}
        orders={orders}
        activeOrderNumber={activeOrderNumber}
        onSelectOrder={(num) => setActiveOrderNumber(num)}
        onAdvanceStatus={handleAdvanceStatus}
        onClose={() => setIsTrackerOpen(false)}
      />
    </div>
  );
}
