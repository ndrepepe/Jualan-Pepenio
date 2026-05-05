"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, X, Loader2, ImageIcon, Info } from 'lucide-react';
import { showError } from '@/utils/toast';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  onFileSelect?: (file: File | null) => void;
}

const MAX_SIZE_KB = 200;
const MAX_SIZE_BYTES = MAX_SIZE_KB * 1024;

const ImageUpload: React.FC<ImageUploadProps> = ({ value, onChange, onFileSelect }) => {
  const [preview, setPreview] = useState<string>(value || '');
  const [isCompressing, setIsCompressing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPreview(value || '');
  }, [value]);

  const compressImage = (file: File): Promise<File> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          const MAX_DIMENSION = 1200;
          if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
            if (width > height) {
              height = Math.round((height * MAX_DIMENSION) / width);
              width = MAX_DIMENSION;
            } else {
              width = Math.round((width * MAX_DIMENSION) / height);
              height = MAX_DIMENSION;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Could not get canvas context'));
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);

          let quality = 0.9;
          const tryCompress = () => {
            canvas.toBlob(
              (blob) => {
                if (!blob) {
                  reject(new Error('Compression failed'));
                  return;
                }

                if (blob.size <= MAX_SIZE_BYTES || quality <= 0.1) {
                  const compressedFile = new File([blob], file.name, {
                    type: 'image/jpeg',
                    lastModified: Date.now(),
                  });
                  resolve(compressedFile);
                } else {
                  quality -= 0.1;
                  tryCompress();
                }
              },
              'image/jpeg',
              quality
            );
          };

          tryCompress();
        };
        img.onerror = () => reject(new Error('Failed to load image'));
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showError('File harus berupa gambar!');
      return;
    }

    try {
      setIsCompressing(true);

      let processedFile = file;

      if (file.size > MAX_SIZE_BYTES) {
        processedFile = await compressImage(file);
      }

      if (processedFile.size > MAX_SIZE_BYTES) {
        showError(`Gambar masih terlalu besar setelah kompresi (maks ${MAX_SIZE_KB}KB)`);
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(processedFile);

      onFileSelect?.(processedFile);
    } catch (error) {
      console.error('Error processing image:', error);
      showError('Gagal memproses gambar');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleRemove = () => {
    setPreview('');
    onChange('');
    onFileSelect?.(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {preview ? (
        <div className="relative group">
          <div className="relative w-full aspect-video rounded-lg overflow-hidden border bg-gray-100">
            <img
              src={preview}
              alt="Preview"
              className="w-full h-full object-cover"
            />
            {isCompressing && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-white" />
              </div>
            )}
          </div>
          <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              type="button"
              size="icon"
              variant="secondary"
              onClick={handleClick}
              className="h-8 w-8 bg-white/90 hover:bg-white"
              disabled={isCompressing}
            >
              <Upload size={14} />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="destructive"
              onClick={handleRemove}
              className="h-8 w-8"
              disabled={isCompressing}
            >
              <X size={14} />
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          disabled={isCompressing}
          className="w-full aspect-video rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-500 hover:bg-blue-50 transition-colors flex flex-col items-center justify-center gap-2 text-gray-500 hover:text-blue-600"
        >
          {isCompressing ? (
            <>
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="text-sm">Mengompresi gambar...</span>
            </>
          ) : (
            <>
              <ImageIcon size={32} />
              <span className="text-sm font-medium">Klik untuk upload gambar</span>
              <span className="text-xs">Maksimal {MAX_SIZE_KB}KB</span>
              <div className="flex items-center gap-1 text-xs text-blue-500 bg-blue-50 px-2 py-1 rounded-full mt-1">
                <Info size={12} />
                <span>Jika ukuran melebihi {MAX_SIZE_KB}KB, gambar akan dikompres otomatis</span>
              </div>
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default ImageUpload;