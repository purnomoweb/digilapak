import React, { useState, useEffect } from 'react';
import { Template, Category, SeoConfig, ContactMessage, TemplateFormat, TemplateBadge, TemplateLicense } from '../types';
import { 
  X, 
  Plus, 
  Edit3, 
  Trash2, 
  Copy, 
  Download, 
  Upload, 
  RotateCcw, 
  Search, 
  Package, 
  FolderTree, 
  Settings, 
  Inbox, 
  Check, 
  Eye, 
  EyeOff, 
  FileJson,
  Sparkles,
  Save,
  CheckCircle2,
  AlertCircle,
  Lock,
  KeyRound,
  ShieldCheck,
  LogOut
} from 'lucide-react';
import { formatRupiah } from '../utils/seoAnalytics';
import { 
  saveTemplateDoc, 
  deleteTemplateDoc, 
  saveCategoryDoc, 
  deleteCategoryDoc, 
  saveSeoConfigDoc, 
  saveMessageDoc, 
  deleteMessageDoc, 
  syncTemplatesToFirestore, 
  syncCategoriesToFirestore,
  loginAdminSession,
  loginWithGoogle,
  logoutFirebase,
  auth
} from '../lib/firebase';

// SHA-256 hash of password to avoid exposing plaintext password in frontend source
const CMS_PASS_HASH = '3b929b087eebd6480ee6507cd3c466abff6139b3976b1ba0102103c01535318e';

interface CmsModalProps {
  isOpen: boolean;
  onClose: () => void;
  templates: Template[];
  onSaveTemplates: (templates: Template[]) => void;
  categories: Category[];
  onSaveCategories: (categories: Category[]) => void;
  seoConfig: SeoConfig;
  onSaveSeoConfig: (config: SeoConfig) => void;
  messages: ContactMessage[];
  onSaveMessages: (messages: ContactMessage[]) => void;
  onResetDefaultData: () => void;
  onSelectTemplatePreview: (template: Template) => void;
}

type CmsTab = 'templates' | 'categories' | 'seo' | 'messages';

export const CmsModal: React.FC<CmsModalProps> = ({
  isOpen,
  onClose,
  templates,
  onSaveTemplates,
  categories,
  onSaveCategories,
  seoConfig,
  onSaveSeoConfig,
  messages,
  onSaveMessages,
  onResetDefaultData,
  onSelectTemplatePreview
}) => {
  if (!isOpen) return null;

  // Password authentication state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('cms_authenticated') === 'true';
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [showPasswordText, setShowPasswordText] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [activeTab, setActiveTab] = useState<CmsTab>('templates');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Template Edit/Add state
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [isTemplateFormOpen, setIsTemplateFormOpen] = useState(false);

  // Category Edit/Add state
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isCategoryFormOpen, setIsCategoryFormOpen] = useState(false);

  // Local SEO form state
  const [seoForm, setSeoForm] = useState<SeoConfig>({ ...seoConfig });

  useEffect(() => {
    if (isAuthenticated) {
      loginAdminSession().catch((err) => {
        console.error('Gagal mengautentikasi sesi admin Firebase:', err);
      });
    }
  }, [isAuthenticated]);

  const handleGoogleLogin = async () => {
    setIsAuthenticating(true);
    setAuthError('');
    try {
      const res = await loginWithGoogle();
      const userEmail = res.user?.email?.toLowerCase() || '';
      const allowedOwnerEmail = 'restuagilpurnomoadi60@gmail.com';

      if (userEmail === allowedOwnerEmail) {
        setIsAuthenticated(true);
        sessionStorage.setItem('cms_authenticated', 'true');
        showToast(`Selamat datang, ${res.user.displayName || 'Pemilik CMS'}! Akses diverifikasi.`);
      } else {
        await logoutFirebase();
        setAuthError(`Akses Ditolak! Email Google (${userEmail}) bukan email terdaftar pemilik CMS ini.`);
      }
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') {
        if (err.code === 'auth/unauthorized-domain') {
          setAuthError('Domain (digilapak.netlify.app) belum ditambahkan ke Authorized Domains di Firebase Console (Authentication > Settings > Authorized domains).');
        } else {
          setAuthError(`Gagal memverifikasi akun Google (${err.code || err.message}). Silakan coba lagi.`);
        }
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput) return;
    setIsAuthenticating(true);
    setAuthError('');

    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(passwordInput);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const inputHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      if (inputHash === CMS_PASS_HASH) {
        const allowedOwnerEmail = 'restuagilpurnomoadi60@gmail.com';
        let currentEmail = auth.currentUser?.email?.toLowerCase() || '';

        // If not authenticated with owner Google account, verify via Google Sign-In popup
        if (currentEmail !== allowedOwnerEmail) {
          try {
            const googleRes = await loginWithGoogle();
            currentEmail = googleRes.user?.email?.toLowerCase() || '';
          } catch (gErr: any) {
            if (gErr.code === 'auth/popup-closed-by-user') {
              setAuthError('Verifikasi akun Google Pemilik dibatalkan. Verifikasi pemilik diperlukan untuk masuk.');
            } else if (gErr.code === 'auth/unauthorized-domain') {
              setAuthError('Domain (digilapak.netlify.app) belum terotorisasi. Tambahkan domain ini di Firebase Console > Authentication > Settings > Authorized domains.');
            } else {
              setAuthError(`Kata sandi benar, namun verifikasi Akun Google Pemilik gagal (${gErr.code || gErr.message}).`);
            }
            return;
          }
        }

        if (currentEmail === allowedOwnerEmail) {
          setIsAuthenticated(true);
          sessionStorage.setItem('cms_authenticated', 'true');
          showToast('Kata sandi & Identitas Pemilik diverifikasi. Selamat datang!');
          setPasswordInput('');
        } else {
          await logoutFirebase();
          setAuthError(`Akses Ditolak! Akun Google (${currentEmail || 'Tidak dikenal'}) bukan email terdaftar pemilik CMS.`);
        }
      } else {
        setAuthError('Kata sandi CMS salah! Silakan periksa kembali.');
      }
    } catch (err) {
      setAuthError('Terjadi kesalahan saat memproses verifikasi.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('cms_authenticated');
    setPasswordInput('');
    logoutFirebase().catch(() => {});
  };

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setNotification({ type, message: msg });
    setTimeout(() => setNotification(null), 3000);
  };

  // --- TEMPLATE HANDLERS ---
  const handleOpenAddTemplate = () => {
    const newTpl: Template = {
      id: 'tpl-' + Date.now(),
      title: '',
      slug: '',
      summary: '',
      description: '',
      categoryId: categories[0]?.id || 'bisnis',
      format: 'Canva Landing Page',
      price: 79000,
      originalPrice: 149000,
      rating: 5.0,
      reviewCount: 1,
      salesCount: 1,
      badge: 'NEW',
      thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop',
      gallery: [
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop'
      ],
      features: [
        '100% Dapat Diedit di Canva',
        'Responsif Desktop & Mobile HP',
        'Siap Pakai untuk Bisnis'
      ],
      industries: ['UMKM', 'Bisnis Digital'],
      pagesCount: 5,
      colorPalette: ['#0F172A', '#3B82F6', '#10B981'],
      canvaUrl: 'https://www.canva.com',
      sociabuzzUrl: 'https://sociabuzz.com',
      demoPreviewUrl: '',
      tags: ['landing page', 'canva', 'bisnis'],
      license: 'Komersial',
      isPublished: true,
      createdAt: new Date().toISOString(),
    };
    setEditingTemplate(newTpl);
    setIsTemplateFormOpen(true);
  };

  const handleEditTemplate = (tpl: Template) => {
    setEditingTemplate({ ...tpl });
    setIsTemplateFormOpen(true);
  };

  const handleDuplicateTemplate = async (tpl: Template) => {
    const dup: Template = {
      ...tpl,
      id: 'tpl-' + Date.now(),
      title: `${tpl.title} (Copy)`,
      slug: `${tpl.slug}-copy-${Date.now().toString().slice(-4)}`,
      salesCount: 0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    };
    await saveTemplateDoc(dup);
    onSaveTemplates([dup, ...templates]);
    showToast(`Produk "${dup.title}" berhasil diduplikat!`);
  };

  const handleDeleteTemplate = async (id: string, title: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus produk "${title}"?`)) {
      await deleteTemplateDoc(id);
      const filtered = templates.filter(t => t.id !== id);
      onSaveTemplates(filtered);
      showToast(`Produk "${title}" telah dihapus.`);
    }
  };

  const handleTogglePublish = async (id: string) => {
    const tpl = templates.find(t => t.id === id);
    if (tpl) {
      const updated = { ...tpl, isPublished: !tpl.isPublished };
      await saveTemplateDoc(updated);
    }
    const updated = templates.map(t => {
      if (t.id === id) {
        return { ...t, isPublished: !t.isPublished };
      }
      return t;
    });
    onSaveTemplates(updated);
    showToast('Status publikasi berhasil diperbarui.');
  };

  const handleSaveTemplateForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTemplate) return;

    if (!editingTemplate.title.trim()) {
      showToast('Judul produk tidak boleh kosong!', 'error');
      return;
    }

    // Auto-generate slug if blank
    let finalSlug = editingTemplate.slug.trim();
    if (!finalSlug) {
      finalSlug = editingTemplate.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
    }

    const templateToSave: Template = {
      ...editingTemplate,
      slug: finalSlug,
    };

    await saveTemplateDoc(templateToSave);

    const exists = templates.some(t => t.id === templateToSave.id);
    let nextList: Template[];
    if (exists) {
      nextList = templates.map(t => t.id === templateToSave.id ? templateToSave : t);
    } else {
      nextList = [templateToSave, ...templates];
    }

    onSaveTemplates(nextList);
    setIsTemplateFormOpen(false);
    setEditingTemplate(null);
    showToast(`Produk "${templateToSave.title}" berhasil disimpan!`);
  };

  // --- CATEGORY HANDLERS ---
  const handleOpenAddCategory = () => {
    const newCat: Category = {
      id: 'cat-' + Date.now(),
      name: '',
      slug: '',
      description: '',
      iconName: 'Package',
    };
    setEditingCategory(newCat);
    setIsCategoryFormOpen(true);
  };

  const handleEditCategory = (cat: Category) => {
    setEditingCategory({ ...cat });
    setIsCategoryFormOpen(true);
  };

  const handleDeleteCategory = async (cat: Category) => {
    if (cat.id === 'all') {
      showToast('Kategori "Semua Template" tidak dapat dihapus.', 'error');
      return;
    }
    if (window.confirm(`Hapus kategori "${cat.name}"?`)) {
      await deleteCategoryDoc(cat.id);
      onSaveCategories(categories.filter(c => c.id !== cat.id));
      showToast(`Kategori "${cat.name}" dihapus.`);
    }
  };

  const handleSaveCategoryForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !editingCategory.name.trim()) {
      showToast('Nama kategori wajib diisi!', 'error');
      return;
    }

    let slug = editingCategory.slug.trim();
    if (!slug) {
      slug = editingCategory.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }

    const catToSave: Category = {
      ...editingCategory,
      slug,
    };

    await saveCategoryDoc(catToSave);

    const exists = categories.some(c => c.id === catToSave.id);
    const nextCategories = exists
      ? categories.map(c => c.id === catToSave.id ? catToSave : c)
      : [...categories, catToSave];

    onSaveCategories(nextCategories);
    setIsCategoryFormOpen(false);
    setEditingCategory(null);
    showToast(`Kategori "${catToSave.name}" berhasil disimpan.`);
  };

  // --- SEO HANDLERS ---
  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveSeoConfigDoc(seoForm);
    onSaveSeoConfig(seoForm);
    showToast('Pengaturan SEO & Kontak toko berhasil disimpan!');
  };

  // --- MESSAGES HANDLERS ---
  const handleUpdateMessageStatus = async (id: string, status: 'Unread' | 'Replied' | 'Closed') => {
    const msg = messages.find(m => m.id === id);
    if (msg) {
      const updated = { ...msg, status };
      await saveMessageDoc(updated);
    }
    const updated = messages.map(m => m.id === id ? { ...m, status } : m);
    onSaveMessages(updated);
  };

  const handleDeleteMessage = async (id: string) => {
    if (window.confirm('Hapus pesan kontak ini?')) {
      await deleteMessageDoc(id);
      onSaveMessages(messages.filter(m => m.id !== id));
      showToast('Pesan dihapus.');
    }
  };

  // --- EXPORT & IMPORT JSON ---
  const handleExportData = () => {
    const exportData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      templates,
      categories,
      seoConfig,
    };

    const jsonStr = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `digilapak_cms_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('File backup JSON berhasil diunduh!');
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (parsed.templates && Array.isArray(parsed.templates)) {
          await syncTemplatesToFirestore(parsed.templates);
          onSaveTemplates(parsed.templates);
        }
        if (parsed.categories && Array.isArray(parsed.categories)) {
          await syncCategoriesToFirestore(parsed.categories);
          onSaveCategories(parsed.categories);
        }
        if (parsed.seoConfig) {
          await saveSeoConfigDoc(parsed.seoConfig);
          onSaveSeoConfig(parsed.seoConfig);
        }
        showToast('Data CMS berhasil di-import dari file JSON!');
      } catch (err) {
        showToast('Gagal membaca file JSON. Pastikan format sesuai.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const filteredTemplates = templates.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategoryFilter === 'all' || t.categoryId === selectedCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
        <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 text-slate-100 space-y-6">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-amber-500 via-purple-600 to-indigo-600 p-0.5 flex items-center justify-center shadow-xl">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Lock className="w-7 h-7 text-amber-400" />
              </div>
            </div>
            <h2 className="text-xl font-bold text-white">Akses Terkunci Admin CMS</h2>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              Masukkan kata sandi admin untuk mengelola produk, kategori, dan SEO toko.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Kata Sandi Admin</span>
                <span className="text-[10px] text-amber-400 font-mono">Diperlukan</span>
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPasswordText ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    setAuthError('');
                  }}
                  placeholder="Masukkan kata sandi..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-10 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400 font-mono placeholder:font-sans placeholder:text-slate-600"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPasswordText(!showPasswordText)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPasswordText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-center gap-2 animate-in fade-in duration-150">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={!passwordInput || isAuthenticating}
              className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 disabled:opacity-50 text-slate-950 font-extrabold text-sm rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>{isAuthenticating ? 'Memverifikasi...' : 'Masuk Panel CMS'}</span>
            </button>
          </form>

          <div className="relative flex items-center justify-center my-2">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-800"></div></div>
            <span className="relative px-3 bg-slate-900 text-[10px] uppercase font-semibold text-slate-500 tracking-wider">Atau Keamanan Ekstra (2FA)</span>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isAuthenticating}
            className="w-full py-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-2 group"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            <span>Masuk dengan Akun Google Pemilik</span>
          </button>


        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      
      <div className="relative w-full max-w-6xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl text-slate-100 overflow-hidden flex flex-col h-[92vh]">
        
        {/* Modal Top Header */}
        <div className="p-4 sm:p-5 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 via-purple-600 to-indigo-600 p-0.5 flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-base sm:text-lg text-white flex items-center gap-2">
                <span>Kelola CMS & Katalog Produk</span>
                <span className="text-[10px] font-extrabold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Admin Panel
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Tambah, edit, hapus template Canva, kelola kategori & SEO tanpa ubah koding.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportData}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
              title="Backup Katalog ke JSON"
            >
              <Download className="w-4 h-4 text-sky-400" />
              <span className="hidden sm:inline">Export JSON</span>
            </button>

            <label className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors">
              <Upload className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Import JSON</span>
              <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
            </label>

            <button
              onClick={() => {
                if (window.confirm('Kembalikan semua produk & data ke setelan awal pabrik? Changes Anda di CMS akan tertimpa.')) {
                  onResetDefaultData();
                  showToast('Data berhasil dikembalikan ke default!');
                }
              }}
              className="p-2 bg-slate-800 hover:bg-red-500/20 hover:text-red-400 text-slate-400 rounded-xl transition-colors"
              title="Reset ke Data Default"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={handleLogout}
              className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
              title="Keluar / Kunci CMS"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toast Notification Banner */}
        {notification && (
          <div className={`px-4 py-2.5 text-xs font-semibold flex items-center gap-2 border-b animate-in slide-in-from-top-2 duration-200 ${
            notification.type === 'success' ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : 'bg-red-500/10 text-red-300 border-red-500/20'
          }`}>
            {notification.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-red-400" />}
            <span>{notification.message}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="bg-slate-950/60 border-b border-slate-800 px-4 pt-3 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => { setActiveTab('templates'); setIsTemplateFormOpen(false); }}
            className={`px-4 py-2.5 rounded-t-xl text-xs font-bold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'templates'
                ? 'bg-slate-900 border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Katalog Produk ({templates.length})</span>
          </button>

          <button
            onClick={() => { setActiveTab('categories'); setIsCategoryFormOpen(false); }}
            className={`px-4 py-2.5 rounded-t-xl text-xs font-bold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'categories'
                ? 'bg-slate-900 border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
            }`}
          >
            <FolderTree className="w-4 h-4" />
            <span>Kategori ({categories.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('seo')}
            className={`px-4 py-2.5 rounded-t-xl text-xs font-bold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'seo'
                ? 'bg-slate-900 border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>SEO & Identitas Toko</span>
          </button>

          <button
            onClick={() => setActiveTab('messages')}
            className={`px-4 py-2.5 rounded-t-xl text-xs font-bold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'messages'
                ? 'bg-slate-900 border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Pesan Masuk ({messages.length})</span>
            {messages.filter(m => m.status === 'Unread').length > 0 && (
              <span className="bg-amber-400 text-slate-950 px-1.5 py-0.2 rounded-full text-[10px] font-extrabold">
                {messages.filter(m => m.status === 'Unread').length}
              </span>
            )}
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

          {/* TAB 1: TEMPLATE PRODUCTS */}
          {activeTab === 'templates' && (
            <div className="space-y-4">
              
              {/* Form Add/Edit Template View */}
              {isTemplateFormOpen && editingTemplate ? (
                <form onSubmit={handleSaveTemplateForm} className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-5 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <h3 className="font-bold text-sm text-amber-300 flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      {editingTemplate.title ? 'Edit Template Canva' : 'Tambah Template Baru'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => { setIsTemplateFormOpen(false); setEditingTemplate(null); }}
                      className="text-xs px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg"
                    >
                      Batal
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    
                    {/* Title */}
                    <div className="md:col-span-2 space-y-1">
                      <label className="font-semibold text-slate-300">Judul Produk *</label>
                      <input
                        type="text"
                        value={editingTemplate.title}
                        onChange={e => setEditingTemplate({ ...editingTemplate, title: e.target.value })}
                        placeholder="Contoh: NexaFlow — Landing Page Modern Agensi"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                        required
                      />
                    </div>

                    {/* Category & Format */}
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-300">Kategori Produk</label>
                      <select
                        value={editingTemplate.categoryId}
                        onChange={e => setEditingTemplate({ ...editingTemplate, categoryId: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                      >
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-300">Format Template</label>
                      <select
                        value={editingTemplate.format}
                        onChange={e => setEditingTemplate({ ...editingTemplate, format: e.target.value as TemplateFormat })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                      >
                        <option value="Canva Website">Canva Website</option>
                        <option value="Canva Landing Page">Canva Landing Page</option>
                        <option value="Canva Portofolio">Canva Portofolio</option>
                        <option value="Canva Link-in-Bio">Canva Link-in-Bio</option>
                        <option value="Canva Presentation">Canva Presentation</option>
                      </select>
                    </div>

                    {/* Price & Original Price */}
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-300">Harga Jual (Rp) — Isikan 0 jika Gratis</label>
                      <input
                        type="number"
                        value={editingTemplate.price}
                        onChange={e => setEditingTemplate({ ...editingTemplate, price: Number(e.target.value) })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-300">Harga Coret / Asli (Rp)</label>
                      <input
                        type="number"
                        value={editingTemplate.originalPrice}
                        onChange={e => setEditingTemplate({ ...editingTemplate, originalPrice: Number(e.target.value) })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400 font-mono"
                      />
                    </div>

                    {/* Badge & License */}
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-300">Label Badge</label>
                      <select
                        value={editingTemplate.badge || ''}
                        onChange={e => setEditingTemplate({ ...editingTemplate, badge: (e.target.value || undefined) as TemplateBadge })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                      >
                        <option value="">(Tanpa Badge)</option>
                        <option value="BESTSELLER">BESTSELLER</option>
                        <option value="NEW">NEW</option>
                        <option value="HOT">HOT</option>
                        <option value="PROMO">PROMO</option>
                        <option value="FREE">FREE</option>
                        <option value="FEATURED">FEATURED</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-300">Lisensi Penggunaan</label>
                      <select
                        value={editingTemplate.license}
                        onChange={e => setEditingTemplate({ ...editingTemplate, license: e.target.value as TemplateLicense })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                      >
                        <option value="Komersial">Komersial (Jualan & Klient)</option>
                        <option value="Personal">Personal Only</option>
                      </select>
                    </div>

                    {/* Thumbnail URL */}
                    <div className="md:col-span-2 space-y-1">
                      <label className="font-semibold text-slate-300">URL Gambar Gambar Utama (Thumbnail)</label>
                      <input
                        type="url"
                        value={editingTemplate.thumbnail}
                        onChange={e => setEditingTemplate({ ...editingTemplate, thumbnail: e.target.value })}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400 font-mono text-xs"
                      />
                    </div>

                    {/* Links */}
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-300">Link Template Canva (Akses)</label>
                      <input
                        type="url"
                        value={editingTemplate.canvaUrl || ''}
                        onChange={e => setEditingTemplate({ ...editingTemplate, canvaUrl: e.target.value })}
                        placeholder="https://www.canva.com/design/..."
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400 font-mono text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-300">Link Pembayaran / Sociabuzz</label>
                      <input
                        type="url"
                        value={editingTemplate.sociabuzzUrl || ''}
                        onChange={e => setEditingTemplate({ ...editingTemplate, sociabuzzUrl: e.target.value })}
                        placeholder="https://sociabuzz.com/..."
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400 font-mono text-xs"
                      />
                    </div>

                    {/* Counts */}
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-300">Jumlah Terjual (Sales Count)</label>
                      <input
                        type="number"
                        value={editingTemplate.salesCount}
                        onChange={e => setEditingTemplate({ ...editingTemplate, salesCount: Number(e.target.value) })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-300">Jumlah Halaman / Slide</label>
                      <input
                        type="number"
                        value={editingTemplate.pagesCount}
                        onChange={e => setEditingTemplate({ ...editingTemplate, pagesCount: Number(e.target.value) })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400 font-mono"
                      />
                    </div>

                    {/* Summary */}
                    <div className="md:col-span-2 space-y-1">
                      <label className="font-semibold text-slate-300">Ringkasan Singkat (Summary)</label>
                      <textarea
                        rows={2}
                        value={editingTemplate.summary}
                        onChange={e => setEditingTemplate({ ...editingTemplate, summary: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    {/* Full Description */}
                    <div className="md:col-span-2 space-y-1">
                      <label className="font-semibold text-slate-300">Deskripsi Lengkap Produk</label>
                      <textarea
                        rows={4}
                        value={editingTemplate.description}
                        onChange={e => setEditingTemplate({ ...editingTemplate, description: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    {/* Features (line by line) */}
                    <div className="md:col-span-2 space-y-1">
                      <label className="font-semibold text-slate-300">Fitur-Fitur Utama (Satu baris per fitur)</label>
                      <textarea
                        rows={3}
                        value={editingTemplate.features.join('\n')}
                        onChange={e => setEditingTemplate({ ...editingTemplate, features: e.target.value.split('\n').filter(Boolean) })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400 font-mono text-xs"
                      />
                    </div>

                    {/* Tags */}
                    <div className="md:col-span-2 space-y-1">
                      <label className="font-semibold text-slate-300">Tags / Kata Kunci (Dipisahkan koma)</label>
                      <input
                        type="text"
                        value={editingTemplate.tags.join(', ')}
                        onChange={e => setEditingTemplate({ ...editingTemplate, tags: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                        placeholder="landing page, umkm, canva, website"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    {/* Is Published Toggle */}
                    <div className="md:col-span-2 flex items-center gap-2 pt-2">
                      <input
                        type="checkbox"
                        id="isPublishedCheck"
                        checked={editingTemplate.isPublished}
                        onChange={e => setEditingTemplate({ ...editingTemplate, isPublished: e.target.checked })}
                        className="w-4 h-4 rounded text-amber-400 focus:ring-amber-400 bg-slate-900 border-slate-700"
                      />
                      <label htmlFor="isPublishedCheck" className="font-semibold text-slate-200 cursor-pointer">
                        Publikasikan langsung ke Katalog Utama Toko
                      </label>
                    </div>

                  </div>

                  <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => { setIsTemplateFormOpen(false); setEditingTemplate(null); }}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
                    >
                      <Save className="w-4 h-4" />
                      <span>Simpan Template</span>
                    </button>
                  </div>
                </form>
              ) : (
                /* Templates List Control Bar */
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-950 p-3 rounded-2xl border border-slate-800">
                    
                    {/* Search & Filter */}
                    <div className="flex flex-1 items-center gap-2">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={e => setSearchTerm(e.target.value)}
                          placeholder="Cari produk template..."
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <select
                        value={selectedCategoryFilter}
                        onChange={e => setSelectedCategoryFilter(e.target.value)}
                        className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-amber-400"
                      >
                        <option value="all">Semua Kategori</option>
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Add Product Button */}
                    <button
                      onClick={handleOpenAddTemplate}
                      className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md transition-all shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah Produk Baru</span>
                    </button>
                  </div>

                  {/* Templates Table */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800 font-semibold uppercase tracking-wider">
                        <tr>
                          <th className="p-3">Produk</th>
                          <th className="p-3">Kategori & Format</th>
                          <th className="p-3">Harga</th>
                          <th className="p-3">Terjual</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 text-slate-300">
                        {filteredTemplates.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-slate-500">
                              Tidak ada template ditemukan. Silakan tambah produk baru atau reset filter.
                            </td>
                          </tr>
                        ) : (
                          filteredTemplates.map((tpl) => {
                            const cat = categories.find(c => c.id === tpl.categoryId);
                            return (
                              <tr key={tpl.id} className="hover:bg-slate-900/50 transition-colors">
                                
                                <td className="p-3">
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={tpl.thumbnail}
                                      alt={tpl.title}
                                      className="w-12 h-10 object-cover rounded-lg border border-slate-800 shrink-0"
                                    />
                                    <div className="max-w-xs">
                                      <h4 className="font-bold text-white line-clamp-1">{tpl.title}</h4>
                                      <div className="flex items-center gap-1.5 mt-0.5">
                                        {tpl.badge && (
                                          <span className="bg-amber-400/20 text-amber-300 text-[10px] font-extrabold px-1.5 py-0.2 rounded border border-amber-400/30">
                                            {tpl.badge}
                                          </span>
                                        )}
                                        <span className="text-[10px] text-slate-500 font-mono truncate">{tpl.id}</span>
                                      </div>
                                    </div>
                                  </div>
                                </td>

                                <td className="p-3">
                                  <div className="space-y-0.5">
                                    <span className="text-slate-200 font-medium block">{cat ? cat.name : tpl.categoryId}</span>
                                    <span className="text-[10px] text-indigo-400 font-semibold">{tpl.format}</span>
                                  </div>
                                </td>

                                <td className="p-3 font-mono">
                                  <span className="font-bold text-amber-300">{formatRupiah(tpl.price)}</span>
                                  {tpl.originalPrice > tpl.price && (
                                    <span className="text-[10px] text-slate-500 line-through block">{formatRupiah(tpl.originalPrice)}</span>
                                  )}
                                </td>

                                <td className="p-3 font-mono text-slate-300">
                                  🔥 {tpl.salesCount}
                                </td>

                                <td className="p-3">
                                  <button
                                    onClick={() => handleTogglePublish(tpl.id)}
                                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 transition-colors ${
                                      tpl.isPublished
                                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
                                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                    }`}
                                  >
                                    {tpl.isPublished ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                                    <span>{tpl.isPublished ? 'Published' : 'Draft'}</span>
                                  </button>
                                </td>

                                <td className="p-3 text-right">
                                  <div className="flex items-center justify-end gap-1">
                                    <button
                                      onClick={() => onSelectTemplatePreview(tpl)}
                                      className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg transition-colors"
                                      title="Pratinjau Produk"
                                    >
                                      <Eye className="w-3.5 h-3.5 text-sky-400" />
                                    </button>

                                    <button
                                      onClick={() => handleEditTemplate(tpl)}
                                      className="p-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 rounded-lg transition-colors"
                                      title="Edit Template"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>

                                    <button
                                      onClick={() => handleDuplicateTemplate(tpl)}
                                      className="p-1.5 bg-slate-900 hover:bg-slate-800 text-indigo-400 rounded-lg transition-colors"
                                      title="Duplikat Template"
                                    >
                                      <Copy className="w-3.5 h-3.5" />
                                    </button>

                                    <button
                                      onClick={() => handleDeleteTemplate(tpl.id, tpl.title)}
                                      className="p-1.5 bg-slate-900 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
                                      title="Hapus Template"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>

                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 2: CATEGORY MANAGEMENT */}
          {activeTab === 'categories' && (
            <div className="space-y-4">
              
              {isCategoryFormOpen && editingCategory ? (
                <form onSubmit={handleSaveCategoryForm} className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <h3 className="font-bold text-sm text-amber-300">
                      {editingCategory.name ? 'Edit Kategori' : 'Tambah Kategori Baru'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => { setIsCategoryFormOpen(false); setEditingCategory(null); }}
                      className="text-xs px-3 py-1 bg-slate-800 text-slate-300 rounded-lg"
                    >
                      Batal
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-300">Nama Kategori *</label>
                      <input
                        type="text"
                        value={editingCategory.name}
                        onChange={e => setEditingCategory({ ...editingCategory, name: e.target.value })}
                        placeholder="Contoh: Landing Page Kuliner"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-300">Slug ID Kategori</label>
                      <input
                        type="text"
                        value={editingCategory.slug}
                        onChange={e => setEditingCategory({ ...editingCategory, slug: e.target.value })}
                        placeholder="landing-page-kuliner"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400 font-mono"
                      />
                    </div>

                    <div className="md:col-span-2 space-y-1">
                      <label className="font-semibold text-slate-300">Deskripsi Singkat Kategori</label>
                      <textarea
                        rows={2}
                        value={editingCategory.description}
                        onChange={e => setEditingCategory({ ...editingCategory, description: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1"
                    >
                      <Save className="w-4 h-4" />
                      <span>Simpan Kategori</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-slate-950 p-3 rounded-2xl border border-slate-800">
                    <span className="text-xs text-slate-400 font-medium">
                      Total Kategori Aktif: <strong className="text-white">{categories.length}</strong>
                    </span>
                    <button
                      onClick={handleOpenAddCategory}
                      className="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah Kategori</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {categories.map(c => {
                      const count = templates.filter(t => t.categoryId === c.id).length;
                      return (
                        <div key={c.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <h4 className="font-bold text-sm text-white flex items-center gap-1.5">
                              <span>{c.name}</span>
                            </h4>
                            <p className="text-xs text-slate-400 line-clamp-2">{c.description || 'Tidak ada deskripsi'}</p>
                            <span className="inline-block text-[10px] font-mono bg-slate-900 text-amber-300 px-2 py-0.5 rounded border border-slate-800">
                              {count} Template
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => handleEditCategory(c)}
                              className="p-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 rounded-lg text-xs"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            {c.id !== 'all' && (
                              <button
                                onClick={() => handleDeleteCategory(c)}
                                className="p-1.5 bg-slate-900 hover:bg-red-500/20 text-red-400 rounded-lg text-xs"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 3: SEO & STORE SETTINGS */}
          {activeTab === 'seo' && (
            <form onSubmit={handleSaveSeo} className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-5 animate-in fade-in duration-200">
              <h3 className="font-bold text-sm text-amber-300 flex items-center gap-2 pb-2 border-b border-slate-800">
                <Settings className="w-4 h-4" />
                <span>Pengaturan Meta SEO & Nomor Kontak WhatsApp Toko</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                
                <div className="space-y-1 md:col-span-2">
                  <label className="font-semibold text-slate-300">Judul Utama Website (Meta Title)</label>
                  <input
                    type="text"
                    value={seoForm.siteTitle}
                    onChange={e => setSeoForm({ ...seoForm, siteTitle: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="font-semibold text-slate-300">Deskripsi Website (Meta Description)</label>
                  <textarea
                    rows={3}
                    value={seoForm.siteDescription}
                    onChange={e => setSeoForm({ ...seoForm, siteDescription: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="font-semibold text-slate-300">Keywords SEO Utama</label>
                  <input
                    type="text"
                    value={seoForm.keywords}
                    onChange={e => setSeoForm({ ...seoForm, keywords: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Nomor WhatsApp Admin (Format 628xxx)</label>
                  <input
                    type="text"
                    value={seoForm.whatsappNumber}
                    onChange={e => setSeoForm({ ...seoForm, whatsappNumber: e.target.value })}
                    placeholder="6281234567890"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400 font-mono"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Nama Penulis / Brand Author</label>
                  <input
                    type="text"
                    value={seoForm.authorName}
                    onChange={e => setSeoForm({ ...seoForm, authorName: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">URL Instagram</label>
                  <input
                    type="url"
                    value={seoForm.instagramUrl}
                    onChange={e => setSeoForm({ ...seoForm, instagramUrl: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">URL TikTok</label>
                  <input
                    type="url"
                    value={seoForm.tikTokUrl}
                    onChange={e => setSeoForm({ ...seoForm, tikTokUrl: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-lg"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Pengaturan</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: CUSTOMER MESSAGES */}
          {activeTab === 'messages' && (
            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="bg-slate-950 p-12 text-center rounded-2xl border border-slate-800 text-slate-400">
                  <Inbox className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                  <p className="text-xs">Belum ada pesan masuk dari form kontak calon pembeli.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map(msg => (
                    <div key={msg.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-sm">{msg.name}</span>
                          <span className="text-slate-400 font-mono text-[11px]">({msg.phone || msg.email})</span>
                        </div>
                        <span className="text-[10px] text-slate-500">{msg.createdAt}</span>
                      </div>

                      <div className="text-xs text-slate-300 bg-slate-900 p-3 rounded-xl border border-slate-800">
                        {msg.templateTitle && (
                          <div className="text-[11px] text-amber-300 font-semibold mb-1">
                            📌 Terkait Template: {msg.templateTitle}
                          </div>
                        )}
                        <p className="whitespace-pre-wrap">{msg.message}</p>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleUpdateMessageStatus(msg.id, 'Replied')}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              msg.status === 'Replied' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-900 text-slate-400 hover:text-white'
                            }`}
                          >
                            Dibalas
                          </button>
                          <button
                            onClick={() => handleUpdateMessageStatus(msg.id, 'Closed')}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              msg.status === 'Closed' ? 'bg-slate-800 text-slate-300' : 'bg-slate-900 text-slate-400 hover:text-white'
                            }`}
                          >
                            Selesai
                          </button>
                        </div>

                        <button
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="p-1.5 bg-slate-900 hover:bg-red-500/20 text-red-400 rounded-lg text-xs"
                          title="Hapus Pesan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
