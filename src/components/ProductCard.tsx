"use client";

import React from 'react';
import { Product } from '@/types/product';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowUpRight, Flame, Package, Plus, Scale } from 'lucide-react';
import { useCart } from '@/components/CartContext';
import { showSuccess } from '@/utils/toast';

interface ProductCardProps {
  product: Product;
  onClick: () => void;
}

const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

const ProductCard: React.FC<ProductCardProps> = ({ product, onClick }) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product);
    showSuccess(`${product.name} ditambahkan ke keranjang!`);
  };

  return (
    <Card
      className="group relative cursor-pointer overflow-hidden border border-white/80 bg-white/90 shadow-[0_14px_34px_rgba(91,55,32,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_48px_rgba(91,55,32,0.14)] active:scale-[0.98]"
      onClick={onClick}
    >
      <div className="relative aspect-[0.94] overflow-hidden bg-secondary/80">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/35 via-black/10 to-transparent" />

        <div className="absolute left-2 top-2 flex flex-wrap gap-1.5 sm:left-3 sm:top-3">
          {product.featured ? (
            <Badge className="gap-1 border-none bg-[#fff2e8] px-2 py-1 text-[10px] text-primary shadow-sm hover:bg-[#fff2e8] sm:text-xs">
              <Flame size={12} />
              Unggulan
            </Badge>
          ) : null}
        </div>

        <Badge className="absolute right-2 top-2 border border-white/80 bg-[rgba(255,248,242,0.92)] px-1.5 py-0.5 text-[9px] text-primary shadow-sm hover:bg-[rgba(255,248,242,0.92)] sm:right-3 sm:top-3 sm:px-2 sm:text-xs">
          {product.category}
        </Badge>

        {!product.in_stock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <Badge variant="destructive" className="px-3 py-1 text-xs">
              Stok Habis
            </Badge>
          </div>
        )}

        {product.in_stock && (
          <button
            onClick={handleAddToCart}
            className="absolute bottom-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-primary shadow-lg transition-all duration-200 hover:scale-110 hover:bg-orange-50 active:scale-95"
            title="Tambah ke keranjang"
          >
            <Plus size={18} strokeWidth={2.5} />
          </button>
        )}
      </div>

      <CardContent className="space-y-3 p-3 sm:p-4">
        <div className="space-y-2">
          <h3 className="min-h-[2.5rem] line-clamp-2 text-sm font-semibold leading-tight text-foreground sm:text-[15px]">
            {product.name}
          </h3>
          <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
            {product.description || 'Produk siap dipesan melalui katalog digital yang lebih praktis.'}
          </p>
        </div>

        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              Harga
            </p>
            <p className="text-base font-bold text-primary sm:text-lg">
              {formatPrice(product.price)}
            </p>
          </div>
          <div className="rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold text-primary">
            Lihat detail
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[rgba(91,55,32,0.08)] pt-3">
          {product.weight ? (
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground sm:text-xs">
              <Scale size={12} />
              <span>{product.weight}</span>
            </div>
          ) : (
            <span className="text-[10px] text-muted-foreground sm:text-xs">
              Berat menyesuaikan produk
            </span>
          )}

          {product.in_stock ? (
            <div className="flex items-center gap-1 text-[10px] text-emerald-700 sm:text-xs">
              <Package size={12} />
              <span>Siap dipesan</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[10px] text-red-500 sm:text-xs">
              <Package size={12} />
              <span>Stok habis</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 text-[11px] font-medium text-primary/80">
          <ArrowUpRight size={13} />
          <span>Buka detail dan cek pesanan</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductCard;
