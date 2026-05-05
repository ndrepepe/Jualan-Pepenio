"use client";

import React, { useState, useEffect } from 'react';
import { MessageCircle, X } from 'lucide-react';
import CartButton from '@/components/CartButton';
import { supabase } from '@/integrations/supabase/client';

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

const WhatsAppFloat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [siteName, setSiteName] = useState('Pepenio');
  const [whatsappNumber, setWhatsappNumber] = useState('6281234567890');
  const [waFloatGreeting, setWaFloatGreeting] = useState('Halo, saya ingin bertanya tentang produk Anda.');

  useEffect(() => {
    fetchWhatsAppSettings();
  }, []);

  const fetchWhatsAppSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('key, value')
        .in('key', ['contact_whatsapp', 'wa_float_greeting', 'site_name']);

      if (error) {
        console.error('[WhatsAppFloat] Error fetching settings:', error);
        return;
      }

      if (data && data.length > 0) {
        data.forEach((item) => {
          if (item.key === 'contact_whatsapp') {
            setWhatsappNumber(formatWhatsAppNumber(item.value));
          }
          if (item.key === 'wa_float_greeting') {
            setWaFloatGreeting(item.value);
          }
          if (item.key === 'site_name') {
            setSiteName(item.value);
          }
        });
      }
    } catch (error) {
      console.error('[WhatsAppFloat] Error:', error);
    }
  };

  const handleWhatsAppClick = () => {
    const message = encodeURIComponent(waFloatGreeting);
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');
  };

  return (
    <>
      <div className="fixed bottom-4 left-4 right-4 z-50 sm:hidden">
        <div className="grid grid-cols-2 gap-3 rounded-[24px] border border-white/70 bg-[rgba(91,55,32,0.12)] p-3 shadow-[0_18px_40px_rgba(55,18,11,0.16)] backdrop-blur-xl">
          <CartButton mode="dock" />
          <button
            onClick={handleWhatsAppClick}
            className="flex items-center justify-center gap-2 rounded-2xl bg-green-500 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform active:scale-[0.98]"
          >
            <MessageCircle size={18} />
            Chat WhatsApp
          </button>
        </div>
      </div>

      <div className="fixed bottom-6 right-6 z-50 hidden flex-col-reverse items-center gap-3 sm:flex">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white shadow-lg transition-all duration-300 hover:scale-110 hover:bg-green-600 active:scale-95"
        >
          {isOpen ? (
            <X size={24} />
          ) : (
            <MessageCircle size={24} />
          )}
        </button>

        <CartButton />

        {isOpen && (
          <div className="absolute bottom-32 right-0 w-72 overflow-hidden rounded-2xl bg-white shadow-2xl duration-300 animate-in slide-in-from-bottom-4">
            <div className="bg-[#1f6f4a] p-4 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
                    <MessageCircle size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold">{siteName}</h3>
                    <p className="text-xs text-green-100">
                      Hubungi kami untuk cek stok dan pemesanan
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white/80 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="space-y-3 bg-[#fffaf6] p-4">
              <div className="max-w-[85%] rounded-2xl rounded-tl-none bg-white p-3 shadow-sm">
                <p className="text-sm text-gray-700">
                  Halo! Ada yang bisa kami bantu hari ini?
                </p>
              </div>
              <button
                onClick={handleWhatsAppClick}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-500 py-3 text-base font-medium text-white transition-colors hover:bg-green-600"
              >
                <MessageCircle size={18} />
                Mulai Chat
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default WhatsAppFloat;
