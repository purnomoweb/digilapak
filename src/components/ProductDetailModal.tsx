import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Template } from '../types';
import { formatRupiah, logAnalyticsEvent } from '../utils/seoAnalytics';
import { 
  X, 
  CheckCircle2, 
  ExternalLink, 
  Smartphone, 
  Monitor, 
  Copy, 
  Check, 
  Share2, 
  MessageSquare, 
  Layers, 
  ShieldCheck, 
  Building2, 
  Heart,
  ShoppingCart,
  Sparkles,
  FileText
} from 'lucide-react';

interface ProductDetailModalProps {
  template: Template | null;
  onClose: () => void;
  isWishlisted: boolean;
  onToggleWishlist: (template: Template) => void;
  allTemplates: Template[];
  onSelectRelated: (template: Template) => void;
  whatsappNumber: string;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  template,
  onClose,
  isWishlisted,
  onToggleWishlist,
  allTemplates,
  onSelectRelated,
  whatsappNumber,
}) => {
  if (!template) return null;

  const [activeImage, setActiveImage] = useState<string>(template.thumbnail);
  const [deviceFrame, setDeviceFrame] = useState<'desktop' | 'mobile'>('desktop');
  const [copiedLink, setCopiedLink] = useState(false);
  const modalContentRef = useRef<HTMLDivElement>(null);

  const isBundle = useMemo(() => {
    if (!template) return false;
    return template.categoryId === 'bundle' || 
      template.tags?.some(t => t.toLowerCase() === 'bundle') || 
      template.title.toLowerCase().includes('bundle');
  }, [template]);

  // Deduplicate gallery images so clicking thumbnails never selects multiple duplicate items
  const allGalleryImages = useMemo(() => {
    if (!template) return [];
    const list = [template.thumbnail, ...(template.gallery || [])].filter(Boolean);
    return Array.from(new Set(list));
  }, [template]);

  // Reset active image & scroll to top whenever selected template changes
  useEffect(() => {
    if (template) {
      setActiveImage(template.thumbnail);
      setDeviceFrame('desktop');
      if (modalContentRef.current) {
        modalContentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [template?.id]);

  const discountPercent = template.originalPrice > template.price && template.price > 0
    ? Math.round(((template.originalPrice - template.price) / template.originalPrice) * 100)
    : 0;

  const handleCopyLink = () => {
    const productSlug = template.slug || template.id;
    const url = `${window.location.origin}${window.location.pathname}?template=${encodeURIComponent(productSlug)}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);

    logAnalyticsEvent({
      type: 'share',
      targetTitle: template.title,
      details: 'Copied link to clipboard',
    });
  };

  const handleBuyClick = () => {
    logAnalyticsEvent({
      type: 'buy_click',
      targetTitle: template.title,
      details: `Price: ${template.price}`,
    });

    const buyUrl = template.sociabuzzUrl || 'https://sociabuzz.com';
    window.open(buyUrl, '_blank', 'noopener,noreferrer');
  };

  const handleWhatsAppBuy = () => {
    const text = `Halo Admin Digilapak, saya berminat membeli/mengakses template Canva:\n\n*${template.title}*\nHarga: ${formatRupiah(template.price)}\nFormat: ${template.format}\n\nMohon petunjuk langkah pembelian & pengirimannya. Terima kasih!`;
    const waUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');

    logAnalyticsEvent({
      type: 'buy_click',
      targetTitle: template.title,
      details: 'WhatsApp checkout link clicked',
    });
  };

  // Share social URLs
  const productShareParam = encodeURIComponent(template.slug || template.id);
  const currentUrl = encodeURIComponent(`${window.location.origin}${window.location.pathname}?template=${productShareParam}`);
  const shareTitle = encodeURIComponent(`Cek Template Canva ${template.title}! Bagus & Siap Pakai:`);

  const relatedTemplates = allTemplates
    .filter(t => t.id !== template.id && (t.categoryId === template.categoryId || t.format === template.format))
    .slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      
      <div className="relative w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl text-slate-100 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Header Bar */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950/90 sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold">
              {template.format}
            </span>
            {template.badge && (
              <span className="px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 text-xs font-extrabold uppercase">
                {template.badge}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleWishlist(template)}
              className={`p-2 rounded-xl border transition-all ${
                isWishlisted
                  ? 'bg-amber-400 border-amber-400 text-slate-950 font-bold'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-amber-400'
              }`}
              title="Tambah Favorit"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-slate-950' : ''}`} />
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div ref={modalContentRef} className="overflow-y-auto p-4 sm:p-6 space-y-8 flex-1">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Interactive Screen Preview & Gallery */}
            <div className="lg:col-span-7 space-y-4">
              
              {/* Frame Controls Toggle */}
              <div className="flex items-center justify-between bg-slate-950 p-2 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400 font-semibold pl-2">Mode Tampilan Interactive:</span>
                <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                  <button
                    onClick={() => setDeviceFrame('desktop')}
                    className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all ${
                      deviceFrame === 'desktop' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Desktop</span>
                  </button>
                  <button
                    onClick={() => setDeviceFrame('mobile')}
                    className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all ${
                      deviceFrame === 'mobile' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile HP</span>
                  </button>
                </div>
              </div>

              {/* Main Preview Screen */}
              <div className="relative bg-slate-950 rounded-2xl p-4 border border-slate-800 shadow-inner flex items-center justify-center min-h-[300px]">
                {deviceFrame === 'desktop' ? (
                  /* Laptop/Desktop Frame */
                  <div key="desktop-frame" className="w-full bg-slate-900 rounded-xl overflow-hidden border border-slate-700 shadow-2xl">
                    <div className="bg-slate-800 px-3 py-2 flex items-center gap-2 border-b border-slate-700">
                      <div className="flex gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                      </div>
                      <div className="bg-slate-950 px-3 py-0.5 rounded-md text-[10px] text-slate-400 font-mono flex-1 truncate text-center">
                        {isBundle 
                          ? 'https://digilapak.com/paket/' + template.slug 
                          : (template.demoPreviewUrl || 'https://digilapak-preview.my.canva.site/' + template.slug)}
                      </div>
                    </div>
                    <div className="aspect-[16/10] overflow-hidden">
                      <img
                        src={activeImage}
                        alt={template.title}
                        className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </div>
                ) : (
                  /* Mobile Smartphone Frame */
                  <div key="mobile-frame" className="w-[260px] bg-slate-900 rounded-[36px] p-3 border-4 border-slate-700 shadow-2xl">
                    <div className="w-20 h-4 bg-slate-800 rounded-full mx-auto mb-2" />
                    <div className="aspect-[9/16] rounded-[24px] overflow-hidden border border-slate-800">
                      <img
                        src={activeImage}
                        alt={template.title}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Thumbnails Gallery Slider (Deduplicated Unique Images) */}
              {allGalleryImages.length > 0 && (
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                    Galeri Tangkapan Layar Halaman:
                  </span>
                  <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
                    {allGalleryImages.map((imgUrl, idx) => (
                      <button
                        key={`${imgUrl}-${idx}`}
                        onClick={() => setActiveImage(imgUrl)}
                        className={`relative aspect-[16/10] w-24 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                          activeImage === imgUrl ? 'border-amber-400 scale-105 shadow-md shadow-amber-500/20' : 'border-slate-800 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={imgUrl} alt={`Preview screenshot ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Features List */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  Fitur Unggulan Template:
                </h4>
                <ul className="space-y-2 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
                  {template.features.map((feat, idx) => (
                    <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Target Industries */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-amber-400" />
                  Cocok Digunakan Untuk:
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {template.industries.map((ind, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-md bg-slate-950 border border-slate-800 text-[11px] font-medium text-slate-300">
                      {ind}
                    </span>
                  ))}
                </div>
              </div>

            </div>

            {/* Right Column: Product Details, Price Card, CTA */}
            <div className="lg:col-span-5 space-y-5">
              
              {/* Product Header */}
              <div className="space-y-2">
                <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-snug tracking-tight">
                  {template.title}
                </h2>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
                  <span className="text-amber-300 font-semibold">🔥 {template.salesCount}x Terjual</span>

                  <span className="text-slate-500">•</span>
                  <div className="flex items-center gap-1 text-slate-300">
                    <FileText className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{template.pagesCount} Halaman/Slide</span>
                  </div>
                </div>
              </div>

              {/* PROMINENT PRICE CARD */}
              <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/40 p-5 rounded-2xl border border-amber-500/30 shadow-xl space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold uppercase tracking-wider">
                  <span>Harga Template & Lisensi:</span>
                  <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 text-[10px]">
                    Lisensi {template.license}
                  </span>
                </div>

                <div className="flex items-baseline gap-3 flex-wrap">
                  {template.price === 0 ? (
                    <span className="text-3xl font-extrabold text-emerald-400 tracking-tight">
                      GRATIS
                    </span>
                  ) : (
                    <span className="text-3xl font-extrabold text-amber-400 tracking-tight">
                      {formatRupiah(template.price)}
                    </span>
                  )}

                  {template.originalPrice > template.price && (
                    <span className="text-sm font-medium text-slate-400 line-through">
                      {formatRupiah(template.originalPrice)}
                    </span>
                  )}

                  {discountPercent > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold">
                      Hemat {formatRupiah(template.originalPrice - template.price)} ({discountPercent}% OFF)
                    </span>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Akses Selamanya & 100% Bebas Edit</span>
                  </div>
                  <span className="text-slate-500">Format: {template.format}</span>
                </div>
              </div>

              {/* Description / Summary */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Deskripsi Singkat:
                </h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-950/50 p-3.5 rounded-xl border border-slate-800">
                  {template.description || template.summary}
                </p>
              </div>

              {/* Action CTA Buttons */}
              <div className="space-y-3 pt-2">
                <button
                  onClick={handleBuyClick}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-extrabold text-sm shadow-xl shadow-amber-500/20 transition-all flex items-center justify-center gap-2 group"
                >
                  <ShoppingCart className="w-5 h-5 text-slate-950" />
                  <span>Beli Sekarang via SociaBuzz</span>
                  <ExternalLink className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={handleWhatsAppBuy}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Beli / Tanya via WhatsApp</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyLink}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 border border-slate-700"
                  >
                    {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
                    <span>{copiedLink ? 'Link Tersalin!' : 'Salin Link Page'}</span>
                  </button>

                  {!isBundle && template.demoPreviewUrl && (
                    <a
                      href={template.demoPreviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors flex items-center gap-1 border border-slate-700"
                    >
                      <Monitor className="w-4 h-4 text-indigo-400" />
                      <span>Live Demo</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Social Share Section */}
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                  Bagikan Template Ini:
                </span>
                <div className="flex items-center gap-2">
                  <a
                    href={`https://api.whatsapp.com/send?text=${shareTitle}%20${currentUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white transition-colors"
                    title="Bagikan ke WhatsApp"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${currentUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white transition-colors"
                    title="Bagikan ke Facebook"
                  >
                    <Share2 className="w-4 h-4" />
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?url=${currentUrl}&text=${shareTitle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-white transition-colors"
                    title="Bagikan ke Twitter / X"
                  >
                    <Share2 className="w-4 h-4" />
                  </a>
                </div>
              </div>

            </div>

          </div>

          {/* Related Templates Recommendation */}
          {relatedTemplates.length > 0 && (
            <div className="pt-8 border-t border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Template Serupa Yang Mungkin Anda Sukai
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedTemplates.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => {
                      onSelectRelated(rel);
                      if (modalContentRef.current) {
                        modalContentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className="bg-slate-950 p-3 rounded-2xl border border-slate-800 hover:border-indigo-500/50 cursor-pointer group transition-all"
                  >
                    <div className="aspect-[16/10] rounded-xl overflow-hidden mb-2">
                      <img src={rel.thumbnail} alt={rel.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    </div>
                    <h4 className="text-xs font-bold text-slate-200 line-clamp-1 group-hover:text-amber-300">
                      {rel.title}
                    </h4>
                    <div className="flex justify-between items-center mt-1 text-xs">
                      <span className="text-amber-400 font-bold">{formatRupiah(rel.price)}</span>
                      <span className="text-[10px] text-slate-500">{rel.format}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
