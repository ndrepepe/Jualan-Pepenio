"use client";

import React, { useMemo } from 'react';
import { Product } from '@/types/product';
import ProductCard from '@/components/ProductCard';
import { ArrowRight, BadgeCheck, MessageCircle, Sparkles } from 'lucide-react';

interface FeaturedProductsProps {
  products: Product[];
  onProductClick: (product: Product) => void;
  mode?: 'selected' | 'random';
  randomPool?: string[];
}

const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

const FeaturedProducts: React.FC<FeaturedProductsProps> = ({
  products,
  onProductClick,
  mode = 'selected',
  randomPool = [],
}) => {
  const displayProducts = useMemo(() => {
    const inStockProducts = products.filter((p) => p.in_stock);

    if (mode === 'random') {
      const poolProducts = inStockProducts.filter((p) => randomPool.includes(p.id));
      const source = poolProducts.length > 0 ? poolProducts : inStockProducts;
      const shuffled = [...source].sort(() => Math.random() - 0.5);
      return shuffled.slice(0, 4);
    }

    const featured = inStockProducts.filter((p) => p.featured);
    return featured.slice(0, 4);
  }, [products, mode, randomPool]);

  if (displayProducts.length === 0) return null;

  const [spotlight, ...supportingProducts] = displayProducts;

  return (
    <section className="rounded-[32px] border border-white/70 bg-[rgba(255,255,255,0.78)] p-6 shadow-[0_20px_60px_rgba(91,55,32,0.08)] backdrop-blur-sm md:p-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            <Sparkles size={14} />
            Pilihan Utama
          </div>
          <h2 className="text-2xl text-foreground md:text-3xl">
            Etalase unggulan yang terasa lebih terkurasi
          </h2>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Produk utama ditaruh di depan untuk menarik perhatian, sementara pilihan pendukung
            tetap mudah dibandingkan sebelum checkout.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <button
          type="button"
          onClick={() => onProductClick(spotlight)}
          className="group relative overflow-hidden rounded-[28px] text-left shadow-[0_22px_60px_rgba(109,36,23,0.22)]"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#6d2417] via-[#a44726] to-[#e3a66e]" />
          <img
            src={spotlight.image}
            alt={spotlight.name}
            className="absolute inset-0 h-full w-full object-cover opacity-35 transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(55,18,11,0.88)] via-[rgba(55,18,11,0.42)] to-[rgba(255,255,255,0.04)]" />

          <div className="relative flex h-full min-h-[380px] flex-col justify-between p-6 text-white md:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em]">
                <BadgeCheck size={14} />
                Produk Spotlight
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-orange-50/90">
                {spotlight.category}
              </span>
            </div>

            <div className="max-w-xl space-y-4">
              <div className="space-y-2">
                <p className="text-sm font-medium text-orange-100/80">
                  Cocok ditonjolkan untuk halaman depan
                </p>
                <h3 className="text-3xl leading-tight md:text-4xl">{spotlight.name}</h3>
              </div>
              <p className="max-w-lg text-sm leading-6 text-orange-50/88 md:text-base">
                {spotlight.description || 'Produk pilihan dengan tampilan utama yang membantu pelanggan fokus pada item terbaik Anda.'}
              </p>
            </div>

            <div className="flex flex-col gap-4 border-t border-white/12 pt-5 md:flex-row md:items-end md:justify-between">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.16em] text-orange-100/75">Harga mulai</p>
                <p className="text-3xl font-bold">{formatPrice(spotlight.price)}</p>
                {spotlight.weight ? (
                  <p className="text-sm text-orange-100/80">{spotlight.weight}</p>
                ) : null}
              </div>

              <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-semibold text-primary shadow-lg">
                Lihat detail produk
                <ArrowRight size={16} />
              </div>
            </div>
          </div>
        </button>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <div className="rounded-[28px] border border-[rgba(185,90,49,0.12)] bg-[rgba(255,247,241,0.86)] p-4 shadow-sm">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-primary">
              <MessageCircle size={14} />
              Siap Dibandingkan
            </div>
            <p className="text-sm leading-6 text-muted-foreground">
              Gunakan kartu di samping untuk membandingkan produk pendukung sebelum pelanggan
              memutuskan item yang paling pas.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {supportingProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={() => onProductClick(product)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
