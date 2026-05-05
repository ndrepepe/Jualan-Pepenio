"use client";

import React, { useState, useEffect } from 'react';
import { useCart, CartItem } from '../context/CartContext';
import { 
  ShoppingCart, 
  X, 
  Plus, 
  Minus, 
  Trash2, 
  MessageCircle,
  ShoppingBag
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';

const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

const Cart: React.FC = () => {
  const { state, dispatch } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState('6281234567890');
  const [waGreeting, setWaGreeting] = useState('Halo, saya mau pesan:');
  const [waClosing, setWaClosing] = useState('Apakah stok masih ada?');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('key, value')
        .in('key', ['contact_whatsapp', 'wa_greeting', 'wa_closing']);

      if (error) {
        console.error('Error fetching settings:', error);
        return;
      }

      if (data && data.length > 0) {
        data.forEach((item) => {
          if (item.key === 'contact_whatsapp') {
            let number = item.value.replace(/\D/g, '');
            if (number.startsWith('0')) {
              number = '62' + number.substring(1);
            }
            if (!number.startsWith('62')) {
              number = '62' + number;
            }
            setWhatsappNumber(number);
          }
          if (item.key === 'wa_greeting') setWaGreeting(item.value);
          if (item.key === 'wa_closing') setWaClosing(item.value);
        });
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const totalItems = state.items.reduce((sum: number, item: CartItem) => sum + item.quantity, 0);
  const totalPrice = state.items.reduce(
    (sum: number, item: CartItem) => sum + item.product.price * item.quantity,
    0
  );

  const handleCheckout = () => {
    const productList = state.items
      .map(
        (item: CartItem) =>
          `• ${item.product.name} - ${item.product.weight || 'N/A'} - ${formatPrice(item.product.price)} - ${item.quantity} = ${formatPrice(item.product.price * item.quantity)}`
      )
      .join('\n');

    const message = encodeURIComponent(
      `${waGreeting}\n\n${productList}\n\nTotal: ${formatPrice(totalPrice)}\n\n${waClosing}`
    );

    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');
  };

  return (
    <>
      {/* Cart Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 right-4 sm:bottom-24 sm:right-6 z-40 w-12 h-12 sm:w-14 sm:h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95"
      >
        <ShoppingCart size={20} className="sm:w-6 sm:h-6" />
        {totalItems > 0 && (
          <Badge className="absolute -top-1 -right-1 bg-red-500 text-white border-2 border-white w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center p-0 text-[10px] sm:text-xs">
            {totalItems}
          </Badge>
        )}
      </button>

      {/* Cart Sidebar Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] transition-opacity animate-in fade-in duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Cart Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[400px] bg-white z-[70] shadow-2xl transition-transform duration-300 ease-in-out transform ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b flex items-center justify-between bg-blue-600 text-white">
            <div className="flex items-center gap-2">
              <ShoppingBag size={20} />
              <h2 className="font-bold text-lg">Keranjang Belanja</h2>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-blue-700 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {state.items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-60">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
                  <ShoppingCart size={40} className="text-gray-400" />
                </div>
                <div>
                  <p className="font-semibold text-gray-600">Keranjang Kosong</p>
                  <p className="text-sm text-gray-400">Belum ada produk yang ditambahkan</p>
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => setIsOpen(false)}
                  className="mt-4"
                >
                  Mulai Belanja
                </Button>
              </div>
            ) : (
              state.items.map((item: CartItem) => (
                <div
                  key={item.product.id}
                  className="flex gap-4 p-3 bg-gray-50 rounded-xl border border-gray-100 group"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-20 h-20 rounded-lg object-cover shadow-sm"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-semibold text-gray-800 text-sm line-clamp-1">
                          {item.product.name}
                        </h3>
                        <button
                          onClick={() =>
                            dispatch({
                              type: 'REMOVE_FROM_CART',
                              payload: item.product.id,
                            })
                          }
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {item.product.weight || 'N/A'} • {formatPrice(item.product.price)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border rounded-lg bg-white overflow-hidden">
                        <button
                          onClick={() =>
                            dispatch({
                              type: 'UPDATE_QUANTITY',
                              payload: {
                                productId: item.product.id,
                                quantity: Math.max(1, item.quantity - 1),
                              },
                            })
                          }
                          className="p-1.5 hover:bg-gray-50 text-gray-600"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="px-3 text-sm font-medium w-8 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            dispatch({
                              type: 'UPDATE_QUANTITY',
                              payload: {
                                productId: item.product.id,
                                quantity: item.quantity + 1,
                              },
                            })
                          }
                          className="p-1.5 hover:bg-gray-50 text-gray-600"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <p className="font-bold text-blue-600 text-sm">
                        {formatPrice(item.product.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {state.items.length > 0 && (
            <div className="p-4 border-t bg-gray-50 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600 font-medium">Total Pembayaran</span>
                <span className="text-xl font-bold text-blue-600">
                  {formatPrice(totalPrice)}
                </span>
              </div>
              <Button
                onClick={handleCheckout}
                className="w-full bg-green-500 hover:bg-green-600 text-white py-6 rounded-xl font-bold text-lg shadow-lg shadow-green-100 flex items-center justify-center gap-2"
              >
                <MessageCircle size={24} />
                Checkout via WhatsApp
              </Button>
              <p className="text-[10px] text-center text-gray-400">
                Pesanan akan dikirimkan melalui chat WhatsApp otomatis
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Cart;