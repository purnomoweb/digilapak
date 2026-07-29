import React, { useState } from 'react';
import { Template, FilterState } from '../types';
import { TemplateCard } from './TemplateCard';
import { 
  ArrowUpDown, 
  Grid3X3, 
  List, 
  Sparkles, 
  SearchX, 
  RotateCcw,
  SlidersHorizontal 
} from 'lucide-react';

interface TemplateGridProps {
  templates: Template[];
  filterState: FilterState;
  onFilterChange: (updates: Partial<FilterState>) => void;
  onSelectTemplate: (template: Template) => void;
  wishlistIds: string[];
  onToggleWishlist: (template: Template) => void;
  onResetFilters: () => void;
}

export const TemplateGrid: React.FC<TemplateGridProps> = ({
  templates,
  filterState,
  onFilterChange,
  onSelectTemplate,
  wishlistIds,
  onToggleWishlist,
  onResetFilters,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  return (
    <div id="katalog-section" className="space-y-6">
      
      {/* Top Header Controls: Count, Sort, Grid/List Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <span>Koleksi Template Canva</span>
            <span className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2.5 py-0.5 rounded-full font-bold">
              {templates.length} Produk Ditemukan
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Pilih template yang sesuai industri Anda dan dapatkan tautan akses Canva instan.
          </p>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <select
              value={filterState.sortBy}
              onChange={(e) => onFilterChange({ sortBy: e.target.value as FilterState['sortBy'] })}
              className="bg-transparent text-slate-200 text-xs font-semibold outline-none cursor-pointer"
            >
              <option value="popular" className="bg-slate-900">Terpopuler & Bestseller</option>
              <option value="newest" className="bg-slate-900">Terbaru Added</option>
              <option value="price_low" className="bg-slate-900">Harga Terendah</option>
              <option value="price_high" className="bg-slate-900">Harga Tertinggi</option>
              <option value="rating" className="bg-slate-900">Ulasan & Popularitas</option>
            </select>
          </div>

          {/* Grid vs List View Switcher */}
          <div className="hidden sm:flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Tampilan Grid"
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Tampilan List Compact"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid or Empty State */}
      {templates.length === 0 ? (
        <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-3xl p-12 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto text-amber-400">
            <SearchX className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-200">Template Tidak Ditemukan</h3>
            <p className="text-xs text-slate-400">
              Tidak ada template Canva yang cocok dengan pencarian atau filter yang Anda pilih.
            </p>
          </div>
          <button
            onClick={onResetFilters}
            className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl transition-all inline-flex items-center gap-1.5 shadow-md"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Semua Filter</span>
          </button>
        </div>
      ) : (
        <div className={
          viewMode === 'grid'
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            : "space-y-4"
        }>
          {templates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onSelect={onSelectTemplate}
              isWishlisted={wishlistIds.includes(template.id)}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      )}

    </div>
  );
};
