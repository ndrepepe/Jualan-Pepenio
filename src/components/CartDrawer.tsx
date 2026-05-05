"use client";

import React, { useState, useEffect } from 'react';
import { useCart } from '@/components/CartContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Minus, Plus, Trash2, ShoppingBag, MessageCircle, Loader2, User } from 'lucide-react';
import { showError, showSuccess } from '@/utils/toast';

interface CartDrawerProps {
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

const formatWhatsAppNumber = (input: string): string => {
  let number = input.replace(/\D/g, '');
  if (number.startsWith('0')) {
    number = '62' + number.substring(1);
  }
  if (!number.startsWith('62')) {
    number = '62' + number;
  }
  return number;
};

const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
  const { items, updateQuantity, removeFromCart, clearCart, totalPrice } = useCart();
  const [whatsappNumber, setWhatsappNumber] = useState('6281234567890');
  const [waGreeting, setWaGreeting] = useState('Halo, saya mau pesan:');
  const [waClosing, setWaClosing] = useState('Apakah stok masih ada?');
  const [siteName, setSiteName] = useState('Pepenio');
  const [customerName, setCustomerName] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchSettings();
    }
  }, [isOpen]);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('key, value')
        .in('key', ['contact_whatsapp', 'wa_greeting', 'wa_closing', 'site_name']);

      if (error) {
        console.error('[CartDrawer] Error fetching settings:', error);
        return;
      }

      if (data && data.length > 0) {
        data.forEach((item) => {
          if (item.key === 'contact_whatsapp') {
            setWhatsappNumber(formatWhatsAppNumber(item.value));
          }
          if (item.key === 'wa_greeting') setWaGreeting(item.value);
          if (item.key === 'wa_closing') setWaClosing(item.value);
          if (item.key === 'site_name') setSiteName(item.value);
        });
      }
    } catch (error) {
      console.error('[CartDrawer] Error:', error);
    }
  };

  const saveOrderToDatabase = async () => {
    try {
      const orderData = {
        customer_name: customerName.trim(),
        order_notes: orderNotes.trim() || null,
        total_price: totalPrice,
        items: items.map(item => ({
          id: item.product.id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          weight: item.product.weight
        }))
      };

      const { error } = await supabase
        .from('orders')
        .insert([orderData]);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('[CartDrawer] Error saving order:', error);
      return false;
    }
  };

  const handleWhatsAppCheckout = async () => {
    if (items.length === 0 || !customerName.trim()) return;

    try {
      setIsProcessing(true);
      
      // Simpan ke database
      const saved = await saveOrderToDatabase();
      if (!saved) {
        showError('Gagal menyimpan data pesanan ke database, tapi Anda tetap bisa mengirim via WhatsApp.');
      }

      // Susun pesan teks
      let message = `${waGreeting}\n\n`;
      message += `*PESANAN BARU - ${siteName}*\n\n`;
      message += `*Nama:* ${customerName}\n`;
      if (orderNotes) message += `*Keterangan:* ${orderNotes}\n`;
      message += `\n*Daftar Pesanan:*\n`;
      
      items.forEach((item, index) => {
        // Hanya mencantumkan No, Nama Produk, dan Jumlah
        message += `${index + 1}. ${item.product.name} x ${item.quantity}\n`;
      });
      
      // Menghapus Total Pembayaran sesuai permintaan
      message += `\n${waClosing}`;

      const encodedMessage = encodeURIComponent(message);
      window.open(`https://wa.me/${whatsappNumber}?text=${encodedMessage}`, '_blank');

      showSuccess('Pesanan berhasil dikirim! Terima kasih.');
      clearCart();
      setCustomerName('');
      setOrderNotes('');
      onClose();
    } catch (error) {
      console.error('Checkout error:', error);
      showError('Gagal memproses pesanan');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent 
        side="bottom" 
        className="h-[90vh] sm:h-[80vh] rounded-t-3xl p-0 flex flex-col"
      >
        <div className="p-4 sm:p-6 border-b bg-white rounded-t-3xl shrink-0">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <ShoppingBag className="h-5 w-5 text-primary sm:h-6 sm:w-6" />
              Keranjang Belanja
              {items.length > 0 && (
                <span className="text-sm font-normal text-gray-500">
                  ({items.reduce((sum, item) => sum + item.quantity, 0)} item)
                </span>
              )}
            </SheetTitle>
          </SheetHeader>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="text-gray-300 w-16 h-16 mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">
                Keranjang Kosong
              </h3>
              <p className="text-gray-400 text-sm">
                Tambahkan produk ke keranjang untuk mulai berbelanja
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex gap-3 bg-gray-50 rounded-xl p-3"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-800 text-sm sm:text-base line-clamp-1">
                        {item.product.name}
                      </h4>
                      <p className="mt-0.5 text-sm font-bold text-primary sm:text-base">
                        {formatPrice(item.product.price)}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity - 1)
                            }
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-8 text-center font-semibold text-sm">
                            {item.quantity}
                          </span>
                          <button
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity + 1)
                            }
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <button
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors"
                          onClick={() => removeFromCart(item.product.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  onClick={clearCart}
                  className="w-full py-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 size={14} />
                  Hapus Semua
                </button>
              </div>

              <div className="space-y-4 rounded-2xl border border-[hsl(var(--border))] bg-secondary/60 p-4">
                <div className="space-y-2">
                  <Label htmlFor="orderNotes" className="flex items-center gap-2 font-semibold text-foreground">
                    <MessageCircle size={16} />
                    Keterangan (Opsional)
                  </Label>
                  <Input
                    id="orderNotes"
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="Contoh: Tambah es batu, pedas, dll..."
                    className="border-white bg-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="customerName" className="flex items-center gap-2 font-semibold text-foreground">
                    <User size={16} />
                    Nama Pemesan (Wajib)
                  </Label>
                  <Input
                    id="customerName"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Masukkan nama Anda..."
                    className="border-white bg-white"
                  />
                  {!customerName.trim() && (
                    <p className="text-[10px] text-red-500 font-medium">
                      * Nama pemesan wajib diisi
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-4 sm:p-6 border-t bg-white shrink-0">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600 text-sm sm:text-base">Total</span>
                <span className="text-xl font-bold text-primary sm:text-2xl">
                  {formatPrice(totalPrice)}
                </span>
              </div>
              <Button
                onClick={handleWhatsAppCheckout}
                disabled={isProcessing || !customerName.trim()}
                className={`w-full py-5 sm:py-6 text-sm sm:text-base font-semibold rounded-xl transition-all ${
                  !customerName.trim() 
                    ? 'bg-gray-300 cursor-not-allowed' 
                    : 'bg-green-500 hover:bg-green-600 text-white'
                }`}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <MessageCircle className="mr-2 w-4 h-4 sm:w-5 sm:h-5" />
                    Checkout via WhatsApp (Teks)
                  </>
                )}
              </Button>
              <p className="text-[10px] text-center text-gray-400">
                {!customerName.trim() 
                  ? 'Silakan isi nama pemesan terlebih dahulu' 
                  : 'Rincian pesanan akan dikirim langsung ke WhatsApp'}
              </p>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawer;
