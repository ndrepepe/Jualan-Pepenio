"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Settings, 
  Tag, 
  Phone, 
  Layout, 
  KeyRound, 
  Sparkles, 
  ShoppingCart,
  CheckCircle2,
  Info
} from 'lucide-react';

const AdminTutorial: React.FC = () => {
  const steps = [
    {
      title: "Kelola Produk",
      icon: <Settings className="text-blue-600" size={20} />,
      description: "Tambah produk baru dengan gambar, harga, dan deskripsi. Anda juga bisa mengatur stok (Tersedia/Habis) dengan satu klik switch."
    },
    {
      title: "Kelola Kategori",
      icon: <Tag className="text-blue-600" size={20} />,
      description: "Buat kategori produk seperti 'Nugget', 'Sosis', dll. Kategori ini akan muncul sebagai filter di halaman utama."
    },
    {
      title: "Produk Unggulan",
      icon: <Sparkles className="text-blue-600" size={20} />,
      description: "Pilih 4 produk terbaik untuk ditampilkan di bagian atas halaman utama. Anda bisa memilih secara manual atau membiarkan sistem memilih secara acak."
    },
    {
      title: "Pengaturan Kontak & WA",
      icon: <Phone className="text-blue-600" size={20} />,
      description: "Masukkan nomor WhatsApp Anda (format: 628xxx) dan atur template pesan otomatis agar pelanggan mudah memesan."
    },
    {
      title: "Identitas Situs",
      icon: <Layout className="text-blue-600" size={20} />,
      description: "Ubah nama toko dan tagline yang muncul di header dan footer halaman utama."
    },
    {
      title: "Keamanan",
      icon: <KeyRound className="text-blue-600" size={20} />,
      description: "Jangan lupa untuk mengubah password admin secara berkala di tab Pengaturan Situs."
    }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3">
        <Info className="text-blue-600 shrink-0 mt-1" size={20} />
        <div>
          <h3 className="font-bold text-blue-800">Panduan Admin</h3>
          <p className="text-sm text-blue-700">
            Selamat datang di Dashboard Admin! Gunakan panel ini untuk mengelola seluruh konten toko online Anda.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((step, index) => (
          <Card key={index} className="border-none shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                {step.icon}
                {step.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 leading-relaxed">
                {step.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-none overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <ShoppingCart size={120} />
        </div>
        <CardContent className="p-6 relative z-10">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <CheckCircle2 size={20} />
            Tips Cepat:
          </h3>
          <ul className="space-y-3 text-sm text-blue-50">
            <li className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-200 mt-1.5 shrink-0" />
              Gunakan gambar produk yang terang dan jelas untuk menarik pembeli.
            </li>
            <li className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-200 mt-1.5 shrink-0" />
              Pastikan nomor WhatsApp sudah benar agar pesanan masuk ke HP Anda.
            </li>
            <li className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-200 mt-1.5 shrink-0" />
              Update stok secara rutin agar pembeli tidak kecewa saat memesan.
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminTutorial;