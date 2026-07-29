import React, { useState } from 'react';
import { ContactMessage } from '../types';
import { logAnalyticsEvent } from '../utils/seoAnalytics';
import { 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  PhoneCall, 
  Mail, 
  HelpCircle, 
  Sparkles, 
  Palette, 
  Clock 
} from 'lucide-react';

interface ContactSectionProps {
  onSendMessage: (msg: Omit<ContactMessage, 'id' | 'status' | 'createdAt'>) => void;
  whatsappNumber: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  onSendMessage,
  whatsappNumber,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    serviceType: 'custom_website' as ContactMessage['serviceType'],
    templateTitle: '',
    message: '',
  });

  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    onSendMessage(formData);

    logAnalyticsEvent({
      type: 'contact_submit',
      targetTitle: formData.serviceType,
      details: `From: ${formData.name} (${formData.email})`,
    });

    setIsSubmitted(true);
    setFormData({
      name: '',
      email: '',
      phone: '',
      serviceType: 'custom_website',
      templateTitle: '',
      message: '',
    });

    setTimeout(() => setIsSubmitted(false), 5000);
  };

  const handleDirectWhatsApp = () => {
    const text = `Halo Admin Digilapak, saya berminat memesan *Jasa Desain Website / Landing Page Kustom Canva* untuk bisnis saya. Mohon informasi konsultasi & biayanya. Terima kasih!`;
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="kontak-section" className="py-16 bg-slate-950 border-t border-slate-800 text-slate-100 relative overflow-hidden">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Info & WhatsApp Callout */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-emerald-400">
              <MessageSquare className="w-4 h-4" />
              <span>Layanan Konsultasi & Pemesanan Custom</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
              Butuh Bantuan / Want a{' '}
              <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-400 bg-clip-text text-transparent">
                Custom Website Canva?
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Tim desainer Digilapak siap membantu Anda memilih template terbaik, mendampingi proses publikasi domain Canva, hingga pembuatan desain landing page kustom eksklusif khusus untuk bisnis Anda.
            </p>

            {/* Direct Contact Cards */}
            <div className="space-y-3 pt-2">
              
              <div 
                onClick={handleDirectWhatsApp}
                className="bg-slate-900 hover:bg-slate-800/80 p-4 rounded-2xl border border-slate-800 hover:border-emerald-500/50 cursor-pointer transition-all flex items-center justify-between group shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">WhatsApp Fast Response</h4>
                    <p className="text-[11px] text-slate-400">Konsultasi langsung dengan Tim Desainer</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-400 group-hover:translate-x-1 transition-transform">
                  Chat Now →
                </span>
              </div>

              <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-100">Email Official Support</h4>
                  <p className="text-[11px] text-slate-400">support@canvacraft.id (Respons max 1x24 Jam)</p>
                </div>
              </div>

              <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-100">Jam Operasional Layanan</h4>
                  <p className="text-[11px] text-slate-400">Senin - Sabtu: 08:00 - 21:00 WIB</p>
                </div>
              </div>

            </div>

          </div>

          {/* Right Column: Contact & Custom Request Form */}
          <div className="lg:col-span-7 bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl relative">
            
            {isSubmitted ? (
              <div className="py-12 text-center space-y-4 animate-in zoom-in duration-300">
                <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-extrabold text-white">Pesan Berhasil Terkirim!</h3>
                <p className="text-xs text-slate-300 max-w-sm mx-auto">
                  Terima kasih sudah menghubungi CanvaCraft Studio. Tim kami akan segera membalas pesan Anda via WhatsApp atau Email.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Palette className="w-5 h-5 text-indigo-400" />
                  <span>Formulir Layanan & Pre-Sales</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Nama Lengkap <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Masukkan nama Anda..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Email Aktif <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="email@domain.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Nomor WhatsApp (Opsional)
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="081234567890"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Kebutuhan Layanan <span className="text-rose-400">*</span>
                    </label>
                    <select
                      value={formData.serviceType}
                      onChange={(e) => setFormData({ ...formData, serviceType: e.target.value as any })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 outline-none focus:border-indigo-500"
                    >
                      <option value="custom_website">Pemesanan Desain Website Kustom</option>
                      <option value="presales">Pertanyaan Pre-Sales Template</option>
                      <option value="template_help">Bantuan Akses / Edit Canva</option>
                      <option value="other">Pertanyaan Lainnya</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Detail Pesan / Pertanyaan Anda <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Ceritakan bidang bisnis Anda atau pertanyaan seputar template..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-100 outline-none focus:border-indigo-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim Pesan Layanan</span>
                </button>
              </form>
            )}

          </div>

        </div>

      </div>
    </section>
  );
};
