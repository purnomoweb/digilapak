import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Search, 
  CheckCircle2, 
  Zap, 
  Layers, 
  MousePointerClick,
  ShieldCheck,
  TrendingUp
} from 'lucide-react';

interface HeroBannerProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectTag: (tag: string) => void;
  onScrollToCatalog: () => void;
  totalTemplates: number;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  searchQuery,
  onSearchChange,
  onSelectTag,
  onScrollToCatalog,
  totalTemplates,
}) => {
  const popularTags = ['Landing Page', 'Toko Online', 'SaaS', 'Portofolio', 'Wedding', 'Kuliner', 'Linkinbio'];
  const [localSearch, setLocalSearch] = useState(searchQuery || '');

  // Reset local state if searchQuery is cleared externally
  useEffect(() => {
    if (searchQuery === '') {
      setLocalSearch('');
    }
  }, [searchQuery]);

  const handleInputChange = (val: string) => {
    setLocalSearch(val);
    onSearchChange(val);
  };

  const handleSearchSubmit = () => {
    onSearchChange(localSearch);
    onScrollToCatalog();
  };

  return (
    <section className="relative overflow-hidden bg-slate-950 pt-10 pb-16 border-b border-slate-800 text-slate-100">
      {/* Glow Effects */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-24 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-medium text-amber-300 shadow-inner">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Koleksi Template Canva Digital Paling Lengkap 2026</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          {/* Heading */}
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Template Website & Landing Page{' '}
            <span className="bg-gradient-to-r from-amber-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
              Canva Siap Pakai
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            Solusi praktis untuk UMKM, Agensi, dan Kreator! Tingkatkan konversi penjualan tanpa perlu menyewa web developer mahal. 
            <strong className="text-slate-100 font-semibold"> Cukup drag-and-drop di Canva</strong>, terbitkan dalam hitungan menit.
          </p>

          {/* Main Search Bar */}
          <div className="pt-2 max-w-2xl mx-auto">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-300"></div>
              <div className="relative flex items-center bg-slate-900 rounded-xl border border-slate-700/80 p-2 shadow-2xl">
                <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
                <input
                  type="text"
                  value={localSearch}
                  onChange={(e) => handleInputChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSearchSubmit();
                  }}
                  placeholder="Cari kata kunci (misal: landing page bisnis, fashion, wedding)..."
                  className="w-full bg-transparent text-slate-100 text-sm px-3 py-2 outline-none placeholder:text-slate-500"
                />
                <button
                  onClick={handleSearchSubmit}
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-md transition-all shrink-0 flex items-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Cari Template</span>
                </button>
              </div>
            </div>

            {/* Popular Tags */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-slate-400 font-medium">Paling Dicari:</span>
              {popularTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => {
                    onSelectTag(tag);
                    onScrollToCatalog();
                  }}
                  className="px-2.5 py-1 rounded-md bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-amber-300 transition-colors"
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          {/* Feature Highlights Grid */}
          <div className="pt-6 grid grid-cols-2 md:grid-cols-4 gap-3 text-left">
            <div className="bg-slate-900/60 border border-slate-800/80 p-3.5 rounded-xl flex items-start gap-3">
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 shrink-0">
                <MousePointerClick className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200">Drag & Drop Canva</h4>
                <p className="text-[11px] text-slate-400">Edit teks, gambar, & warna tanpa koding</p>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800/80 p-3.5 rounded-xl flex items-start gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200">Lisensi Komersial</h4>
                <p className="text-[11px] text-slate-400">Aman dipakai jualan & proyek klien</p>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800/80 p-3.5 rounded-xl flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200">Akses Instan</h4>
                <p className="text-[11px] text-slate-400">Link template langsung terbuka otomatis</p>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800/80 p-3.5 rounded-xl flex items-start gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 shrink-0">
                <Sparkles className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200">{totalTemplates}+ Template</h4>
                <p className="text-[11px] text-slate-400 font-medium">Koleksi terupdate & responsif HP</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
