"use client";

import React from 'react';
import { Input } from '@/components/ui/input';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = "Cari produk...",
}) => {
  return (
    <div className="relative rounded-2xl border border-white/80 bg-white/85 shadow-sm backdrop-blur-sm">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-primary/60" size={20} />
      <Input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-14 rounded-2xl border-0 bg-transparent pl-10 pr-10 text-sm focus-visible:ring-2 focus-visible:ring-ring"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X size={20} />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
