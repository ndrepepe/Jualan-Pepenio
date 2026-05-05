"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Product, Category } from '@/types/product';
import { supabase } from '@/integrations/supabase/client';
import ProductCard from '@/components/ProductCard';
import ProductDetail from '@/components/ProductDetail';
import CategoryFilter from '@/components/CategoryFilter';
import SearchBar from '@/components/SearchBar';
import HeroBanner from '@/components/HeroBanner';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import FeaturedProducts from '@/components/FeaturedProducts';
import StoreCredibility from '@/components/StoreCredibility';
import UserTutorial from '@/components/UserTutorial';
import {
  Clock3,
  LayoutGrid,
  Loader2,
  Mail,
  MessageCircle,
  Package,
  SlidersHorizontal,
  Sparkles,
  Store,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type SortOption = 'latest' | 'price-asc' | 'price-desc' | 'name-asc';

const Index: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>(['All']);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('latest');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [featuredMode, setFeaturedMode] = useState<'selected' | 'random'>('selected');
  const [randomPool, setRandomPool] = useState<string[]>([]);
  const [siteSettings, setSiteSettings] = useState({
    name: 'Pepenio',
    tagline: 'Pilihan makanan yang rapi, jelas, dan mudah dipesan',
  });
  const [contactInfo, setContactInfo] = useState({
    whatsapp: '+62 812-3456-7890',
    email: 'info@pepenio.com',
    hours: '08.00 - 20.00',
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchContactInfo();
    fetchFeaturedMode();
    fetchRandomPool();
    fetchSiteSettings();
  }, []);

  const fetchSiteSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .in('key', ['site_name', 'site_tagline']);

      if (!error && data) {
        const settings = { ...siteSettings };
        data.forEach((item) => {
          if (item.key === 'site_name') settings.name = item.value;
          if (item.key === 'site_tagline') settings.tagline = item.value;
        });
        setSiteSettings(settings);
      }
    } catch (error) {
      console.error('Error fetching site settings:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching products:', error);
        return;
      }

      setProducts(data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        console.error('Error fetching categories:', error);
        return;
      }

      const categoryNames: Category[] = ['All', ...(data?.map((c) => c.name as Category) || [])];
      setCategories(categoryNames);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchContactInfo = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .in('key', ['contact_whatsapp', 'contact_email', 'contact_hours']);

      if (error) {
        console.error('Error fetching contact info:', error);
        return;
      }

      if (data && data.length > 0) {
        const info = {
          whatsapp: '+62 812-3456-7890',
          email: 'info@pepenio.com',
          hours: '08.00 - 20.00',
        };

        data.forEach((item) => {
          if (item.key === 'contact_whatsapp') info.whatsapp = item.value;
          if (item.key === 'contact_email') info.email = item.value;
          if (item.key === 'contact_hours') info.hours = item.value;
        });

        setContactInfo(info);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchFeaturedMode = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'featured_mode')
        .single();

      if (!error && data) {
        setFeaturedMode(data.value as 'selected' | 'random');
      }
    } catch (error) {
      console.error('Error fetching featured mode:', error);
    }
  };

  const fetchRandomPool = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'random_pool')
        .single();

      if (!error && data) {
        setRandomPool(JSON.parse(data.value));
      }
    } catch (error) {
      console.error('Error fetching random pool:', error);
    }
  };

  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    switch (sortBy) {
      case 'price-asc':
        return [...result].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...result].sort((a, b) => b.price - a.price);
      case 'name-asc':
        return [...result].sort((a, b) => a.name.localeCompare(b.name, 'id-ID'));
      case 'latest':
      default:
        return [...result].sort((a, b) => {
          const aDate = a.created_at ? new Date(a.created_at).getTime() : 0;
          const bDate = b.created_at ? new Date(b.created_at).getTime() : 0;
          return bDate - aDate;
        });
    }
  }, [products, selectedCategory, searchQuery, sortBy]);

  const inStockCount = useMemo(
    () => filteredProducts.filter((product) => product.in_stock).length,
    [filteredProducts],
  );

  const featuredCount = useMemo(
    () => products.filter((product) => product.featured).length,
    [products],
  );

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setIsDetailOpen(true);
  };

  return (
    <div className="min-h-screen pb-24 sm:pb-0">
      <header className="sticky top-0 z-40 border-b border-white/70 bg-[rgba(252,248,242,0.88)] text-foreground backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-primary/10 p-2 text-primary">
                <Store size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold">{siteSettings.name}</h1>
                <p className="text-xs text-muted-foreground">{siteSettings.tagline}</p>
              </div>
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <div className="rounded-full border border-white/80 bg-white/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
                Katalog online lebih rapi
              </div>
              <div className="rounded-full border border-white/80 bg-white/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
                Jam layanan {contactInfo.hours}
              </div>
            </div>
          </div>
        </div>
      </header>

      <HeroBanner
        siteName={siteSettings.name}
        siteTagline={siteSettings.tagline}
        productCount={products.length}
        categoryCount={categories.length - 1}
      />

      <main className="container mx-auto space-y-6 px-4 py-6 md:space-y-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Memuat katalog produk...</span>
          </div>
        ) : (
          <>
            <UserTutorial />

            <FeaturedProducts
              products={products}
              onProductClick={handleProductClick}
              mode={featuredMode}
              randomPool={randomPool}
            />

            <StoreCredibility
              siteName={siteSettings.name}
              productCount={products.length}
              categoryCount={categories.length - 1}
              contactHours={contactInfo.hours}
            />

            <div
              id="products-section"
              className="space-y-6 rounded-[32px] border border-white/70 bg-[rgba(255,255,255,0.8)] p-5 shadow-[0_20px_60px_rgba(91,55,32,0.08)] backdrop-blur-sm sm:p-6"
            >
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                  Katalog Produk
                </p>
                <h2 className="text-3xl text-foreground">Semua produk tampil lebih jelas</h2>
                <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                  Area jelajah produk sekarang lebih kaya kontrol: cari, filter, urutkan, lalu
                  bandingkan item dengan lebih cepat.
                </p>
              </div>

              <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
                <div className="space-y-4 rounded-[28px] border border-white/80 bg-[rgba(255,250,246,0.82)] p-4 shadow-sm">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <SlidersHorizontal size={16} className="text-primary" />
                    Jelajahi katalog dengan lebih presisi
                  </div>

                  <div className="grid gap-3 lg:grid-cols-[1fr_220px]">
                    <SearchBar
                      value={searchQuery}
                      onChange={setSearchQuery}
                      placeholder="Cari produk makanan..."
                    />

                    <div className="rounded-2xl border border-white/80 bg-white/90 px-3 py-2 shadow-sm">
                      <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        <Sparkles size={12} />
                        Urutkan
                      </div>
                      <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
                        <SelectTrigger className="h-10 border-0 bg-transparent px-0 shadow-none focus:ring-0">
                          <SelectValue placeholder="Pilih urutan" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="latest">Terbaru</SelectItem>
                          <SelectItem value="price-asc">Harga termurah</SelectItem>
                          <SelectItem value="price-desc">Harga tertinggi</SelectItem>
                          <SelectItem value="name-asc">Nama A-Z</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <CategoryFilter
                    categories={categories}
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                  <div className="rounded-[24px] border border-white/80 bg-white/90 p-4 shadow-sm">
                    <div className="mb-3 inline-flex rounded-full bg-secondary p-2 text-primary">
                      <LayoutGrid size={16} />
                    </div>
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Hasil tampil</p>
                    <p className="mt-1 text-2xl font-bold text-foreground">{filteredProducts.length}</p>
                    <p className="mt-2 text-sm text-muted-foreground">Produk relevan dengan filter Anda</p>
                  </div>
                  <div className="rounded-[24px] border border-white/80 bg-white/90 p-4 shadow-sm">
                    <div className="mb-3 inline-flex rounded-full bg-secondary p-2 text-primary">
                      <Package size={16} />
                    </div>
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Siap dipesan</p>
                    <p className="mt-1 text-2xl font-bold text-foreground">{inStockCount}</p>
                    <p className="mt-2 text-sm text-muted-foreground">Produk yang masih tersedia sekarang</p>
                  </div>
                  <div className="rounded-[24px] border border-white/80 bg-white/90 p-4 shadow-sm">
                    <div className="mb-3 inline-flex rounded-full bg-secondary p-2 text-primary">
                      <Sparkles size={16} />
                    </div>
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Layak disorot</p>
                    <p className="mt-1 text-2xl font-bold text-foreground">{featuredCount}</p>
                    <p className="mt-2 text-sm text-muted-foreground">Produk unggulan untuk promosi utama</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-[24px] border border-[rgba(91,55,32,0.08)] bg-[rgba(255,248,242,0.78)] p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  Menampilkan {filteredProducts.length} produk yang siap Anda jelajahi dan bandingkan.
                </p>
                <div className="flex flex-wrap gap-2 text-xs font-medium">
                  <span className="rounded-full bg-white px-3 py-1.5 text-primary shadow-sm">
                    Sort: {sortBy === 'latest' ? 'Terbaru' : sortBy === 'price-asc' ? 'Termurah' : sortBy === 'price-desc' ? 'Tertinggi' : 'Nama A-Z'}
                  </span>
                  <span className="rounded-full bg-white px-3 py-1.5 text-primary shadow-sm">
                    Filter: {selectedCategory}
                  </span>
                </div>
              </div>

              {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onClick={() => handleProductClick(product)}
                    />
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <Package className="mx-auto mb-4 text-muted-foreground/40" size={64} />
                  <h3 className="mb-2 text-lg font-semibold text-foreground">
                    Produk tidak ditemukan
                  </h3>
                  <p className="text-muted-foreground">
                    Coba ubah kata kunci, reset kategori, atau gunakan urutan lain agar hasil pencarian lebih luas.
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <footer id="contact-section" className="mt-12 border-t border-white/70 bg-[rgba(250,243,234,0.9)]">
        <div className="container mx-auto px-4 py-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-primary/10 p-2 text-primary">
                  <Store size={22} />
                </div>
                <span className="text-2xl text-foreground">{siteSettings.name}</span>
              </div>
              <p className="max-w-md text-sm leading-6 text-muted-foreground">
                Katalog ini kami rapikan agar produk terlihat lebih meyakinkan, harga lebih jelas,
                dan proses pemesanan terasa lebih profesional untuk pelanggan baru maupun pelanggan lama.
              </p>
              <div className="flex flex-wrap gap-2 text-xs font-medium">
                <span className="rounded-full bg-white px-3 py-1.5 text-primary shadow-sm">Tampilan katalog rapi</span>
                <span className="rounded-full bg-white px-3 py-1.5 text-primary shadow-sm">Checkout via WhatsApp</span>
                <span className="rounded-full bg-white px-3 py-1.5 text-primary shadow-sm">Informasi produk jelas</span>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl text-foreground">Kategori</h3>
              <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                {categories.filter((c) => c !== 'All').slice(0, 8).map((category) => (
                  <span key={category} className="rounded-full border border-white/70 bg-white/85 px-3 py-1.5 shadow-sm">
                    {category}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl text-foreground">Kontak</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 text-primary" size={16} />
                  <span>WhatsApp: {contactInfo.whatsapp}</span>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 text-primary" size={16} />
                  <span>Email: {contactInfo.email}</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock3 className="mt-0.5 text-primary" size={16} />
                  <span>Jam operasional: {contactInfo.hours}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-white/80 pt-6 text-center">
            <p className="text-sm text-muted-foreground">
              © 2026 {siteSettings.name}. Katalog digital untuk pengalaman belanja yang lebih rapi dan profesional.
            </p>
          </div>
        </div>
      </footer>

      <ProductDetail
        product={selectedProduct}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
      />

      <WhatsAppFloat />
    </div>
  );
};

export default Index;
