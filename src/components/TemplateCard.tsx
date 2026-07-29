import React from 'react';
import { Template } from '../types';
import { formatRupiah } from '../utils/seoAnalytics';
import { 
  Eye, 
  Heart, 
  Sparkles, 
  ExternalLink, 
  FileText, 
  Layers, 
  ShoppingCart,
  CheckCircle2
} from 'lucide-react';

interface TemplateCardProps {
  template: Template;
  onSelect: (template: Template) => void;
  isWishlisted: boolean;
  onToggleWishlist: (template: Template) => void;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  onSelect,
  isWishlisted,
  onToggleWishlist,
}) => {
  const discountPercent = template.originalPrice > template.price && template.price > 0
    ? Math.round(((template.originalPrice - template.price) / template.originalPrice) * 100)
    : 0;

  const getBadgeStyle = (badge?: string) => {
    switch (badge) {
      case 'BESTSELLER':
        return 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-extrabold';
      case 'HOT':
        return 'bg-gradient-to-r from-rose-500 to-pink-500 text-white font-bold';
      case 'NEW':
        return 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold';
      case 'FREE':
        return 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-extrabold';
      case 'PROMO':
        return 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-bold';
      default:
        return 'bg-slate-800 text-slate-300';
    }
  };

  return (
    <div className="group bg-slate-900 rounded-2xl border border-slate-800 hover:border-indigo-500/60 overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300 flex flex-col justify-between">
      
      {/* Thumbnail Area */}
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-950">
        <img
          src={template.thumbnail}
          alt={template.title}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Overlay Dark Tint on Hover */}
        <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 p-4">
          <button
            onClick={() => onSelect(template)}
            className="px-4 py-2 rounded-xl bg-white text-slate-950 font-bold text-xs shadow-xl hover:bg-amber-300 transition-all flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0"
          >
            <Eye className="w-4 h-4 text-slate-950" />
            <span>Lihat Detail & Preview</span>
          </button>
        </div>

        {/* Badges Top Left */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {template.badge && (
            <span className={`px-2.5 py-1 rounded-md text-[10px] tracking-wide uppercase shadow-md ${getBadgeStyle(template.badge)}`}>
              {template.badge}
            </span>
          )}
          <span className="px-2 py-0.5 rounded-md bg-slate-950/80 backdrop-blur-md text-slate-200 text-[10px] font-semibold border border-slate-700">
            {template.format}
          </span>
        </div>

        {/* Wishlist Button Top Right */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(template);
          }}
          className={`absolute top-3 right-3 z-10 p-2 rounded-full backdrop-blur-md transition-all shadow-md ${
            isWishlisted 
              ? 'bg-amber-400 text-slate-950' 
              : 'bg-slate-950/70 text-slate-300 hover:text-amber-400 hover:bg-slate-950'
          }`}
          title={isWishlisted ? 'Hapus dari Favorit' : 'Tambah ke Favorit'}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-slate-950' : ''}`} />
        </button>

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <div className="absolute bottom-3 right-3 bg-rose-600 text-white font-extrabold text-[11px] px-2 py-0.5 rounded-md shadow-md">
            Hemat {discountPercent}%
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        
        <div className="space-y-2">
          {/* Sales Count */}
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="text-[11px] text-amber-300/90 font-medium">
              🔥 {template.salesCount}+ Terjual
            </span>
          </div>

          {/* Title */}
          <h3 
            onClick={() => onSelect(template)}
            className="font-bold text-slate-100 text-sm sm:text-base leading-snug line-clamp-2 hover:text-amber-300 cursor-pointer transition-colors"
          >
            {template.title}
          </h3>

          {/* Summary */}
          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {template.summary}
          </p>

          {/* Tags & Features Pills */}
          <div className="flex flex-wrap gap-1 pt-1">
            <span className="text-[10px] font-medium bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md flex items-center gap-1">
              <Layers className="w-3 h-3 text-indigo-400" />
              {template.pagesCount} Halaman Canva
            </span>
            <span className="text-[10px] font-medium bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              {template.license}
            </span>
          </div>
        </div>

        {/* Pricing & CTA */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
          <div>
            <span className="block text-[10px] text-slate-400 font-medium uppercase tracking-wider">
              Harga Lisensi
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className={`text-base font-extrabold ${template.price === 0 ? 'text-cyan-400' : 'text-amber-400'}`}>
                {formatRupiah(template.price)}
              </span>
              {template.originalPrice > template.price && (
                <span className="text-xs text-slate-500 line-through">
                  {formatRupiah(template.originalPrice)}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={() => onSelect(template)}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-amber-400 hover:text-slate-950 text-slate-200 text-xs font-bold transition-all flex items-center gap-1"
          >
            <span>Detail</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>

      </div>
    </div>
  );
};
