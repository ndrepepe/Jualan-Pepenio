"use client";

import React from 'react';
import { 
  Search,
  ShoppingCart, 
  MessageCircle, 
  MousePointer2
} from 'lucide-react';

const UserTutorial: React.FC = () => {
  const steps = [
    {
      icon: <Search className="text-primary" size={18} />,
      title: "Cari Produk",
      description: "Gunakan pencarian atau filter kategori."
    },
    {
      icon: <MousePointer2 className="text-primary" size={18} />,
      title: "Lihat Detail",
      description: "Klik gambar untuk info lengkap."
    },
    {
      icon: <ShoppingCart className="text-primary" size={18} />,
      title: "Tambah ke Keranjang",
      description: "Klik tombol '+' pada produk."
    },
    {
      icon: <MessageCircle className="text-primary" size={18} />,
      title: "Checkout via WA",
      description: "Kirim pesanan lewat WhatsApp."
    }
  ];

  return (
    <section className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm">
      <h2 className="mb-4 text-center text-base font-bold text-foreground">
        Cara Mudah Berbelanja
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {steps.map((step, index) => (
          <div key={index} className="flex items-start gap-2.5 group">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary transition-colors group-hover:bg-accent">
              {step.icon}
              <div className="absolute -left-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                {index + 1}
              </div>
            </div>
            <div className="min-w-0">
              <h3 className="text-xs font-semibold leading-tight text-foreground">{step.title}</h3>
              <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default UserTutorial;
