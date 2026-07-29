import React, { useState } from 'react';
import { HelpCircle, ChevronDown, Sparkles } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FaqItem[] = [
    {
      question: 'Apakah saya butuh akun Canva Pro untuk menggunakan template ini?',
      answer: 'Tidak wajib! Semua template di Digilapak telah dioptimasi agar 100% dapat diakses dan diedit menggunakan akun Canva GRATIS (Free Account). Anda tidak perlu berlangganan Canva Pro.'
    },
    {
      question: 'Bagaimana cara mengakses template setelah melakukan pembelian?',
      answer: 'Setelah Anda menekan tombol akses, Anda akan diarahkan langsung ke link Canva resmi. Cukup klik tombol "Gunakan Template untuk Desain Baru", dan template tersebut akan otomatis tersimpan di akun Canva Anda secara permanen.'
    },
    {
      question: 'Apakah saya bisa mempublikasikan website Canva ke domain sendiri?',
      answer: 'Ya, tentu bisa! Canva mendukung publikasi website langsung menggunakan domain Canva gratis (misal: namabisnis.my.canva.site) atau dihubungkan ke domain kustom Anda sendiri (misal: www.namabisnis.com).'
    },
    {
      question: 'Bagaimana aturan lisensi penggunaan template ini?',
      answer: 'Template bertipe Lisensi Komersial dapat Anda gunakan untuk proyek jualan produk sendiri maupun untuk proyek pembuatan website jasa klien Anda. Anda dilarang menjual kembali file mentah template Digilapak ini sebagai produk digital tanpa perubahan.'
    },
    {
      question: 'Apakah saya bisa minta bantuan jika mengalami kesulitan saat mengedit?',
      answer: 'Tentu saja! Tim support kami siap membantu Anda melalui WhatsApp jika ada kendala seputar pengaturan elemen, penggantian gambar, atau publikasi website di Canva.'
    }
  ];

  return (
    <section className="py-12 bg-slate-900 border-t border-slate-800 text-slate-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-xs font-semibold text-amber-400">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Pertanyaan Sering Diajukan (FAQ)</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white">
            Informasi Penggunaan Template Canva
          </h2>
        </div>

        <div className="space-y-3 pt-2">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full p-4 text-left font-bold text-sm text-slate-200 flex items-center justify-between gap-4 hover:text-amber-300"
                >
                  <span>{faq.question}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180 text-amber-400' : 'text-slate-500'}`} />
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 text-xs text-slate-400 leading-relaxed border-t border-slate-900 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
