import React from 'react';
import { BRAND_CONFIG } from '../config/brand';
import { LegalTab } from './LegalModal';
import { 
  Sparkles, 
  MessageSquare, 
  Instagram, 
  Send, 
  PhoneCall, 
  ShieldCheck, 
  Heart,
  Globe,
  Youtube,
  FileText,
  Lock,
  AlertTriangle
} from 'lucide-react';

interface FooterProps {
  onScrollToCatalog: () => void;
  onScrollToContact: () => void;
  whatsappNumber: string;
  instagramUrl: string;
  tikTokUrl: string;
  telegramUrl: string;
  onOpenLegal: (tab: LegalTab) => void;
  onOpenCms?: () => void;
  showCmsButton?: boolean;
  isAdminMode?: boolean;
  onToggleAdminMode?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onScrollToCatalog,
  onScrollToContact,
  whatsappNumber,
  instagramUrl,
  tikTokUrl,
  telegramUrl,
  onOpenLegal,
  onOpenCms,
  showCmsButton = false,
  isAdminMode = false,
  onToggleAdminMode,
}) => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 text-xs">
      
      {/* Upper Footer Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          
          {/* Brand Info */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-0.5 shadow-md overflow-hidden">
                <img 
                  src={BRAND_CONFIG.logoUrl} 
                  alt={BRAND_CONFIG.name}
                  className="w-full h-full object-cover rounded-[10px]"
                  onError={(e) => {
                    e.currentTarget.src = BRAND_CONFIG.fallbackLogo;
                  }}
                />
              </div>
              <span className="font-extrabold text-lg text-white tracking-tight">
                Digi<span className="text-amber-400">lapak</span>
              </span>
            </div>

            <p className="text-slate-300 leading-relaxed pr-2">
              Platform katalog produk digital terlengkap untuk mendownload dan membeli template website & landing page Canva berstandar profesional. Edit fleksibel tanpa koding, terbit instant!
            </p>

            <div className="flex items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-md text-[11px] font-semibold border border-emerald-500/20">
                <ShieldCheck className="w-3.5 h-3.5" />
                100% Verified Canva Templates
              </span>
            </div>
          </div>

          {/* Quick Nav Links */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-bold text-slate-100 uppercase tracking-wider text-[11px]">
              Navigasi Katalog
            </h4>
            <ul className="space-y-2">
              <li>
                <button onClick={onScrollToCatalog} className="hover:text-amber-400 transition-colors text-left">
                  Semua Template Website
                </button>
              </li>
              <li>
                <button onClick={onScrollToCatalog} className="hover:text-amber-400 transition-colors text-left">
                  Template Landing Page Bisnis
                </button>
              </li>
              <li>
                <button onClick={onScrollToCatalog} className="hover:text-amber-400 transition-colors text-left">
                  Template Katalog Toko Online
                </button>
              </li>
              <li>
                <button onClick={onScrollToCatalog} className="hover:text-amber-400 transition-colors text-left">
                  Link-in-Bio Canva Instagram & TikTok
                </button>
              </li>
              {showCmsButton && onOpenCms && (
                <li>
                  <button onClick={onOpenCms} className="text-amber-400 font-bold hover:underline transition-colors text-left flex items-center gap-1">
                    <span>⚡ Kelola CMS & Edit Produk</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Legal & Policy Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-bold text-slate-100 uppercase tracking-wider text-[11px]">
              Kebijakan & Legal
            </h4>
            <ul className="space-y-2 text-slate-300">
              <li>
                <button 
                  onClick={() => onOpenLegal('terms')} 
                  className="hover:text-amber-400 transition-colors flex items-center gap-1.5 text-left"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-400" />
                  <span>Syarat & Ketentuan</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onOpenLegal('privacy')} 
                  className="hover:text-amber-400 transition-colors flex items-center gap-1.5 text-left"
                >
                  <Lock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Kebijakan Privasi</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onOpenLegal('disclaimer')} 
                  className="hover:text-amber-400 transition-colors flex items-center gap-1.5 text-left"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-sky-400" />
                  <span>Disclaimer & Hak Cipta</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Social Media & Support Contacts */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-bold text-slate-100 uppercase tracking-wider text-[11px]">
              Hubungkan & Ikuti Media Sosial
            </h4>
            <p className="text-slate-400 text-[11px]">
              Dapatkan info diskon terbaru dan giveaway template Canva setiap minggu.
            </p>

            <div className="flex items-center gap-2 pt-1">
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500 hover:bg-emerald-500 hover:text-slate-950 text-slate-300 flex items-center justify-center transition-all"
                title="WhatsApp Support"
              >
                <PhoneCall className="w-4 h-4" />
              </a>

              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 hover:border-pink-500 hover:bg-pink-500 hover:text-white text-slate-300 flex items-center justify-center transition-all"
                title="Instagram @canvacraft.id"
              >
                <Instagram className="w-4 h-4" />
              </a>

              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 hover:border-sky-500 hover:bg-sky-500 hover:text-white text-slate-300 flex items-center justify-center transition-all"
                title="Komunitas Telegram"
              >
                <Send className="w-4 h-4" />
              </a>

              <a
                href={tikTokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-400 hover:bg-amber-400 hover:text-slate-950 text-slate-300 flex items-center justify-center transition-all"
                title="TikTok @canvacraft.id"
              >
                <Globe className="w-4 h-4" />
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="bg-slate-950/90 border-t border-slate-900 py-4 text-slate-500 text-[11px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <p>© 2026 Digilapak Studio. Seluruh Hak Cipta Dilindungi Undang-Undang.</p>
            {onToggleAdminMode && (
              <button
                onClick={onToggleAdminMode}
                title={isAdminMode ? "Matikan Akses Admin CMS" : "Akses Admin (Pintasan: Ctrl + Shift + A)"}
                className={`p-1 rounded transition-colors ${
                  isAdminMode 
                    ? 'text-amber-400 bg-amber-400/10 hover:bg-amber-400/20' 
                    : 'text-slate-700 hover:text-slate-400 opacity-60 hover:opacity-100'
                }`}
              >
                <Lock className="w-3 h-3" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 text-[10px]">
            <button 
              onClick={() => onOpenLegal('disclaimer')}
              className="text-slate-400 hover:text-amber-400 underline transition-colors"
            >
              Disclaimer Resmi
            </button>
            <span className="text-slate-700">•</span>
            <span>Digilapak bukan afiliasi atau produk resmi dari Canva Inc. Merek dagang Canva® milik Canva Pty Ltd.</span>
          </div>
        </div>
      </div>

    </footer>
  );
};

