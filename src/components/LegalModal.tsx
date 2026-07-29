import React, { useState, useEffect } from 'react';
import { 
  X, 
  FileText, 
  ShieldCheck, 
  AlertTriangle, 
  Lock, 
  CheckCircle2, 
  ExternalLink,
  Scale
} from 'lucide-react';

export type LegalTab = 'terms' | 'privacy' | 'disclaimer';

interface LegalModalProps {
  isOpen: boolean;
  initialTab?: LegalTab;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  initialTab = 'terms',
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<LegalTab>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-slate-950/80 backdrop-blur-md transition-all animate-fadeIn">
      
      {/* Modal Card Container */}
      <div 
        className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Pusat Informasi & Legalitas
              </h3>
              <p className="text-xs text-slate-400">
                Ketentuan Penggunaan, Kebijakan Privasi & Penyangkalan Lisensi
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
            title="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation Buttons */}
        <div className="flex items-center gap-2 px-6 py-3 bg-slate-900/90 border-b border-slate-800 overflow-x-auto shrink-0 scrollbar-none">
          <button
            onClick={() => setActiveTab('terms')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'terms'
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Syarat & Ketentuan</span>
          </button>

          <button
            onClick={() => setActiveTab('privacy')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'privacy'
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Kebijakan Privasi</span>
          </button>

          <button
            onClick={() => setActiveTab('disclaimer')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'disclaimer'
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Disclaimer & Hak Cipta</span>
          </button>
        </div>

        {/* Modal Scrollable Content Area */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
          
          {/* TAB 1: SYARAT & KETENTUAN */}
          {activeTab === 'terms' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-200">
                  <strong>Penting:</strong> Dengan membeli, mendownload, atau menggunakan template produk digital dari Digilapak, Anda dianggap telah membaca, memahami, dan menyetujui seluruh Syarat & Ketentuan di bawah ini.
                </div>
              </div>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-mono">1</span>
                  Ketentuan Lisensi & Hak Penggunaan Produk
                </h4>
                <p className="text-slate-300 pl-8">
                  Setiap pembelian template Canva di platform kami memberikan Anda lisensi penggunaan tidak eksklusif (Non-Exclusive License). Anda diperbolehkan menggunakan template untuk:
                </p>
                <ul className="pl-12 space-y-1.5 list-disc text-slate-300">
                  <li>Projek bisnis pribadi, portofolio, toko online, atau brand usaha milik Anda sendiri.</li>
                  <li>Kebutuhan klien jasa pembuatan website (hasil akhir dipublikasikan sebagai situs final untuk klien).</li>
                  <li>Melakukan penyesuaian teks, warna, gambar, dan elemen di editor Canva tanpa batasan jumlah editan.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-mono">2</span>
                  Larangan & Pelanggaran Lisensi
                </h4>
                <p className="text-slate-300 pl-8">
                  Untuk melindungi hak cipta karya kreator, tindakan berikut ini dilarang keras dan merupakan pelanggaran hukum:
                </p>
                <ul className="pl-12 space-y-1.5 list-disc text-rose-300">
                  <li>Menjual kembali (resell), mendistribusikan ulang, atau membagikan link master template Canva secara gratis/berbayar di platform mana pun.</li>
                  <li>Mengklaim kepemilikan desain dasar (raw design template) sebagai karya asli buatan Anda tanpa penyesuaian signifikan.</li>
                  <li>Memasukkan tautan template Canva ke dalam paket/bundle produk digital lain untuk dijual ulang.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-mono">3</span>
                  Sistem Pembayaran & Akses Produk
                </h4>
                <p className="text-slate-300 pl-8">
                  Pembayaran dilakukan secara aman melalui metode konfirmasi transfer/WhatsApp resmi. Setelah konfirmasi berhasil:
                </p>
                <ul className="pl-12 space-y-1.5 list-disc text-slate-300">
                  <li>Tautan akses template Canva akan diberikan secara langsung melalui pesan terkonfirmasi atau halaman khusus pesanan.</li>
                  <li>Link template berlaku selamanya (Lifetime Access) dan langsung tersimpan ke akun Canva Anda saat mengeklik "Gunakan Template".</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-mono">4</span>
                  Kebijakan Pengembalian Dana (Refund Policy)
                </h4>
                <p className="text-slate-300 pl-8 leading-relaxed">
                  Karena produk yang dijual berwujud file digital/tautan interaktif yang langsung diakses secara penuh, seluruh transaksi bersifat final dan <strong className="text-amber-400">Non-Refundable (tidak dapat dikembalikan)</strong>. Pengecualian hanya berlaku apabila terjadi kesalahan teknis dari pihak kami (misal: tautan rusak dan tidak dapat diperbaiki dalam kurun waktu 2x24 jam).
                </p>
              </section>
            </div>
          )}

          {/* TAB 2: KEBIJAKAN PRIVASI */}
          {activeTab === 'privacy' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex items-start gap-3">
                <Lock className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-200">
                  <strong>Jaminan Privasi:</strong> Digilapak sangat menghargai privasi Anda. Kami menjamin bahwa seluruh data komunikasi dan transaksi tersimpan secara terenkripsi dan tidak pernah diperjualbelikan kepada pihak mana pun.
                </div>
              </div>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-mono">1</span>
                  Informasi yang Kami Kumpulkan
                </h4>
                <p className="text-slate-300 pl-8">
                  Saat Anda menggunakan situs atau memesan template melalui platform kami, kami hanya mengumpulkan informasi yang relevan dan dibutuhkan:
                </p>
                <ul className="pl-12 space-y-1.5 list-disc text-slate-300">
                  <li>Nama lengkap & kontak nomor WhatsApp untuk keperluan pengiriman tautan dan dukungan pelanggan.</li>
                  <li>Alamat email (opsional) untuk mengirimkan bukti transaksi dan pembaruan template.</li>
                  <li>Data penyimpanan lokal browser (LocalStorage) untuk mempertahankan item wishlist dan preferensi katalog Anda tanpa melacak identitas pribadi.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-mono">2</span>
                  Penggunaan Informasi
                </h4>
                <p className="text-slate-300 pl-8">
                  Data yang dikumpulkan hanya digunakan untuk:
                </p>
                <ul className="pl-12 space-y-1.5 list-disc text-slate-300">
                  <li>Memproses dan memverifikasi pesanan template produk digital Anda.</li>
                  <li>Memberikan bantuan konsultasi dan layanan kustomisasi desain apabila diminta.</li>
                  <li>Mengirimkan informasi pembaruan versi template atau penawaran promo terbatas jika Anda menyetujuinya.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-mono">3</span>
                  Keamanan Data & Pihak Ketiga
                </h4>
                <p className="text-slate-300 pl-8 leading-relaxed">
                  Kami tidak membagikan, menjual, atau menyewakan informasi pribadi Anda kepada pihak ketiga mana pun. Transaksi pembayaran dan obrolan pesan dialihkan secara aman langsung ke kanal resmi WhatsApp dan payment gateway terverifikasi.
                </p>
              </section>
            </div>
          )}

          {/* TAB 3: DISCLAIMER */}
          {activeTab === 'disclaimer' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="bg-sky-500/10 border border-sky-500/20 rounded-2xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                <div className="text-xs text-sky-200">
                  <strong>Pernyataan Keterikatan:</strong> Harap membaca penyangkalan resmi di bawah ini mengenai hubungan kerja sama dan kepemilikan hak cipta merek.
                </div>
              </div>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center text-xs font-mono">1</span>
                  Independensi & Hubungan Kerja Sama
                </h4>
                <p className="text-slate-300 pl-8 leading-relaxed">
                  Digilapak adalah platform katalog & studio desain independen yang menyediakan template landing page dan website yang dibuat khusus menggunakan editor Canva. <strong className="text-amber-400">Digilapak bukan bagian, penyedia resmi, afiliasi, atau anak perusahaan dari Canva Inc. / Canva Pty Ltd.</strong>
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center text-xs font-mono">2</span>
                  Hak Atas Merek Dagang & Elemen
                </h4>
                <p className="text-slate-300 pl-8 leading-relaxed">
                  Merek dagang "Canva", logo Canva, serta fitur editor Canva® adalah milik sah dari Canva Pty Ltd. Gambar placeholder, stok foto, dan elemen grafis gratis yang digunakan dalam template berasal dari pustaka Canva Gratis / Canva Pro atau lisensi Unsplash/Pexels bebas royalti.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center text-xs font-mono">3</span>
                  Hasil Penggunaan & Performa Bisnis
                </h4>
                <p className="text-slate-300 pl-8 leading-relaxed">
                  Template dirancang untuk mempermudah pembuatan desain website yang estetik dan terstruktur. Namun, hasil penjualan, tingkat konversi, maupun performa bisnis setelah menggunakan template sepenuhnya tergantung pada produk, harga, penawaran, dan strategi pemasaran yang Anda jalankan. Digilapak tidak menjamin jumlah omset atau hasil finansial tertentu dari penggunaan template.
                </p>
              </section>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-t border-slate-800 shrink-0 text-xs">
          <span className="text-slate-500">
            Terakhir diperbarui: Juli 2026
          </span>

          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-all"
          >
            Tutup & Mengerti
          </button>
        </div>

      </div>
    </div>
  );
};
