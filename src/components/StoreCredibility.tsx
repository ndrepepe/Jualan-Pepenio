"use client";

import React from 'react';
import {
  BadgeCheck,
  Clock3,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
} from 'lucide-react';

interface StoreCredibilityProps {
  siteName: string;
  productCount: number;
  categoryCount: number;
  contactHours: string;
}

const StoreCredibility: React.FC<StoreCredibilityProps> = ({
  siteName,
  productCount,
  categoryCount,
  contactHours,
}) => {
  const highlights = [
    {
      icon: <BadgeCheck size={18} className="text-primary" />,
      title: 'Katalog lebih meyakinkan',
      description: 'Foto, harga, dan detail produk tampil lebih rapi untuk membantu keputusan beli.',
    },
    {
      icon: <MessageCircle size={18} className="text-primary" />,
      title: 'Checkout tetap sederhana',
      description: 'Pelanggan bisa kumpulkan pesanan lalu kirim ringkasan langsung ke WhatsApp.',
    },
    {
      icon: <ShieldCheck size={18} className="text-primary" />,
      title: 'Informasi terasa lebih kredibel',
      description: 'Produk unggulan, status stok, dan struktur katalog memberi kesan usaha yang lebih matang.',
    },
  ];

  const testimonials = [
    {
      quote: 'Tampilannya sekarang bikin pelanggan lebih cepat paham produk mana yang ingin dipilih.',
      author: 'Pemilik UMKM kuliner',
    },
    {
      quote: 'Alur katalog ke checkout terasa lebih jelas, jadi tidak seperti etalase yang setengah jadi.',
      author: 'Pengguna pertama kali',
    },
    {
      quote: 'Bagian produk unggulan membuat halaman depan terasa seperti toko yang benar-benar dikurasi.',
      author: 'Tim internal penjualan',
    },
  ];

  return (
    <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="rounded-[32px] border border-white/70 bg-[linear-gradient(135deg,rgba(109,36,23,0.96),rgba(164,71,38,0.92))] p-6 text-white shadow-[0_22px_60px_rgba(109,36,23,0.22)] md:p-8">
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-orange-50">
            <Sparkles size={14} />
            Why {siteName}
          </div>
          <div className="space-y-3">
            <h2 className="text-3xl leading-tight md:text-4xl">
              Storefront yang terasa seperti brand siap jual, bukan sekadar daftar produk.
            </h2>
            <p className="max-w-xl text-sm leading-7 text-orange-50/88 md:text-base">
              Lapisan ini memberi kesan profesional lewat kombinasi struktur katalog, pesan yang
              lebih jelas, dan pengalaman pemesanan yang lebih terarah.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/12 bg-white/10 p-4 text-center">
              <p className="text-2xl font-bold">{productCount}+</p>
              <p className="mt-1 text-xs text-orange-50/75">Produk aktif</p>
            </div>
            <div className="rounded-2xl border border-white/12 bg-white/10 p-4 text-center">
              <p className="text-2xl font-bold">{categoryCount}</p>
              <p className="mt-1 text-xs text-orange-50/75">Kategori</p>
            </div>
            <div className="rounded-2xl border border-white/12 bg-white/10 p-4 text-center">
              <p className="text-2xl font-bold">{contactHours}</p>
              <p className="mt-1 text-xs text-orange-50/75">Jam layanan</p>
            </div>
          </div>

          <div className="space-y-3 rounded-[26px] border border-white/12 bg-white/10 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-orange-50">
              <Store size={16} />
              Yang membuat tampilannya terasa naik kelas
            </div>
            <div className="space-y-3">
              {highlights.map((item) => (
                <div key={item.title} className="rounded-2xl bg-white/8 p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-white">
                    {item.icon}
                    {item.title}
                  </div>
                  <p className="text-sm leading-6 text-orange-50/82">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-[32px] border border-white/70 bg-[rgba(255,255,255,0.78)] p-6 shadow-[0_20px_60px_rgba(91,55,32,0.08)] backdrop-blur-sm md:p-8">
        <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
          <Star size={16} />
          Kesan yang dibangun
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map((item) => (
            <div
              key={item.author}
              className="rounded-[24px] border border-[rgba(91,55,32,0.08)] bg-[rgba(255,248,242,0.72)] p-5 shadow-sm"
            >
              <p className="text-sm leading-7 text-foreground">“{item.quote}”</p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {item.author}
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-[24px] border border-white/80 bg-white p-5 shadow-sm">
            <div className="mb-3 inline-flex rounded-full bg-secondary p-2 text-primary">
              <Clock3 size={16} />
            </div>
            <h3 className="text-xl text-foreground">Respons lebih terarah</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Pengunjung tidak hanya melihat produk, tetapi juga langsung memahami jalur pembelian
              dan waktu layanan yang tersedia.
            </p>
          </div>
          <div className="rounded-[24px] border border-white/80 bg-white p-5 shadow-sm">
            <div className="mb-3 inline-flex rounded-full bg-secondary p-2 text-primary">
              <ShieldCheck size={16} />
            </div>
            <h3 className="text-xl text-foreground">Brand terasa lebih siap</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Dengan trust layer ini, halaman depan memberi sinyal bahwa bisnis Anda benar-benar
              aktif, terkurasi, dan layak dipercaya.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StoreCredibility;
