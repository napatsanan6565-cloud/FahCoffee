import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import type { MenuItem } from '../types/cafe';
import { ArtisanIllustration } from './ArtisanIllustration';

interface ProductCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ item, onSelect }) => {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* 4:3 Visual Frame */}
      <button
        type="button"
        onClick={() => onSelect(item)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F5F9] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1D4ED8]"
      >
        {item.imageUrl && !imageFailed ? (
          <img
            src={item.imageUrl}
            alt={`${item.nameTh} (${item.nameEn})`}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <ArtisanIllustration
            variant={item.illustrationKey || (item.category === 'pastry' ? 'canele' : 'pour-over')}
            title={item.nameTh}
          />
        )}
      </button>

      {/* Card Body — Identical Field Order Across All Cards */}
      <div className="flex flex-1 flex-col p-5">
        {/* Metadata Line — Clean Unboxed Text with Separators (Zero Pills) */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-700">{item.subCategory}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{item.originTag}</span>
          {item.featuredTag && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#1D4ED8] whitespace-nowrap shrink-0">
                {item.featuredTag}
              </span>
            </>
          )}
        </div>

        {/* Product Title */}
        <h3 className="mt-2 text-base font-semibold leading-snug text-slate-900">
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="text-left hover:text-[#1D4ED8] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            {item.nameTh}
          </button>
        </h3>
        <p className="mt-0.5 font-display text-xs italic text-slate-500">{item.nameEn}</p>

        {/* Description */}
        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {item.description}
        </p>

        {/* Tasting Notes */}
        <p className="mt-2 text-xs text-slate-500 truncate">
          รสชาติ: {item.tastingNotes}
        </p>

        {/* Bottom Price & Action Baseline */}
        <div className="mt-auto flex items-center justify-between gap-4 border-t border-slate-100 pt-4 mt-5">
          <div className="tabular-nums">
            <span className="text-lg font-semibold text-slate-900">฿{item.price}</span>
          </div>
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:border-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>เลือกสั่ง</span>
          </button>
        </div>
      </div>
    </article>
  );
};
