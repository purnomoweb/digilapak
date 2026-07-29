import React, { useState } from 'react';
import { SeoConfig, Template } from '../types';
import { generateProductJsonLd, generateWebsiteJsonLd } from '../utils/seoAnalytics';
import { X, Code2, Search, Copy, Check, Eye, Globe } from 'lucide-react';

interface SeoSchemaModalProps {
  isOpen: boolean;
  onClose: () => void;
  seoConfig: SeoConfig;
  sampleTemplate?: Template;
}

export const SeoSchemaModal: React.FC<SeoSchemaModalProps> = ({
  isOpen,
  onClose,
  seoConfig,
  sampleTemplate,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'preview' | 'website_schema' | 'product_schema'>('preview');
  const [copied, setCopied] = useState(false);

  const websiteSchema = generateWebsiteJsonLd(seoConfig);
  const productSchema = sampleTemplate ? generateProductJsonLd(sampleTemplate, seoConfig) : null;

  const currentJsonLd = activeTab === 'website_schema'
    ? JSON.stringify(websiteSchema, null, 2)
    : productSchema
    ? JSON.stringify(productSchema, null, 2)
    : '';

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentJsonLd);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl text-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-sm text-white">
              Fitur SEO & Analitik Schema.org (JSON-LD Inspector)
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="p-3 bg-slate-950/50 border-b border-slate-800 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('preview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'preview' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Google Search Preview</span>
          </button>

          <button
            onClick={() => setActiveTab('website_schema')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'website_schema' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>WebSite Schema JSON-LD</span>
          </button>

          {sampleTemplate && (
            <button
              onClick={() => setActiveTab('product_schema')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'product_schema' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Product Schema JSON-LD</span>
            </button>
          )}
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          
          {activeTab === 'preview' ? (
            <div className="space-y-4">
              <span className="text-xs text-slate-400 font-semibold block">
                Simulasi Hasil Pencarian Google (SERP Preview Card):
              </span>

              {/* SERP Card Mockup */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1 font-sans">
                <div className="flex items-center gap-2 text-[11px] text-slate-400 truncate">
                  <Globe className="w-3.5 h-3.5 text-emerald-400" />
                  <span>https://canvacraft.id › catalog</span>
                </div>
                <h4 className="text-base font-bold text-sky-400 hover:underline cursor-pointer leading-tight">
                  {seoConfig.siteTitle}
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                  {seoConfig.siteDescription}
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-amber-400 block">Keywords SEO Utama:</span>
                <p className="text-xs text-slate-300 font-mono bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                  {seoConfig.keywords}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">
                  &lt;script type="application/ld+json"&gt;
                </span>

                <button
                  onClick={handleCopyCode}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold flex items-center gap-1"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Tersalin!' : 'Salin JSON-LD'}</span>
                </button>
              </div>

              <pre className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs text-emerald-400 font-mono overflow-x-auto leading-relaxed max-h-80">
                {currentJsonLd}
              </pre>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
