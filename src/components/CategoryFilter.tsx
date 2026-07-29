import React from 'react';
import { Category, FilterState } from '../types';
import { 
  Grid, 
  Briefcase, 
  ShoppingBag, 
  UserCheck, 
  Calendar, 
  Utensils, 
  Sparkles, 
  Zap, 
  Package,
  Filter, 
  Tag, 
  Check, 
  SlidersHorizontal 
} from 'lucide-react';

interface CategoryFilterProps {
  categories: Category[];
  filterState: FilterState;
  onFilterChange: (updates: Partial<FilterState>) => void;
  onResetFilters: () => void;
  templateCounts: Record<string, number>;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  filterState,
  onFilterChange,
  onResetFilters,
  templateCounts,
}) => {
  // Map string icon names to Lucide icons safely
  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Briefcase': return <Briefcase className="w-4 h-4" />;
      case 'ShoppingBag': return <ShoppingBag className="w-4 h-4" />;
      case 'UserCheck': return <UserCheck className="w-4 h-4" />;
      case 'Calendar': return <Calendar className="w-4 h-4" />;
      case 'Utensils': return <Utensils className="w-4 h-4" />;
      case 'Sparkles': return <Sparkles className="w-4 h-4" />;
      case 'Zap': return <Zap className="w-4 h-4" />;
      case 'Package': return <Package className="w-4 h-4" />;
      default: return <Grid className="w-4 h-4" />;
    }
  };

  const activeFiltersCount = 
    (filterState.categoryId !== 'all' ? 1 : 0) +
    (filterState.format !== 'all' ? 1 : 0) +
    (filterState.isFreeOnly ? 1 : 0) +
    (filterState.isBestsellerOnly ? 1 : 0) +
    (filterState.selectedTag ? 1 : 0) +
    (filterState.search ? 1 : 0);

  return (
    <div className="space-y-4">
      {/* Category Pills Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
            Kategori Template Canva
          </h3>
        </div>

        {activeFiltersCount > 0 && (
          <button
            onClick={onResetFilters}
            className="text-xs text-amber-400 hover:text-amber-300 font-medium underline flex items-center gap-1"
          >
            Reset Filter ({activeFiltersCount})
          </button>
        )}
      </div>

      {/* Horizontal Scrollable Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-800">
        {categories.map((cat) => {
          const isActive = filterState.categoryId === cat.id;
          const count = templateCounts[cat.id] || 0;

          return (
            <button
              key={cat.id}
              onClick={() => onFilterChange({ categoryId: cat.id })}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 border ${
                isActive
                  ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold shadow-md shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:border-slate-700'
              }`}
            >
              <span className={isActive ? 'text-slate-950' : 'text-indigo-400'}>
                {getCategoryIcon(cat.iconName)}
              </span>
              <span>{cat.name}</span>
              <span className={`px-1.5 py-0.2 text-[10px] rounded-full font-bold ${
                isActive ? 'bg-slate-950 text-amber-300' : 'bg-slate-800 text-slate-400'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Sub-Filters / Format & Quick Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
        
        {/* Format Select */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-400" />
            Format:
          </span>
          <select
            value={filterState.format}
            onChange={(e) => onFilterChange({ format: e.target.value })}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 outline-none focus:border-amber-400"
          >
            <option value="all">Semua Format Canva</option>
            <option value="Canva Website">Canva Website</option>
            <option value="Canva Landing Page">Canva Landing Page</option>
            <option value="Canva Portofolio">Canva Portofolio</option>
            <option value="Canva Link-in-Bio">Canva Link-in-Bio</option>
          </select>
        </div>

        {/* Quick Filter Checkboxes */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => onFilterChange({ isFreeOnly: !filterState.isFreeOnly })}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 border ${
              filterState.isFreeOnly
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
              filterState.isFreeOnly ? 'bg-emerald-500 border-emerald-500 text-slate-950' : 'border-slate-600'
            }`}>
              {filterState.isFreeOnly && <Check className="w-3 h-3 stroke-[3]" />}
            </span>
            <span>Template Gratis</span>
          </button>

          <button
            onClick={() => onFilterChange({ isBestsellerOnly: !filterState.isBestsellerOnly })}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 border ${
              filterState.isBestsellerOnly
                ? 'bg-amber-500/20 text-amber-300 border-amber-500'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
              filterState.isBestsellerOnly ? 'bg-amber-400 border-amber-400 text-slate-950' : 'border-slate-600'
            }`}>
              {filterState.isBestsellerOnly && <Check className="w-3 h-3 stroke-[3]" />}
            </span>
            <span>Bestseller 🔥</span>
          </button>

          {filterState.selectedTag && (
            <div className="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-xs font-semibold flex items-center gap-1">
              <Tag className="w-3 h-3" />
              <span>#{filterState.selectedTag}</span>
              <button
                onClick={() => onFilterChange({ selectedTag: '' })}
                className="ml-1 hover:text-white"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
