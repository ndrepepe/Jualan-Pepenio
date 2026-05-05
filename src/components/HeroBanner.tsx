"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowDown, LayoutGrid, MessageCircle, Package, Sparkles, Store } from 'lucide-react';

interface HeroBannerProps {
  siteName?: string;
  siteTagline?: string;
  productCount?: number;
  categoryCount?: number;
}

const HeroBanner: React.FC<HeroBannerProps> = ({
  siteName = 'Pepenio',
  siteTagline = 'Pilihan makanan yang rapi, jelas, dan mudah dipesan',
  productCount = 0,
  categoryCount = 0,
}) => {
  const scrollToProducts = () => {
    const productsSection = document.getElementById('products-section');
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative overflow-hidden px-4 pt-6 md:px-6 md:pt-8">
      <div className="absolute inset-x-8 top-0 h-[420px] rounded-[36px] bg-gradient-to-br from-[#6d2417] via-[#a44726] to-[#d58a56] shadow-[0_30px_80px_rgba(109,36,23,0.22)]" />
      <div className="absolute left-10 top-20 h-32 w-32 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute right-12 top-12 h-48 w-48 rounded-full bg-amber-200/20 blur-3xl" />
      <div className="absolute bottom-10 right-24 h-28 w-28 rounded-full bg-orange-200/20 blur-3xl" />

      <div className="container relative z-10 mx-auto overflow-hidden rounded-[36px] border border-white/15 px-6 py-10 text-white md:px-10 md:py-14">
        <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_0.9fr]">
          <div className="space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/12 px-4 py-2 text-sm backdrop-blur-sm">
              <Sparkles size={16} className="text-amber-100" />
              <span>Katalog makanan yang lebih rapi dan mudah dipesan</span>
            </div>

            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-orange-100/90">
                {siteName}
              </p>
              <h1 className="max-w-3xl text-4xl leading-tight md:text-5xl xl:text-6xl">
                Produk makanan pilihan untuk rumah, acara, dan kebutuhan usaha.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-orange-50/90 md:text-lg">
                {siteTagline}. Lihat katalog, cek detail produk, lalu kumpulkan pesanan Anda
                dengan alur checkout yang lebih cepat.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                onClick={scrollToProducts}
                size="lg"
                className="rounded-full bg-white px-8 text-primary hover:bg-orange-50"
              >
                Jelajahi Katalog
                <ArrowDown className="ml-1" size={18} />
              </Button>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-3 text-sm text-orange-50/90 backdrop-blur-sm">
                <MessageCircle size={16} />
                <span>Checkout praktis via WhatsApp</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {[
                'Harga jelas',
                'Stok mudah dicek',
                'Tampilan lebih meyakinkan',
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-sm text-orange-50/90"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="rounded-[28px] border border-white/15 bg-white/12 p-5 shadow-2xl backdrop-blur-md">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <div className="rounded-2xl bg-white/14 p-3">
                  <Store size={22} className="text-orange-50" />
                </div>
                <div>
                  <p className="text-sm text-orange-100/80">Etalase online</p>
                  <h2 className="text-2xl text-white">Belanja lebih nyaman</h2>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 py-5">
                <div className="rounded-2xl bg-white/10 p-4 text-center">
                  <Package className="mx-auto mb-3 text-orange-100" size={18} />
                  <p className="text-2xl font-bold">{productCount}+</p>
                  <p className="mt-1 text-xs text-orange-100/75">Pilihan produk</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-4 text-center">
                  <LayoutGrid className="mx-auto mb-3 text-orange-100" size={18} />
                  <p className="text-2xl font-bold">{categoryCount}</p>
                  <p className="mt-1 text-xs text-orange-100/75">Kategori aktif</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-4 text-center">
                  <MessageCircle className="mx-auto mb-3 text-orange-100" size={18} />
                  <p className="text-2xl font-bold">1x</p>
                  <p className="mt-1 text-xs text-orange-100/75">Checkout singkat</p>
                </div>
              </div>

              <div className="rounded-[24px] bg-[rgba(255,248,238,0.12)] p-4">
                <p className="text-sm font-semibold text-orange-50">Alur pemesanan singkat</p>
                <div className="mt-3 space-y-2 text-sm text-orange-100/85">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-xs font-bold">1</span>
                    Pilih produk yang ingin Anda pesan
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-xs font-bold">2</span>
                    Simpan ke keranjang sambil membandingkan pilihan
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-xs font-bold">3</span>
                    Kirim rincian pesanan lewat WhatsApp
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
