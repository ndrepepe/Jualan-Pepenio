"use client";

import React from 'react';
import { Product } from '@/types/product';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Package, Scale, Plus } from 'lucide-react';
import { useCart } from '@/components/CartContext';
import { showSuccess } from '@/utils/toast';

interface ProductDetailProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

const ProductDetail: React.FC<ProductDetailProps> = ({ product, isOpen, onClose }) => {
  const { addToCart } = useCart();

  if (!product) return null;

  const handleWhatsAppOrder = () => {
    const message = encodeURIComponent(
      `Halo, saya mau pesan *${product.name}* sebanyak 1 pack. Apakah stok masih ada?`
    );
    window.open(`https://wa.me/6281234567890?text=${message}`, '_blank');
  };

  const handleAddToCart = () => {
    addToCart(product);
    showSuccess(`${product.name} ditambahkan ke keranjang!`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] sm:max-w-lg md:max-w-3xl p-0 overflow-hidden max-h-[90vh] flex flex-col md:flex-row border-none shadow-2xl">
        {/* Bagian Gambar */}
        <div className="relative w-full md:w-1/2 aspect-square md:aspect-auto bg-gray-100 shrink-0">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {!product.in_stock && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[2px]">
              <Badge variant="destructive" className="text-lg px-6 py-2 shadow-xl">
                Stok Habis
              </Badge>
            </div>
          )}
          <Badge className="absolute left-4 top-4 border-none bg-primary/90 px-3 py-1 text-white backdrop-blur-sm">
            {product.category}
          </Badge>
        </div>
        
        {/* Bagian Detail */}
        <div className="flex-1 flex flex-col p-6 md:p-8 overflow-y-auto bg-white relative">
          <div className="space-y-6">
            <DialogHeader className="space-y-3 text-left">
              <div className="flex items-center gap-3">
                {product.in_stock ? (
                  <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50 gap-1 px-2">
                    <Package size={14} />
                    <span>Tersedia</span>
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-red-500 border-red-200 bg-red-50 gap-1 px-2">
                    <Package size={14} />
                    <span>Stok Habis</span>
                  </Badge>
                )}
                {product.weight && (
                  <div className="flex items-center gap-1.5 text-gray-500 text-sm font-medium">
                    <Scale size={16} className="text-primary" />
                    <span>{product.weight}</span>
                  </div>
                )}
              </div>
              <DialogTitle className="text-2xl md:text-3xl font-extrabold text-gray-900 leading-tight">
                {product.name}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-1">
              <p className="text-sm text-gray-500 font-medium uppercase tracking-wider">Harga</p>
              <p className="text-3xl font-black text-primary">
                {formatPrice(product.price)}
              </p>
            </div>
            
            <div className="space-y-2">
              <p className="text-sm text-gray-500 font-medium uppercase tracking-wider">Deskripsi Produk</p>
              <p className="text-gray-600 text-base leading-relaxed">
                {product.description}
              </p>
            </div>
            
            <div className="pt-4 mt-auto space-y-3">
              <Button
                onClick={handleAddToCart}
                disabled={!product.in_stock}
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-primary py-6 text-lg font-bold text-white shadow-lg shadow-orange-100 transition-all hover:scale-[1.02] hover:bg-primary/90 active:scale-95"
              >
                <Plus size={24} />
                Tambah ke Keranjang
              </Button>
              
              <Button
                onClick={handleWhatsAppOrder}
                disabled={!product.in_stock}
                variant="outline"
                className="w-full border-green-500 text-green-600 hover:bg-green-50 py-6 text-lg font-bold rounded-2xl transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3"
              >
                <MessageCircle size={24} />
                Tanya via WhatsApp
              </Button>
              
              <p className="text-center text-[11px] text-gray-400 mt-3">
                Pilih "Tambah ke Keranjang" untuk mengumpulkan pesanan atau "Tanya via WhatsApp" untuk konsultasi langsung
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductDetail;
