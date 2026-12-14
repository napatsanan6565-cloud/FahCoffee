import React from 'react';
import { ShoppingBag } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenTracker: () => void;
  onSelectCategoryNav: (category: 'all' | 'coffee' | 'pastry') => void;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  onOpenCart,
  onOpenTracker,
  onSelectCategoryNav,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#F8FAFC]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#"
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
        >
          Fah Coffee
        </a>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav
          aria-label="เมนูนำทางหลัก"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#menu"
            onClick={() => onSelectCategoryNav('all')}
            className="hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1D4ED8]"
          >
            เมนูทั้งหมด
          </a>
          <a
            href="#menu"
            onClick={() => onSelectCategoryNav('coffee')}
            className="hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1D4ED8]"
          >
            กาแฟพิเศษ
          </a>
          <a
            href="#menu"
            onClick={() => onSelectCategoryNav('pastry')}
            className="hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1D4ED8]"
          >
            เบเกอรี่อบสด
          </a>
          <button
            type="button"
            onClick={onOpenTracker}
            className="hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1D4ED8] cursor-pointer"
          >
            ติดตามออเดอร์
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action Button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>ตะกร้า</span>
            <span className="tabular-nums font-mono text-xs text-slate-200">
              ({cartCount})
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
