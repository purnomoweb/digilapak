import React from 'react';
import { Template } from '../types';
import { formatRupiah } from '../utils/seoAnalytics';
import { X, Heart, ExternalLink, Trash2, ShoppingBag } from 'lucide-react';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  wishlistTemplates: Template[];
  onRemoveWishlist: (id: string) => void;
  onSelectTemplate: (template: Template) => void;
  onClearAll: () => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  onClose,
  wishlistTemplates,
  onRemoveWishlist,
  onSelectTemplate,
  onClearAll,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/80 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
      
      <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 text-slate-100 flex flex-col h-full shadow-2xl">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-amber-400 fill-amber-400" />
            <h3 className="font-bold text-sm text-white">
              Template Favorit Saya ({wishlistTemplates.length})
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {wishlistTemplates.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-800 text-slate-500 flex items-center justify-center mx-auto">
                <Heart className="w-6 h-6" />
              </div>
              <p className="text-xs text-slate-400">
                Belum ada template yang disimpan di daftar favorit.
              </p>
            </div>
          ) : (
            wishlistTemplates.map((template) => (
              <div
                key={template.id}
                className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex items-center gap-3 hover:border-slate-700 transition-colors"
              >
                <div className="w-20 aspect-[16/10] rounded-xl overflow-hidden shrink-0 bg-slate-900">
                  <img src={template.thumbnail} alt={template.title} className="w-full h-full object-cover" />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <h4 
                    onClick={() => {
                      onSelectTemplate(template);
                      onClose();
                    }}
                    className="text-xs font-bold text-slate-200 truncate cursor-pointer hover:text-amber-300"
                  >
                    {template.title}
                  </h4>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-400">
                      {formatRupiah(template.price)}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium">
                      {template.format}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onRemoveWishlist(template.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors"
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {wishlistTemplates.length > 0 && (
          <div className="p-4 border-t border-slate-800 bg-slate-950 space-y-2">
            <button
              onClick={onClearAll}
              className="w-full py-2 text-xs font-semibold text-rose-400 hover:text-rose-300 transition-colors text-center"
            >
              Kosongkan Semua Favorit
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
