"use client";

import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/button';
import { FileSpreadsheet, Upload, Loader2, Download, Info, AlertCircle } from 'lucide-react';
import { showError, showSuccess } from '@/utils/toast';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

interface ExcelUploadProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const ExcelUpload: React.FC<ExcelUploadProps> = ({ isOpen, onClose, onSuccess }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const downloadTemplate = () => {
    const template = [
      {
        'Nama Produk': 'Nugget Ayam Spesial',
        'Kategori': 'Nugget',
        'Supplier': 'PT Makanan Sehat',
        'Harga Jual': 45000,
        'Harga Beli': 35000,
        'Berat': '500g',
        'Deskripsi': 'Nugget ayam renyah kualitas premium.',
        'Stok (Tersedia/Habis)': 'Tersedia',
        'URL Gambar': 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400',
        'Unggulan (Ya/Tidak)': 'Tidak'
      }
    ];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template Produk");
    XLSX.writeFile(wb, "Template_Produk_Pepenio.xlsx");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
  };

  const processExcel = async () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      showError('Silakan pilih file Excel terlebih dahulu');
      return;
    }

    try {
      setIsProcessing(true);
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      if (jsonData.length === 0) {
        showError('File Excel kosong atau format tidak sesuai');
        return;
      }

      const productsToInsert = [];
      const categoriesToEnsure = new Set<string>();
      const suppliersToEnsure = new Set<string>();

      // First pass: collect categories and suppliers
      for (const row of jsonData as any[]) {
        if (row['Kategori']) categoriesToEnsure.add(String(row['Kategori']).trim());
        if (row['Supplier']) suppliersToEnsure.add(String(row['Supplier']).trim());
      }

      // 1. Ensure categories exist
      for (const catName of Array.from(categoriesToEnsure)) {
        const { data: existingCat } = await supabase
          .from('categories')
          .select('id')
          .eq('name', catName)
          .maybeSingle();

        if (!existingCat) {
          await supabase.from('categories').insert([{ name: catName }]);
        }
      }

      // 2. Ensure suppliers exist and map names to IDs
      const supplierMap = new Map<string, string>();
      for (const supName of Array.from(suppliersToEnsure)) {
        const { data: existingSup } = await supabase
          .from('suppliers')
          .select('id')
          .eq('name', supName)
          .maybeSingle();

        if (existingSup) {
          supplierMap.set(supName, existingSup.id);
        } else {
          const { data: newSup, error: supError } = await supabase
            .from('suppliers')
            .insert([{ name: supName }])
            .select()
            .single();
          
          if (!supError && newSup) {
            supplierMap.set(supName, newSup.id);
          }
        }
      }

      // 3. Prepare products
      for (const row of jsonData as any[]) {
        const name = row['Nama Produk'];
        const category = row['Kategori'];
        const price = row['Harga Jual'];
        const image = row['URL Gambar'];
        const description = row['Deskripsi'];
        const supplierName = row['Supplier'] ? String(row['Supplier']).trim() : null;

        if (!name || !category || !price || !image || !description) {
          console.warn('Melewati baris karena data tidak lengkap:', row);
          continue;
        }

        productsToInsert.push({
          name: String(name),
          category: String(category),
          price: Number(price),
          cost_price: row['Harga Beli'] ? Number(row['Harga Beli']) : null,
          weight: row['Berat'] ? String(row['Berat']) : null,
          description: String(description),
          image: String(image),
          in_stock: String(row['Stok (Tersedia/Habis)']).toLowerCase() !== 'habis',
          featured: String(row['Unggulan (Ya/Tidak)']).toLowerCase() === 'ya',
          supplier_id: supplierName ? supplierMap.get(supplierName) : null
        });
      }

      if (productsToInsert.length === 0) {
        showError('Tidak ada data valid untuk diimpor');
        return;
      }

      // 4. Insert products
      const { error } = await supabase.from('products').insert(productsToInsert);

      if (error) throw error;

      showSuccess(`Berhasil mengimpor ${productsToInsert.length} produk!`);
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Excel processing error:', error);
      showError('Gagal memproses file Excel: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="text-green-600" />
            Tambah Produk via Excel
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 space-y-3">
            <div className="flex items-start gap-2 text-blue-800">
              <Info size={18} className="shrink-0 mt-0.5" />
              <p className="text-sm font-medium">Petunjuk Penggunaan:</p>
            </div>
            <ul className="text-xs text-blue-700 space-y-1.5 list-disc pl-5">
              <li>Gunakan template yang telah disediakan agar format sesuai.</li>
              <li>Kolom <b>Supplier</b> akan otomatis didaftarkan jika belum ada.</li>
              <li>Kolom <b>URL Gambar</b> harus berisi link gambar yang valid.</li>
              <li>Kategori baru akan otomatis dibuat jika belum ada di sistem.</li>
            </ul>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={downloadTemplate}
              className="w-full bg-white border-blue-200 text-blue-600 hover:bg-blue-50"
            >
              <Download size={14} className="mr-2" />
              Unduh Template Excel
            </Button>
          </div>

          <div className="space-y-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".xlsx, .xls"
              className="hidden"
            />
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                fileName ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50'
              }`}
            >
              {fileName ? (
                <div className="space-y-2">
                  <FileSpreadsheet className="mx-auto text-green-600" size={40} />
                  <p className="text-sm font-medium text-green-800">{fileName}</p>
                  <p className="text-xs text-green-600">Klik untuk mengganti file</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="mx-auto text-gray-400" size={40} />
                  <p className="text-sm font-medium text-gray-600">Klik untuk pilih file Excel</p>
                  <p className="text-xs text-gray-400">Format: .xlsx atau .xls</p>
                </div>
              )}
            </div>
          </div>

          {fileName && (
            <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-100 rounded-lg text-amber-800">
              <AlertCircle size={16} className="shrink-0" />
              <p className="text-[11px]">Pastikan data sudah benar sebelum mengunggah. Proses ini tidak dapat dibatalkan.</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isProcessing}>Batal</Button>
          <Button 
            onClick={processExcel} 
            disabled={!fileName || isProcessing}
            className="bg-green-600 hover:bg-green-700"
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 animate-spin" size={16} />
                Memproses...
              </>
            ) : (
              <>
                <Upload className="mr-2" size={16} />
                Unggah Sekarang
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ExcelUpload;