import React, { useState } from 'react';
import { BRAND_CONFIG } from '../config/brand';
import { 
  Heart, 
  MessageSquare, 
  Menu, 
  X, 
  ShoppingBag,
  ArrowUpRight,
  ShieldCheck,
  Settings
} from 'lucide-react';

interface NavbarProps {
  wishlistCount: number;
  onOpenWishlist: () => void;
  onScrollToContact: () => void;
  onScrollToCatalog: () => void;
  onOpenCms: () => void;
  showCmsButton?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  wishlistCount,
  onOpenWishlist,
  onScrollToContact,
  onScrollToCatalog,
  onOpenCms,
  showCmsButton = false,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100 transition-all">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-500 via-purple-600 to-indigo-600 px-3 py-1.5 text-center text-[11px] sm:text-xs font-medium text-white flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 overflow-hidden">
        <span className="bg-white/20 px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider shrink-0">PROMO CANVA</span>
        <span className="line-clamp-1 sm:line-clamp-none">⚡ Diskon Paket Template Website & Landing Page hingga 50%!</span>
        <button 
          onClick={onScrollToCatalog}
          className="underline hover:text-amber-200 font-semibold text-xs inline-flex items-center gap-0.5 ml-1 shrink-0"
        >
          Lihat Promo <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
          
          {/* Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button 
              onClick={onScrollToCatalog}
              className="flex items-center gap-2 sm:gap-2.5 text-left group"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform overflow-hidden shrink-0">
                <img 
                  src={BRAND_CONFIG.logoUrl} 
                  alt={BRAND_CONFIG.name}
                  className="w-full h-full object-cover rounded-[10px]"
                  onError={(e) => {
                    e.currentTarget.src = BRAND_CONFIG.fallbackLogo;
                  }}
                />
              </div>
              <div>
                <span className="font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                  Digi<span className="text-amber-400">lapak</span>
                </span>
                <span className="hidden sm:block text-[10px] font-medium text-slate-400 tracking-wider uppercase">
                  {BRAND_CONFIG.tagline}
                </span>
              </div>
            </button>
          </div>

          {/* Nav Actions */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              onClick={onScrollToCatalog}
              className="hidden sm:flex px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors items-center gap-1.5"
            >
              <ShoppingBag className="w-4 h-4 text-indigo-400" />
              <span>Katalog Template</span>
            </button>

            <button
              onClick={onScrollToContact}
              className="hidden sm:flex px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors items-center gap-1.5"
            >
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>Bantuan & Jasa</span>
            </button>

            {/* Kelola CMS Admin Button (hanya tampil untuk Admin) */}
            {showCmsButton && (
              <button
                onClick={onOpenCms}
                className="px-2.5 sm:px-3 py-1.5 text-xs font-bold text-amber-300 bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 rounded-lg transition-colors flex items-center gap-1.5 shrink-0"
                title="Kelola Produk (CMS Admin)"
              >
                <Settings className="w-4 h-4 text-amber-400" />
                <span className="hidden md:inline">Kelola CMS</span>
              </button>
            )}

            {/* Wishlist Button */}
            <button
              onClick={onOpenWishlist}
              className="relative p-2 text-slate-300 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition-colors shrink-0"
              title="Favorit Saya"
            >
              <Heart className={`w-5 h-5 ${wishlistCount > 0 ? 'fill-amber-400 text-amber-400' : ''}`} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center shadow">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Trigger */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="sm:hidden p-2 text-slate-300 hover:text-white shrink-0 focus:outline-none"
              aria-label="Menu Navigasi"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="sm:hidden bg-slate-950 border-b border-slate-800 px-4 py-4 space-y-3 animate-in slide-in-from-top-2 duration-150">
          <button
            onClick={() => {
              onScrollToCatalog();
              setIsMobileMenuOpen(false);
            }}
            className="w-full text-left px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-900 rounded-lg flex items-center gap-2"
          >
            <ShoppingBag className="w-4 h-4 text-indigo-400" />
            Lihat Katalog Template
          </button>
          
          <button
            onClick={() => {
              onScrollToContact();
              setIsMobileMenuOpen(false);
            }}
            className="w-full text-left px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-900 rounded-lg flex items-center gap-2"
          >
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            Bantuan & Pesan Desain Kustom
          </button>

          {showCmsButton && (
            <button
              onClick={() => {
                onOpenCms();
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm font-bold text-amber-300 bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/20 rounded-lg flex items-center gap-2"
            >
              <Settings className="w-4 h-4 text-amber-400" />
              Kelola CMS & Produk
            </button>
          )}

          <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% Lisensi Resmi Canva</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
