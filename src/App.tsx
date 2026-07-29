import React, { useState, useEffect, useMemo } from 'react';
import { Template, Category, FilterState, ContactMessage, SeoConfig } from './types';
import { INITIAL_TEMPLATES, INITIAL_CATEGORIES, DEFAULT_SEO_CONFIG } from './data/mockTemplates';
import { 
  logAnalyticsEvent, 
  updateMetaTags, 
  generateProductJsonLd, 
  generateWebsiteJsonLd, 
  formatRupiah 
} from './utils/seoAnalytics';

import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { CategoryFilter } from './components/CategoryFilter';
import { TemplateGrid } from './components/TemplateGrid';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ContactSection } from './components/ContactSection';
import { FaqSection } from './components/FaqSection';
import { WishlistDrawer } from './components/WishlistDrawer';
import { Footer } from './components/Footer';
import { LegalModal, LegalTab } from './components/LegalModal';
import { CmsModal } from './components/CmsModal';
import { 
  initializeFirestoreSeed, 
  subscribeToTemplates, 
  subscribeToCategories, 
  subscribeToSeoConfig, 
  subscribeToMessages, 
  saveMessageDoc, 
  syncTemplatesToFirestore, 
  syncCategoriesToFirestore, 
  saveSeoConfigDoc 
} from './lib/firebase';

const STORAGE_KEYS = {
  TEMPLATES: 'canvacraft_templates_v1',
  CATEGORIES: 'canvacraft_categories_v1',
  MESSAGES: 'canvacraft_messages_v1',
  WISHLIST: 'canvacraft_wishlist_v1',
  SEO: 'canvacraft_seo_v1',
};

export default function App() {
  const [templates, setTemplates] = useState<Template[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TEMPLATES);
      return saved ? JSON.parse(saved) : INITIAL_TEMPLATES;
    } catch {
      return INITIAL_TEMPLATES;
    }
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
    } catch {
      return INITIAL_CATEGORIES;
    }
  });

  const [messages, setMessages] = useState<ContactMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [seoConfig, setSeoConfig] = useState<SeoConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SEO);
      return saved ? JSON.parse(saved) : DEFAULT_SEO_CONFIG;
    } catch {
      return DEFAULT_SEO_CONFIG;
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.WISHLIST);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Filters State
  const [filterState, setFilterState] = useState<FilterState>({
    search: '',
    categoryId: 'all',
    format: 'all',
    minPrice: 0,
    maxPrice: 500000,
    sortBy: 'popular',
    isFreeOnly: false,
    isBestsellerOnly: false,
    selectedTag: '',
  });

  // Modal Controls
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isLegalOpen, setIsLegalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab>('terms');
  const [isCmsOpen, setIsCmsOpen] = useState(false);

  // Admin Mode state (Hidden by default for regular visitors)
  const [isAdminMode, setIsAdminMode] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('admin') === 'true' || params.get('cms') === 'true' || window.location.hash === '#admin') {
        localStorage.setItem('admin_mode', 'true');
        return true;
      }
      return localStorage.getItem('admin_mode') === 'true';
    } catch {
      return false;
    }
  });

  // Keyboard shortcut Ctrl+Shift+A or Cmd+Shift+A to toggle admin mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setIsAdminMode(prev => {
          const next = !prev;
          if (next) {
            localStorage.setItem('admin_mode', 'true');
          } else {
            localStorage.removeItem('admin_mode');
          }
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleOpenCms = () => {
    setIsAdminMode(true);
    localStorage.setItem('admin_mode', 'true');
    setIsCmsOpen(true);
  };

  const handleToggleAdminMode = () => {
    setIsAdminMode(prev => {
      const next = !prev;
      if (next) {
        localStorage.setItem('admin_mode', 'true');
        setIsCmsOpen(true);
      } else {
        localStorage.removeItem('admin_mode');
        setIsCmsOpen(false);
      }
      return next;
    });
  };

  const handleOpenLegal = (tab: LegalTab) => {
    setLegalTab(tab);
    setIsLegalOpen(true);
  };

  // Real-time Firestore synchronization & seed on boot
  useEffect(() => {
    // Seed initial data if Firestore collections are empty
    initializeFirestoreSeed(INITIAL_TEMPLATES, INITIAL_CATEGORIES, DEFAULT_SEO_CONFIG);

    // Subscribe to real-time updates for templates, categories, seoConfig, and messages
    const unsubTemplates = subscribeToTemplates((remoteTemplates) => {
      if (remoteTemplates && remoteTemplates.length > 0) {
        setTemplates(remoteTemplates);
      }
    });

    const unsubCategories = subscribeToCategories((remoteCategories) => {
      if (remoteCategories && remoteCategories.length > 0) {
        setCategories(remoteCategories);
      }
    });

    const unsubSeo = subscribeToSeoConfig((remoteSeo) => {
      if (remoteSeo) {
        setSeoConfig(remoteSeo);
      }
    });

    const unsubMessages = subscribeToMessages((remoteMessages) => {
      if (remoteMessages) {
        setMessages(remoteMessages);
      }
    });

    return () => {
      unsubTemplates();
      unsubCategories();
      unsubSeo();
      unsubMessages();
    };
  }, []);

  const handleResetDefaultData = async () => {
    localStorage.removeItem(STORAGE_KEYS.TEMPLATES);
    localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
    localStorage.removeItem(STORAGE_KEYS.SEO);

    setTemplates(INITIAL_TEMPLATES);
    setCategories(INITIAL_CATEGORIES);
    setSeoConfig(DEFAULT_SEO_CONFIG);

    await syncTemplatesToFirestore(INITIAL_TEMPLATES);
    await syncCategoriesToFirestore(INITIAL_CATEGORIES);
    await saveSeoConfigDoc(DEFAULT_SEO_CONFIG);
  };

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
  }, [templates]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  }, [messages]);

  // Dynamic SEO & Meta Tags Handler
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SEO, JSON.stringify(seoConfig));

    if (selectedTemplate) {
      // 1. Product Detail View
      const title = `${selectedTemplate.title} — Digilapak Canva Template`;
      const description = `${selectedTemplate.summary} Lisensi ${selectedTemplate.license}. Harga: ${formatRupiah(selectedTemplate.price)}. Edit mudah di Canva tanpa koding.`;
      const keywords = `${selectedTemplate.tags.join(', ')}, ${selectedTemplate.format}, template canva, ${selectedTemplate.industries.join(', ')}, ${seoConfig.keywords}`;
      const canonicalUrl = `${window.location.origin}/?template=${selectedTemplate.slug}`;
      const jsonLd = generateProductJsonLd(selectedTemplate, seoConfig);

      updateMetaTags({
        title,
        description,
        keywords,
        ogImage: selectedTemplate.thumbnail,
        ogType: 'product',
        canonicalUrl,
        jsonLd,
        authorName: seoConfig.authorName,
      });
    } else if (filterState.search.trim() !== '') {
      // 2. Active Search View
      const query = filterState.search.trim();
      const title = `Cari "${query}" — Digilapak Katalog Canva`;
      const description = `Menampilkan hasil pencarian template Canva untuk "${query}". Koleksi template website & landing page responsif, edit langsung tanpa koding.`;
      const keywords = `${query}, cari template canva, ${seoConfig.keywords}`;
      const canonicalUrl = `${window.location.origin}/?search=${encodeURIComponent(query)}`;
      const jsonLd = generateWebsiteJsonLd(seoConfig);

      updateMetaTags({
        title,
        description,
        keywords,
        ogImage: seoConfig.ogImage,
        ogType: 'website',
        canonicalUrl,
        jsonLd,
        authorName: seoConfig.authorName,
      });
    } else if (filterState.categoryId !== 'all') {
      // 3. Category Filter View
      const activeCategory = categories.find(c => c.id === filterState.categoryId);
      const categoryName = activeCategory ? activeCategory.name : filterState.categoryId;
      const title = `Template ${categoryName} Canva — Digilapak`;
      const description = `Koleksi template ${categoryName} Canva pilihan: ${activeCategory?.description || seoConfig.siteDescription}. Bebas kustomisasi & siap pakai untuk bisnis Anda.`;
      const keywords = `template ${categoryName.toLowerCase()}, landing page ${categoryName.toLowerCase()}, ${seoConfig.keywords}`;
      const canonicalUrl = `${window.location.origin}/?category=${filterState.categoryId}`;
      const jsonLd = generateWebsiteJsonLd(seoConfig);

      updateMetaTags({
        title,
        description,
        keywords,
        ogImage: seoConfig.ogImage,
        ogType: 'website',
        canonicalUrl,
        jsonLd,
        authorName: seoConfig.authorName,
      });
    } else {
      // 4. Default Homepage View
      const jsonLd = generateWebsiteJsonLd(seoConfig);

      updateMetaTags({
        title: seoConfig.siteTitle,
        description: seoConfig.siteDescription,
        keywords: seoConfig.keywords,
        ogImage: seoConfig.ogImage,
        ogType: 'website',
        canonicalUrl: window.location.origin,
        jsonLd,
        authorName: seoConfig.authorName,
      });
    }
  }, [seoConfig, selectedTemplate, filterState.search, filterState.categoryId, categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  // Log initial page view
  useEffect(() => {
    logAnalyticsEvent({
      type: 'view_product',
      details: 'Homepage catalog loaded',
    });
  }, []);

  // Filter Update Handler
  const handleFilterChange = (updates: Partial<FilterState>) => {
    setFilterState(prev => {
      const next = { ...prev, ...updates };
      if (updates.search) {
        logAnalyticsEvent({
          type: 'search',
          targetTitle: updates.search,
          details: `Query: ${updates.search}`,
        });
      }
      return next;
    });
  };

  const handleResetFilters = () => {
    setFilterState({
      search: '',
      categoryId: 'all',
      format: 'all',
      minPrice: 0,
      maxPrice: 500000,
      sortBy: 'popular',
      isFreeOnly: false,
      isBestsellerOnly: false,
      selectedTag: '',
    });
  };

  // Toggle Wishlist
  const handleToggleWishlist = (template: Template) => {
    setWishlistIds(prev => {
      const exists = prev.includes(template.id);
      const next = exists ? prev.filter(id => id !== template.id) : [...prev, template.id];
      logAnalyticsEvent({
        type: 'wishlist_toggle',
        targetTitle: template.title,
        details: exists ? 'Removed' : 'Added',
      });
      return next;
    });
  };

  // Deep linking: Open product modal from URL parameter on initial load or when templates change
  useEffect(() => {
    if (templates.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const templateParam = params.get('template') || params.get('p') || params.get('product');

    if (templateParam) {
      const decodedParam = decodeURIComponent(templateParam);
      const found = templates.find(t => 
        t.slug === templateParam || 
        t.id === templateParam || 
        t.slug === decodedParam || 
        t.id === decodedParam
      );
      if (found) {
        setSelectedTemplate(found);
      }
    }
  }, [templates]);

  // Handle browser back/forward buttons (popstate)
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const templateParam = params.get('template') || params.get('p') || params.get('product');
      if (templateParam && templates.length > 0) {
        const decodedParam = decodeURIComponent(templateParam);
        const found = templates.find(t => 
          t.slug === templateParam || 
          t.id === templateParam || 
          t.slug === decodedParam || 
          t.id === decodedParam
        );
        if (found) {
          setSelectedTemplate(found);
          return;
        }
      }
      setSelectedTemplate(null);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [templates]);

  // Select Template Detail & update URL search parameter
  const handleSelectTemplate = (template: Template) => {
    setSelectedTemplate(template);

    try {
      const url = new URL(window.location.href);
      const targetParam = template.slug || template.id;
      if (url.searchParams.get('template') !== targetParam) {
        url.searchParams.set('template', targetParam);
        window.history.pushState({ templateId: template.id }, '', url.toString());
      }
    } catch (e) {
      console.warn('URL update error:', e);
    }

    logAnalyticsEvent({
      type: 'view_product',
      targetTitle: template.title,
      details: `Opened detail modal for ${template.id}`,
    });
  };

  // Close Template Detail & clean URL search parameter
  const handleCloseTemplateModal = () => {
    setSelectedTemplate(null);

    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('template') || url.searchParams.has('p') || url.searchParams.has('product')) {
        url.searchParams.delete('template');
        url.searchParams.delete('p');
        url.searchParams.delete('product');
        const nextUrl = url.pathname + (url.search ? url.search : '') + url.hash;
        window.history.pushState({}, '', nextUrl);
      }
    } catch (e) {
      console.warn('URL clean error:', e);
    }
  };

  // Add Contact Message
  const handleSendMessage = async (msg: Omit<ContactMessage, 'id' | 'status' | 'createdAt'>) => {
    const newMsg: ContactMessage = {
      ...msg,
      id: 'msg-' + Date.now(),
      status: 'Unread',
      createdAt: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    await saveMessageDoc(newMsg);
    setMessages(prev => [newMsg, ...prev]);
  };

  // Calculate Template Counts per Category
  const templateCounts = useMemo(() => {
    const counts: Record<string, number> = { all: templates.length };
    templates.forEach(t => {
      counts[t.categoryId] = (counts[t.categoryId] || 0) + 1;
    });
    return counts;
  }, [templates]);

  // Filtered Templates Logic
  const filteredTemplates = useMemo(() => {
    return templates.filter(t => {
      if (!t.isPublished) return false;

      // Search Filter
      if (filterState.search) {
        const query = filterState.search.toLowerCase();
        const matchesTitle = t.title.toLowerCase().includes(query);
        const matchesSummary = t.summary.toLowerCase().includes(query);
        const matchesDesc = t.description.toLowerCase().includes(query);
        const matchesTag = t.tags.some(tag => tag.toLowerCase().includes(query));
        if (!matchesTitle && !matchesSummary && !matchesDesc && !matchesTag) {
          return false;
        }
      }

      // Category Filter
      if (filterState.categoryId !== 'all' && t.categoryId !== filterState.categoryId) {
        return false;
      }

      // Format Filter
      if (filterState.format !== 'all' && t.format !== filterState.format) {
        return false;
      }

      // Free Only
      if (filterState.isFreeOnly && t.price > 0) {
        return false;
      }

      // Bestseller Only
      if (filterState.isBestsellerOnly && t.badge !== 'BESTSELLER') {
        return false;
      }

      // Tag Filter
      if (filterState.selectedTag && !t.tags.includes(filterState.selectedTag)) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (filterState.sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (filterState.sortBy === 'price_low') {
        return a.price - b.price;
      }
      if (filterState.sortBy === 'price_high') {
        return b.price - a.price;
      }
      if (filterState.sortBy === 'rating') {
        return b.rating - a.rating;
      }
      // default: popular
      return b.salesCount - a.salesCount;
    });
  }, [templates, filterState]);

  // Wishlist Templates
  const wishlistTemplates = useMemo(() => {
    return templates.filter(t => wishlistIds.includes(t.id));
  }, [templates, wishlistIds]);

  const scrollToCatalog = () => {
    document.getElementById('katalog-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToContact = () => {
    document.getElementById('kontak-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-400 selection:text-slate-950">
      
      {/* Navbar Header */}
      <Navbar
        wishlistCount={wishlistIds.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onScrollToContact={scrollToContact}
        onScrollToCatalog={scrollToCatalog}
        onOpenCms={handleOpenCms}
        showCmsButton={isAdminMode}
      />

      {/* Main Hero Banner */}
      <HeroBanner
        searchQuery={filterState.search}
        onSearchChange={(q) => handleFilterChange({ search: q })}
        onSelectTag={(tag) => handleFilterChange({ selectedTag: tag, search: '' })}
        onScrollToCatalog={scrollToCatalog}
        totalTemplates={templates.length}
      />

      {/* Catalog Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        
        {/* Category Filters Bar */}
        <CategoryFilter
          categories={categories}
          filterState={filterState}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
          templateCounts={templateCounts}
        />

        {/* Product Templates Grid */}
        <TemplateGrid
          templates={filteredTemplates}
          filterState={filterState}
          onFilterChange={handleFilterChange}
          onSelectTemplate={handleSelectTemplate}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onResetFilters={handleResetFilters}
        />

      </main>

      {/* FAQ Section */}
      <FaqSection />

      {/* Contact & Custom Design Request Section */}
      <ContactSection
        onSendMessage={handleSendMessage}
        whatsappNumber={seoConfig.whatsappNumber}
      />

      {/* Footer */}
      <Footer
        onScrollToCatalog={scrollToCatalog}
        onScrollToContact={scrollToContact}
        whatsappNumber={seoConfig.whatsappNumber}
        instagramUrl={seoConfig.instagramUrl}
        tikTokUrl={seoConfig.tikTokUrl}
        telegramUrl={seoConfig.telegramUrl}
        onOpenLegal={handleOpenLegal}
        onOpenCms={handleOpenCms}
        showCmsButton={isAdminMode}
        isAdminMode={isAdminMode}
        onToggleAdminMode={handleToggleAdminMode}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        template={selectedTemplate}
        onClose={handleCloseTemplateModal}
        isWishlisted={selectedTemplate ? wishlistIds.includes(selectedTemplate.id) : false}
        onToggleWishlist={handleToggleWishlist}
        allTemplates={templates}
        onSelectRelated={handleSelectTemplate}
        whatsappNumber={seoConfig.whatsappNumber}
      />

      {/* Wishlist Side Drawer */}
      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlistTemplates={wishlistTemplates}
        onRemoveWishlist={(id) => setWishlistIds(prev => prev.filter(wId => wId !== id))}
        onSelectTemplate={handleSelectTemplate}
        onClearAll={() => setWishlistIds([])}
      />

      {/* Legal & Terms Modal */}
      <LegalModal
        isOpen={isLegalOpen}
        initialTab={legalTab}
        onClose={() => setIsLegalOpen(false)}
      />

      {/* CMS Admin Management Modal */}
      <CmsModal
        isOpen={isCmsOpen}
        onClose={() => setIsCmsOpen(false)}
        templates={templates}
        onSaveTemplates={setTemplates}
        categories={categories}
        onSaveCategories={setCategories}
        seoConfig={seoConfig}
        onSaveSeoConfig={setSeoConfig}
        messages={messages}
        onSaveMessages={setMessages}
        onResetDefaultData={handleResetDefaultData}
        onSelectTemplatePreview={(tpl) => {
          setIsCmsOpen(false);
          setSelectedTemplate(tpl);
        }}
      />

    </div>
  );
}
