"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Product, Supplier } from '@/types/product';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ImageUpload from '@/components/ImageUpload';
import AdminTutorial from '@/components/AdminTutorial';
import ExcelUpload from '@/components/ExcelUpload';
import { 
  Pencil, 
  Trash2, 
  Plus, 
  Lock, 
  ArrowLeft, 
  Share2, 
  Loader2,
  Settings,
  KeyRound,
  Eye,
  EyeOff,
  Tag,
  FolderOpen,
  Phone,
  Mail,
  Clock,
  Save,
  Star,
  Sparkles,
  Shuffle,
  ListChecks,
  Layout,
  MessageSquare,
  ShoppingCart,
  Send,
  BookOpen,
  Search,
  Filter,
  X,
  ClipboardList,
  User,
  Calendar,
  Truck,
  MapPin,
  CreditCard,
  QrCode,
  FileText,
  Download,
  Minus,
  Banknote,
  TrendingUp,
  Receipt,
  FileCheck,
  ClipboardCheck,
  FileSpreadsheet
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { showSuccess, showError } from '@/utils/toast';
import html2canvas from 'html2canvas';

interface CategoryItem {
  id: string;
  name: string;
  created_at?: string;
}

interface ContactSettings {
  whatsapp: string;
  email: string;
  hours: string;
}

interface SiteSettings {
  name: string;
  tagline: string;
}

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  weight?: string;
  in_stock?: boolean;
}

interface Order {
  id: string;
  customer_name: string;
  order_notes: string | null;
  total_price: number;
  items: OrderItem[];
  created_at: string;
}

interface Invoice {
  id: string;
  order_id?: string;
  customer_name: string;
  order_notes: string | null;
  total_price: number;
  items: OrderItem[];
  profit: number;
  created_at: string;
}

interface PurchaseOrder {
  id: string;
  supplier_id: string;
  supplier_name: string;
  items: {
    product_id: string;
    name: string;
    quantity: number;
    cost_price: number;
    weight?: string;
  }[];
  total_cost: number;
  invoice_ids: string[];
  created_at: string;
}

const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

const Admin: React.FC = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [invoicesLoading, setInvoicesLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isExcelDialogOpen, setIsExcelDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [uploadingImage, setUploadingImage] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    cost_price: '',
    image: '',
    description: '',
    in_stock: true,
    weight: '',
    supplier_id: 'none',
  });

  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [adminCategoryFilter, setAdminCategoryFilter] = useState('All');
  const [adminStatusFilter, setAdminStatusFilter] = useState('All');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [invoiceSearchQuery, setInvoiceSearchQuery] = useState('');

  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [categoryName, setCategoryName] = useState('');

  const [isSupplierDialogOpen, setIsSupplierDialogOpen] = useState(false);
  const [isQuickAddingSupplier, setIsQuickAddingSupplier] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [supplierFormData, setSupplierFormData] = useState({
    name: '',
    contact_person: '',
    phone: '',
    address: '',
  });

  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [contactSettings, setContactSettings] = useState<ContactSettings>({
    whatsapp: '+62 812-3456-7890',
    email: 'info@pepenio.com',
    hours: '08.00 - 20.00',
  });
  const [savingContact, setSavingContact] = useState(false);

  const [qrisUrl, setQrisUrl] = useState('');
  const [uploadingQris, setUploadingQris] = useState<File | null>(null);
  const [savingQris, setSavingQris] = useState(false);

  const [bankAccounts, setBankAccounts] = useState<Array<{
    bank_name: string;
    bank_holder: string;
    bank_number: string;
  }>>([]);
  const [savingBankAccounts, setSavingBankAccounts] = useState(false);

  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    name: 'Pepenio',
    tagline: 'Enak & Berkualitas',
  });
  const [savingSite, setSavingSite] = useState(false);

  const [waGreeting, setWaGreeting] = useState('Halo, saya mau pesan:');
  const [waClosing, setWaClosing] = useState('Apakah stok masih ada?');
  const [savingWaTemplate, setSavingWaTemplate] = useState(false);

  const [waFloatGreeting, setWaFloatGreeting] = useState('Halo, saya ingin bertanya tentang produk Anda.');
  const [savingWaFloatTemplate, setSavingWaFloatTemplate] = useState(false);

  const [featuredMode, setFeaturedMode] = useState<'selected' | 'random'>('selected');
  const [savingFeaturedMode, setSavingFeaturedMode] = useState(false);
  const [randomPool, setRandomPool] = useState<string[]>([]);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isOrderDetailOpen, setIsOrderDetailOpen] = useState(false);

  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isInvoiceDetailOpen, setIsInvoiceDetailOpen] = useState(false);

  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [invoiceItems, setInvoiceItems] = useState<OrderItem[]>([]);
  const [isGeneratingInvoice, setIsGeneratingInvoice] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  const [printingInvoice, setPrintingInvoice] = useState<Invoice | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const [printingPo, setPrintingPo] = useState<PurchaseOrder | null>(null);
  const printPoRef = useRef<HTMLDivElement>(null);

  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [poLoading, setPoLoading] = useState(false);
  const [isPoDialogOpen, setIsPoDialogOpen] = useState(false);
  const [selectedPoSupplier, setSelectedPoSupplier] = useState<Supplier | null>(null);
  const [poItems, setPoItems] = useState<{ product_id: string; name: string; quantity: number; cost_price: number; weight?: string; invoice_ids: string[] }[]>([]);
  const [isPoHistoryOpen, setIsPoHistoryOpen] = useState(false);

  useEffect(() => {
    const savedAuth = sessionStorage.getItem('adminAuth');
    if (savedAuth === 'true') {
      setIsAuthenticated(true);
    }
    fetchProducts();
    fetchCategories();
    fetchSuppliers();
    fetchContactSettings();
    fetchFeaturedMode();
    fetchRandomPool();
    fetchSiteSettings();
    fetchWaTemplate();
    fetchWaFloatTemplate();
    fetchOrders();
    fetchInvoices();
    fetchPurchaseOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching orders:', error);
        return;
      }

      setOrders(data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setOrdersLoading(false);
    }
  };

  const fetchInvoices = async () => {
    try {
      setInvoicesLoading(true);
      const { data, error } = await supabase
        .from('invoices')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching invoices:', error);
        return;
      }

      setInvoices(data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setInvoicesLoading(false);
    }
  };

  const fetchPurchaseOrders = async () => {
    try {
      setPoLoading(true);
      const { data, error } = await supabase
        .from('purchase_orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching purchase orders:', error);
        return;
      }

      setPurchaseOrders(data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setPoLoading(false);
    }
  };

  const getUnprocessedInvoices = (supplierId: string) => {
    return invoices.filter(inv => {
      const isProcessedForSupplier = purchaseOrders.some(po =>
        po.supplier_id === supplierId && po.invoice_ids.includes(inv.id)
      );
      return !isProcessedForSupplier;
    });
  };

  const openPoDialog = (supplier: Supplier) => {
    const unprocessedInvoices = getUnprocessedInvoices(supplier.id);
    
    // Collect all items from unprocessed invoices that belong to this supplier
    const itemMap = new Map<string, { product_id: string; name: string; quantity: number; cost_price: number; weight?: string; invoice_ids: string[] }>();
    
    unprocessedInvoices.forEach(invoice => {
      invoice.items.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (product && product.supplier_id === supplier.id && item.quantity > 0) {
          const existing = itemMap.get(item.id);
          if (existing) {
            existing.quantity += item.quantity;
            if (!existing.invoice_ids.includes(invoice.id)) {
              existing.invoice_ids.push(invoice.id);
            }
          } else {
            itemMap.set(item.id, {
              product_id: item.id,
              name: item.name,
              quantity: item.quantity,
              cost_price: product.cost_price || 0,
              weight: item.weight,
              invoice_ids: [invoice.id]
            });
          }
        }
      });
    });

    if (itemMap.size === 0) {
      showError(`Tidak ada item dari supplier "${supplier.name}" yang perlu di-PO.`);
      return;
    }

    setSelectedPoSupplier(supplier);
    setPoItems(Array.from(itemMap.values()));
    setIsPoDialogOpen(true);
  };

  const updatePoItemQuantity = (index: number, newQuantity: number) => {
    if (newQuantity < 0) return;
    const newItems = [...poItems];
    newItems[index] = { ...newItems[index], quantity: newQuantity };
    setPoItems(newItems);
  };

  const calculatePoTotal = () => {
    return poItems.reduce((sum, item) => sum + item.cost_price * item.quantity, 0);
  };

  const handleCreatePO = async () => {
    if (!selectedPoSupplier || poItems.length === 0) return;

    const activeItems = poItems.filter(item => item.quantity > 0);
    if (activeItems.length === 0) {
      showError('Tidak ada item dengan jumlah > 0');
      return;
    }

    try {
      const allInvoiceIds = [...new Set(activeItems.flatMap(item => item.invoice_ids))];
      const totalCost = activeItems.reduce((sum, item) => sum + item.cost_price * item.quantity, 0);

      const { error } = await supabase
        .from('purchase_orders')
        .insert({
          supplier_id: selectedPoSupplier.id,
          supplier_name: selectedPoSupplier.name,
          items: activeItems.map(item => ({
            product_id: item.product_id,
            name: item.name,
            quantity: item.quantity,
            cost_price: item.cost_price,
            weight: item.weight
          })),
          total_cost: totalCost,
          invoice_ids: allInvoiceIds
        });

      if (error) throw error;

      showSuccess(`PO untuk ${selectedPoSupplier.name} berhasil dibuat!`);
      setIsPoDialogOpen(false);
      fetchPurchaseOrders();
    } catch (error) {
      console.error('Error creating PO:', error);
      showError('Gagal membuat PO');
    }
  };

  const handleDeletePO = async (id: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus PO ini?')) {
      try {
        const { error } = await supabase
          .from('purchase_orders')
          .delete()
          .eq('id', id);

        if (error) throw error;

        showSuccess('PO berhasil dihapus!');
        fetchPurchaseOrders();
      } catch (error) {
        console.error('Error deleting PO:', error);
        showError('Gagal menghapus PO');
      }
    }
  };

  const handlePrintPO = async (po: PurchaseOrder) => {
    setPrintingPo(po);
    setTimeout(async () => {
      if (!printPoRef.current) return;
      try {
        const canvas = await html2canvas(printPoRef.current, {
          scale: 2,
          backgroundColor: '#ffffff',
          logging: false,
          useCORS: true,
        });

        canvas.toBlob((blob) => {
          if (!blob) {
            showError('Gagal membuat gambar PO');
            return;
          }

          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          
          const date = new Date(po.created_at);
          const dateStr = date.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
          const supplierName = po.supplier_name.replace(/\s+/g, '-').toLowerCase();
          
          link.download = `PO-${supplierName}-${dateStr}.png`;
          link.click();
          URL.revokeObjectURL(url);
          showSuccess('PO berhasil diunduh!');
          setPrintingPo(null);
        }, 'image/png');
      } catch (error) {
        console.error('Error printing PO:', error);
        showError('Gagal mencetak PO');
        setPrintingPo(null);
      }
    }, 100);
  };

  const fetchSuppliers = async () => {
    try {
      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        console.error('Error fetching suppliers:', error);
        return;
      }

      setSuppliers(data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleDeleteOrder = async (id: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus data pesanan ini?')) {
      try {
        // Periksa apakah ada invoice yang terkait dengan pesanan ini
        const { data: linkedInvoices } = await supabase
          .from('invoices')
          .select('id')
          .eq('order_id', id);

        if (linkedInvoices && linkedInvoices.length > 0) {
          showError('Pesanan ini memiliki invoice yang terkait. Hapus invoice terlebih dahulu di tab "Invoice & Keuntungan".');
          return;
        }

        const { data, error } = await supabase
          .from('orders')
          .delete()
          .eq('id', id)
          .select();

        if (error) {
          console.error('Error deleting order:', error);
          showError(`Gagal menghapus pesanan: ${error.message}`);
          return;
        }

        if (!data || data.length === 0) {
          showError('Gagal menghapus: Pesanan tidak ditemukan atau Anda tidak memiliki izin.');
          return;
        }

        showSuccess('Pesanan berhasil dihapus!');
        fetchOrders();
      } catch (error: any) {
        console.error('Error:', error);
        showError(error.message || 'Terjadi kesalahan saat menghapus pesanan');
      }
    }
  };

  const handleDeleteInvoice = async (id: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus data invoice ini?')) {
      try {
        const { data, error } = await supabase
          .from('invoices')
          .delete()
          .eq('id', id)
          .select();

        if (error) {
          console.error('Error deleting invoice:', error);
          showError(`Gagal menghapus invoice: ${error.message}`);
          return;
        }

        if (!data || data.length === 0) {
          showError('Gagal menghapus: Invoice tidak ditemukan atau Anda tidak memiliki izin.');
          return;
        }

        showSuccess('Invoice berhasil dihapus!');
        fetchInvoices();
      } catch (error: any) {
        console.error('Error:', error);
        showError(error.message || 'Terjadi kesalahan saat menghapus invoice');
      }
    }
  };

  const fetchWaFloatTemplate = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'wa_float_greeting')
        .single();

      if (!error && data) {
        setWaFloatGreeting(data.value);
      }
    } catch (error) {
      console.error('Error fetching WA float template:', error);
    }
  };

  const handleSaveWaFloatTemplate = async () => {
    if (!waFloatGreeting.trim()) {
      showError('Teks pesan harus diisi!');
      return;
    }

    try {
      setSavingWaFloatTemplate(true);

      const { error } = await supabase
        .from('settings')
        .upsert(
          { key: 'wa_float_greeting', value: waFloatGreeting.trim(), updated_at: new Date().toISOString() },
          { onConflict: 'key' }
        );

      if (error) {
        console.error('Error updating wa_float_greeting:', error);
        showError('Gagal menyimpan template pesan');
        return;
      }

      showSuccess('Template pesan tombol WhatsApp berhasil disimpan!');
    } catch (error) {
      console.error('Error:', error);
      showError('Terjadi kesalahan');
    } finally {
      setSavingWaFloatTemplate(false);
    }
  };

  const fetchWaTemplate = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .in('key', ['wa_greeting', 'wa_closing']);

      if (!error && data) {
        data.forEach(item => {
          if (item.key === 'wa_greeting') setWaGreeting(item.value);
          if (item.key === 'wa_closing') setWaClosing(item.value);
        });
      }
    } catch (error) {
      console.error('Error fetching WA template:', error);
    }
  };

  const handleSaveWaTemplate = async () => {
    if (!waGreeting.trim() || !waClosing.trim()) {
      showError('Semua field harus diisi!');
      return;
    }

    try {
      setSavingWaTemplate(true);

      const updates = [
        { key: 'wa_greeting', value: waGreeting.trim() },
        { key: 'wa_closing', value: waClosing.trim() },
      ];

      for (const update of updates) {
        const { error } = await supabase
          .from('settings')
          .upsert(
            { key: update.key, value: update.value, updated_at: new Date().toISOString() },
            { onConflict: 'key' }
          );

        if (error) {
          console.error(`Error updating ${update.key}:`, error);
          showError('Gagal menyimpan template pesan');
          return;
        }
      }

      showSuccess('Template pesan checkout berhasil disimpan!');
    } catch (error) {
      console.error('Error:', error);
      showError('Terjadi kesalahan');
    } finally {
      setSavingWaTemplate(false);
    }
  };

  const fetchSiteSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .in('key', ['site_name', 'site_tagline']);

      if (!error && data) {
        const settings = { ...siteSettings };
        data.forEach(item => {
          if (item.key === 'site_name') settings.name = item.value;
          if (item.key === 'site_tagline') settings.tagline = item.value;
        });
        setSiteSettings(settings);
      }
    } catch (error) {
      console.error('Error fetching site settings:', error);
    }
  };

  const handleSaveSiteSettings = async () => {
    if (!siteSettings.name.trim() || !siteSettings.tagline.trim()) {
      showError('Nama dan Tagline harus diisi!');
      return;
    }

    try {
      setSavingSite(true);

      const updates = [
        { key: 'site_name', value: siteSettings.name.trim() },
        { key: 'site_tagline', value: siteSettings.tagline.trim() },
      ];

      for (const update of updates) {
        const { error } = await supabase
          .from('settings')
          .upsert(
            { key: update.key, value: update.value, updated_at: new Date().toISOString() },
            { onConflict: 'key' }
          );

        if (error) {
          console.error(`Error updating ${update.key}:`, error);
          showError('Gagal menyimpan pengaturan situs');
          return;
        }
      }

      showSuccess('Pengaturan situs berhasil disimpan!');
    } catch (error) {
      console.error('Error:', error);
      showError('Terjadi kesalahan');
    } finally {
      setSavingSite(false);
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

  const saveRandomPool = async (pool: string[]) => {
    try {
      const { error } = await supabase
        .from('settings')
        .upsert(
          { key: 'random_pool', value: JSON.stringify(pool), updated_at: new Date().toISOString() },
          { onConflict: 'key' }
        );

      if (error) {
        console.error('Error saving random pool:', error);
        showError('Gagal menyimpan daftar produk acak');
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error:', error);
      showError('Terjadi kesalahan');
      return false;
    }
  };

  const toggleRandomPool = async (productId: string) => {
    const newPool = randomPool.includes(productId)
      ? randomPool.filter(id => id !== productId)
      : [...randomPool, productId];
    
    setRandomPool(newPool);
    await saveRandomPool(newPool);
    
    const product = products.find(p => p.id === productId);
    if (product) {
      showSuccess(
        randomPool.includes(productId)
          ? `${product.name} dihapus dari daftar acak`
          : `${product.name} ditambahkan ke daftar acak`
      );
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

  const handleSaveFeaturedMode = async (mode: 'selected' | 'random') => {
    try {
      setSavingFeaturedMode(true);
      setFeaturedMode(mode);

      const { error } = await supabase
        .from('settings')
        .upsert(
          { key: 'featured_mode', value: mode, updated_at: new Date().toISOString() },
          { onConflict: 'key' }
        );

      if (error) {
        console.error('Error saving featured mode:', error);
        showError('Gagal menyimpan pengaturan');
        return;
      }

      showSuccess(`Mode produk unggulan diubah ke "${mode === 'selected' ? 'Pilihan Manual' : 'Acak'}"!`);
    } catch (error) {
      console.error('Error:', error);
      showError('Terjadi kesalahan');
    } finally {
      setSavingFeaturedMode(false);
    }
  };

  const fetchContactSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .in('key', [
          'contact_whatsapp', 
          'contact_email', 
          'contact_hours',
          'payment_qris_url',
          'payment_bank_accounts'
        ]);

      if (error) {
        console.error('Error fetching contact settings:', error);
        return;
      }

      if (data && data.length > 0) {
        const contact: ContactSettings = {
          whatsapp: '+62 812-3456-7890',
          email: 'info@pepenio.com',
          hours: '08.00 - 20.00',
        };

        let fetchedQrisUrl = '';
        let fetchedBankAccounts: Array<{bank_name: string, bank_holder: string, bank_number: string}> = [];

        data.forEach((item) => {
          if (item.key === 'contact_whatsapp') contact.whatsapp = item.value;
          if (item.key === 'contact_email') contact.email = item.value;
          if (item.key === 'contact_hours') contact.hours = item.value;
          
          if (item.key === 'payment_qris_url') fetchedQrisUrl = item.value;
          if (item.key === 'payment_bank_accounts') {
            try {
              fetchedBankAccounts = JSON.parse(item.value);
            } catch (e) {
              console.error('Failed to parse bank accounts', e);
            }
          }
        });

        setContactSettings(contact);
        setQrisUrl(fetchedQrisUrl);
        setBankAccounts(fetchedBankAccounts);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleSaveContact = async () => {
    if (!contactSettings.whatsapp.trim() || !contactSettings.email.trim() || !contactSettings.hours.trim()) {
      showError('Semua field kontak harus diisi!');
      return;
    }

    try {
      setSavingContact(true);

      const updates = [
        { key: 'contact_whatsapp', value: contactSettings.whatsapp.trim() },
        { key: 'contact_email', value: contactSettings.email.trim() },
        { key: 'contact_hours', value: contactSettings.hours.trim() },
      ];

      for (const update of updates) {
        const { error } = await supabase
          .from('settings')
          .upsert(
            { key: update.key, value: update.value, updated_at: new Date().toISOString() },
            { onConflict: 'key' }
          );

        if (error) {
          console.error(`Error updating ${update.key}:`, error);
          showError('Gagal menyimpan template pesan');
          return;
        }
      }

      showSuccess('Pengaturan kontak berhasil disimpan!');
    } catch (error) {
      console.error('Error:', error);
      showError('Terjadi kesalahan');
    } finally {
      setSavingContact(false);
    }
  };

  const handleSaveQris = async () => {
    try {
      setSavingQris(true);
      let finalUrl = qrisUrl;

      if (uploadingQris) {
        const fileExt = uploadingQris.name.split('.').pop() || 'jpg';
        const fileName = `qris-${Date.now()}.${fileExt}`;
        const filePath = `payments/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, uploadingQris, {
            contentType: uploadingQris.type,
            upsert: true,
          });

        if (uploadError) {
          console.error('[Admin] Upload error:', uploadError);
          throw uploadError;
        }

        const { data } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);

        finalUrl = data.publicUrl;
      }

      const { error } = await supabase
        .from('settings')
        .upsert(
          { key: 'payment_qris_url', value: finalUrl, updated_at: new Date().toISOString() },
          { onConflict: 'key' }
        );

      if (error) throw error;

      showSuccess('QRIS berhasil disimpan!');
      setUploadingQris(null);
      fetchContactSettings();
    } catch (error: any) {
      console.error('[Admin] Error saving QRIS:', error);
      
      if (error.message?.includes('bucket') || error.message?.includes('not found')) {
        showError('Bucket "product-images" belum dibuat. Silakan jalankan SQL setup di Supabase Dashboard.');
      } else {
        const message = error?.message || 'Gagal menyimpan QRIS.';
        showError(message);
      }
    } finally {
      setSavingQris(false);
    }
  };

  const handleSaveBankAccounts = async () => {
    try {
      setSavingBankAccounts(true);
      const { error } = await supabase
        .from('settings')
        .upsert(
          { key: 'payment_bank_accounts', value: JSON.stringify(bankAccounts), updated_at: new Date().toISOString() },
          { onConflict: 'key' }
        );

      if (error) throw error;

      showSuccess('Rekening bank berhasil disimpan!');
    } catch (error) {
      console.error('Error saving bank accounts:', error);
      showError('Gagal menyimpan rekening bank');
    } finally {
      setSavingBankAccounts(false);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching products:', error);
        showError('Gagal memuat produk');
        return;
      }

      setProducts(data || []);
    } catch (error) {
      console.error('Error:', error);
      showError('Terjadi kesalahan');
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

      setCategories(data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const getAdminPassword = async (): Promise<string> => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'admin_password')
        .single();

      if (error || !data) {
        console.error('Error fetching password:', error);
        return 'admin123';
      }

      return data.value;
    } catch (error) {
      console.error('Error:', error);
      return 'admin123';
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const storedPassword = await getAdminPassword();
    
    if (password === storedPassword) {
      setIsAuthenticated(true);
      sessionStorage.setItem('adminAuth', 'true');
      showSuccess('Login berhasil!');
    } else {
      showError('Password salah!');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('adminAuth');
    navigate('/');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    const storedPassword = await getAdminPassword();
    if (passwordForm.currentPassword !== storedPassword) {
      showError('Password saat ini salah!');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      showError('Password baru minimal 6 karakter!');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showError('Konfirmasi password tidak cocok!');
      return;
    }

    try {
      const { error } = await supabase
        .from('settings')
        .update({ 
          value: passwordForm.newPassword,
          updated_at: new Date().toISOString()
        })
        .eq('key', 'admin_password');

      if (error) {
        console.error('Error updating password:', error);
        showError('Gagal mengubah password');
        return;
      }

      showSuccess('Password berhasil diubah!');
      setIsPasswordDialogOpen(false);
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      console.error('Error:', error);
      showError('Terjadi kesalahan');
    }
  };

  const uploadImageToStorage = async (file: File): Promise<string> => {
    const fileExt = 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `products/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, file, {
        contentType: 'image/jpeg',
        upsert: false,
      });

    if (uploadError) {
      console.error('Error uploading image:', uploadError);
      throw new Error('Gagal mengupload gambar');
    }

    const { data } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const deleteImageFromStorage = async (imageUrl: string) => {
    try {
      const urlParts = imageUrl.split('/product-images/');
      if (urlParts.length < 2) return;
      
      const filePath = urlParts[1];
      await supabase.storage
        .from('product-images')
        .remove([filePath]);
    } catch (error) {
      console.error('Error deleting old image:', error);
    }
  };

  const openAddCategoryDialog = () => {
    setEditingCategory(null);
    setCategoryName('');
    setIsCategoryDialogOpen(true);
  };

  const openEditCategoryDialog = (category: CategoryItem) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setIsCategoryDialogOpen(true);
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!categoryName.trim()) {
      showError('Nama kategori harus diisi!');
      return;
    }

    try {
      if (editingCategory) {
        const { error } = await supabase
          .from('categories')
          .update({ name: categoryName.trim() })
          .eq('id', editingCategory.id);

        if (error) {
          console.error('Error updating category:', error);
          showError('Gagal mengupdate kategori');
          return;
        }

        await supabase
          .from('products')
          .update({ category: categoryName.trim() })
          .eq('category', editingCategory.name);

        showSuccess('Kategori berhasil diupdate!');
      } else {
        const { error } = await supabase
          .from('categories')
          .insert([{ name: categoryName.trim() }]);

        if (error) {
          console.error('Error adding category:', error);
          showError('Gagal menambahkan kategori');
          return;
        }
        showSuccess('Kategori berhasil ditambahkan!');
      }

      fetchCategories();
      fetchProducts();
      setIsCategoryDialogOpen(false);
      setCategoryName('');
    } catch (error) {
      console.error('Error:', error);
      showError('Terjadi kesalahan');
    }
  };

  const handleDeleteCategory = async (category: CategoryItem) => {
    const productsUsingCategory = products.filter(p => p.category === category.name);
    
    if (productsUsingCategory.length > 0) {
      showError(`Kategori "${category.name}" masih digunakan oleh ${productsUsingCategory.length} produk. Hapus atau ubah kategori produk terlebih dahulu.`);
      return;
    }

    if (window.confirm(`Apakah Anda yakin ingin menghapus kategori "${category.name}"?`)) {
      try {
        const { error } = await supabase
          .from('categories')
          .delete()
          .eq('id', category.id);

        if (error) {
          console.error('Error deleting category:', error);
          showError('Gagal menghapus kategori');
          return;
        }

        showSuccess('Kategori berhasil dihapus!');
        fetchCategories();
      } catch (error) {
        console.error('Error:', error);
        showError('Terjadi kesalahan');
      }
    }
  };

  const openAddSupplierDialog = (isQuickAdd = false) => {
    setEditingSupplier(null);
    setIsQuickAddingSupplier(isQuickAdd);
    setSupplierFormData({
      name: '',
      contact_person: '',
      phone: '',
      address: '',
    });
    setIsSupplierDialogOpen(true);
  };

  const openEditSupplierDialog = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setIsQuickAddingSupplier(false);
    setSupplierFormData({
      name: supplier.name,
      contact_person: supplier.contact_person || '',
      phone: supplier.phone || '',
      address: supplier.address || '',
    });
    setIsSupplierDialogOpen(true);
  };

  const handleSupplierSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!supplierFormData.name.trim()) {
      showError('Nama supplier harus diisi!');
      return;
    }

    try {
      if (editingSupplier) {
        const { error } = await supabase
          .from('suppliers')
          .update(supplierFormData)
          .eq('id', editingSupplier.id);

        if (error) throw error;
        showSuccess('Supplier berhasil diupdate!');
      } else {
        const { data, error } = await supabase
          .from('suppliers')
          .insert([supplierFormData])
          .select();

        if (error) throw error;
        showSuccess('Supplier berhasil ditambahkan!');

        // Jika tambah cepat dari form produk, otomatis pilih supplier baru tersebut
        if (isQuickAddingSupplier && data && data[0]) {
          setFormData(prev => ({ ...prev, supplier_id: data[0].id }));
        }
      }

      fetchSuppliers();
      setIsSupplierDialogOpen(false);
      setIsQuickAddingSupplier(false);
    } catch (error) {
      console.error('Error:', error);
      showError('Gagal menyimpan supplier');
    }
  };

  const handleDeleteSupplier = async (supplier: Supplier) => {
    // 1. Periksa apakah supplier masih digunakan oleh produk
    const productsUsingSupplier = products.filter(p => p.supplier_id === supplier.id);
    if (productsUsingSupplier.length > 0) {
      showError(`Supplier "${supplier.name}" masih digunakan oleh ${productsUsingSupplier.length} produk. Hapus atau ubah supplier produk terlebih dahulu.`);
      return;
    }

    // 2. Periksa apakah supplier memiliki riwayat Purchase Order
    const poUsingSupplier = purchaseOrders.filter(po => po.supplier_id === supplier.id);
    if (poUsingSupplier.length > 0) {
      showError(`Supplier "${supplier.name}" memiliki ${poUsingSupplier.length} riwayat Purchase Order. Hapus riwayat PO terlebih dahulu.`);
      return;
    }

    if (window.confirm(`Apakah Anda yakin ingin menghapus supplier "${supplier.name}"?`)) {
      try {
        const { data, error } = await supabase
          .from('suppliers')
          .delete()
          .eq('id', supplier.id)
          .select();

        if (error) {
          console.error('Error deleting supplier:', error);
          showError(`Gagal menghapus supplier: ${error.message}`);
          return;
        }

        if (!data || data.length === 0) {
          showError('Gagal menghapus: Supplier tidak ditemukan atau Anda tidak memiliki izin.');
          return;
        }

        showSuccess('Supplier berhasil dihapus!');
        fetchSuppliers();
      } catch (error: any) {
        console.error('Error:', error);
        showError(error.message || 'Terjadi kesalahan saat menghapus supplier');
      }
    }
  };

  const openAddDialog = () => {
    setEditingProduct(null);
    setUploadingImage(null);
    setFormData({
      name: '',
      category: '',
      price: '',
      cost_price: '',
      image: '',
      description: '',
      in_stock: true,
      weight: '',
      supplier_id: 'none',
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (product: Product) => {
    setEditingProduct(product);
    setUploadingImage(null);
    setFormData({
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      cost_price: product.cost_price ? product.cost_price.toString() : '',
      image: product.image,
      description: product.description,
      in_stock: product.in_stock,
      weight: product.weight || '',
      supplier_id: product.supplier_id || 'none',
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.category || !formData.price || !formData.description) {
      showError('Semua field harus diisi!');
      return;
    }

    if (!editingProduct && !uploadingImage && !formData.image) {
      showError('Gambar produk harus diupload!');
      return;
    }

    try {
      let imageUrl = formData.image;

      if (uploadingImage) {
        imageUrl = await uploadImageToStorage(uploadingImage);
        
        if (editingProduct && editingProduct.image) {
          await deleteImageFromStorage(editingProduct.image);
        }
      }

      const productData = {
        name: formData.name,
        category: formData.category,
        price: parseInt(formData.price),
        cost_price: formData.cost_price ? parseInt(formData.cost_price) : null,
        image: imageUrl,
        description: formData.description,
        in_stock: formData.in_stock,
        weight: formData.weight || null,
        supplier_id: formData.supplier_id === 'none' ? null : formData.supplier_id,
      };

      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);

        if (error) {
          console.error('Error updating product:', error);
          showError('Gagal mengupdate produk');
          return;
        }
        showSuccess('Produk berhasil diupdate!');
      } else {
        const { error } = await supabase
          .from('products')
          .insert([productData]);

        if (error) {
          console.error('Error adding product:', error);
          showError('Gagal menambahkan produk');
          return;
        }
        showSuccess('Produk berhasil ditambahkan!');
      }

      fetchProducts();
      setIsDialogOpen(false);
      setUploadingImage(null);
    } catch (error) {
      console.error('Error:', error);
      showError('Terjadi kesalahan');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
      try {
        const product = products.find(p => p.id === id);
        
        const { error } = await supabase
          .from('products')
          .delete()
          .eq('id', id);

        if (error) {
          console.error('Error deleting product:', error);
          showError('Gagal menghapus produk');
          return;
        }

        if (product?.image) {
          await deleteImageFromStorage(product.image);
        }

        showSuccess('Produk berhasil dihapus!');
        fetchProducts();
      } catch (error) {
        console.error('Error:', error);
        showError('Terjadi kesalahan');
      }
    }
  };

  const handleShareToWhatsApp = (product: Product) => {
    const productUrl = `${window.location.origin}/?product=${product.id}`;
    const message = encodeURIComponent(
      `Cek produk lezat ini di ${siteSettings.name}: *${product.name}* (${product.weight || 'N/A'})\nHanya ${formatPrice(product.price)}!\n\nLihat di sini: ${productUrl}`
    );
    window.open(`https://wa.me/${contactSettings.whatsapp}?text=${message}`, '_blank');
  };

  const toggleStock = async (product: Product) => {
    try {
      const newInStock = !product.in_stock;
      const updateData: any = { in_stock: newInStock };
      
      if (!newInStock && product.featured) {
        updateData.featured = false;
      }

      const { error } = await supabase
        .from('products')
        .update(updateData)
        .eq('id', product.id);

      if (error) {
        console.error('Error updating stock:', error);
        showError('Gagal mengupdate status stok');
        return;
      }

      if (!newInStock && product.featured) {
        showSuccess(`Status stok ${product.name} diperbarui dan dihapus dari produk unggulan!`);
      } else {
        showSuccess(`Status stok ${product.name} diperbarui!`);
      }
      
      fetchProducts();
    } catch (error) {
      console.error('Error:', error);
      showError('Terjadi kesalahan');
    }
  };

  const toggleFeatured = async (product: Product) => {
    try {
      const newFeatured = !product.featured;
      
      if (newFeatured) {
        if (!product.in_stock) {
          showError('Produk yang habis tidak bisa dijadikan produk unggulan!');
          return;
        }
        
        if (featuredProducts.length >= 4) {
          showError('Maksimal 4 produk unggulan! Nonaktifkan salah satu terlebih dahulu.');
          return;
        }
      }

      const { error } = await supabase
        .from('products')
        .update({ featured: newFeatured })
        .eq('id', product.id);

      if (error) {
        console.error('Error updating featured:', error);
        showError('Gagal mengupdate status unggulan');
        return;
      }

      showSuccess(`${product.name} ${newFeatured ? 'ditambahkan ke' : 'dihapus dari'} produk unggulan!`);
      fetchProducts();
    } catch (error) {
      console.error('Error:', error);
      showError('Terjadi kesalahan');
    }
  };

  const featuredProducts = products.filter(p => p.featured);

  const filteredAdminProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesName = product.name.toLowerCase().includes(adminSearchQuery.toLowerCase());
      const matchesCategory = adminCategoryFilter === 'All' || product.category === adminCategoryFilter;
      const matchesStatus = adminStatusFilter === 'All' || 
        (adminStatusFilter === 'In Stock' ? product.in_stock : !product.in_stock);
      return matchesName && matchesCategory && matchesStatus;
    });
  }, [products, adminSearchQuery, adminCategoryFilter, adminStatusFilter]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => 
      order.customer_name.toLowerCase().includes(orderSearchQuery.toLowerCase())
    );
  }, [orders, orderSearchQuery]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => 
      invoice.customer_name.toLowerCase().includes(invoiceSearchQuery.toLowerCase())
    );
  }, [invoices, invoiceSearchQuery]);

  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.total_price, 0);
  const totalProfit = invoices.reduce((sum, inv) => sum + inv.profit, 0);

  const resetFilters = () => {
    setAdminSearchQuery('');
    setAdminCategoryFilter('All');
    setAdminStatusFilter('All');
  };

  const openInvoiceDialog = (order: Order) => {
    const existingInvoice = invoices.find(inv => inv.order_id === order.id);
    if (existingInvoice) {
      showError('Invoice untuk pesanan ini sudah dibuat. Silakan cek di tab Invoice & Keuntungan.');
      return;
    }

    setInvoiceOrder(order);
    const itemsWithStock = order.items.map(item => {
      const product = products.find(p => p.id === item.id);
      return { ...item, in_stock: product?.in_stock ?? true };
    });
    setInvoiceItems(itemsWithStock);
    setIsInvoiceOpen(true);
  };

  const updateInvoiceItemQuantity = (index: number, newQuantity: number) => {
    if (newQuantity < 0) return;
    const newItems = [...invoiceItems];
    newItems[index] = { ...newItems[index], quantity: newQuantity };
    setInvoiceItems(newItems);
  };

  const calculateInvoiceTotal = () => {
    return invoiceItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const generateInvoiceImage = async () => {
    if (!invoiceRef.current || !invoiceOrder) return;

    try {
      setIsGeneratingInvoice(true);
      
      let totalProfit = 0;
      invoiceItems.forEach(item => {
        const product = products.find(p => p.id === item.id);
        const costPrice = product?.cost_price || 0;
        totalProfit += (item.price - costPrice) * item.quantity;
      });

      const { error: dbError } = await supabase
        .from('invoices')
        .insert({
          order_id: invoiceOrder.id,
          customer_name: invoiceOrder.customer_name,
          order_notes: invoiceOrder.order_notes,
          total_price: calculateInvoiceTotal(),
          items: invoiceItems,
          profit: totalProfit,
          created_at: invoiceOrder.created_at
        });

      if (dbError) {
        console.error('Error saving invoice:', dbError);
        showError('Gagal menyimpan data invoice');
        return;
      }

      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true,
      });

      canvas.toBlob((blob) => {
        if (!blob) {
          showError('Gagal membuat gambar invoice');
          return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        
        const date = new Date(invoiceOrder.created_at);
        const dateStr = date.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
        const timeStr = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/:/g, '-');
        const customerName = invoiceOrder.customer_name.replace(/\s+/g, '-').toLowerCase();
        
        link.download = `invoice-${customerName}-${dateStr}-${timeStr}.png`;
        link.click();
        URL.revokeObjectURL(url);
        showSuccess('Invoice berhasil disimpan dan diunduh!');
        fetchInvoices();
      }, 'image/png');
    } catch (error) {
      console.error('Error generating invoice:', error);
      showError('Gagal membuat invoice');
    } finally {
      setIsGeneratingInvoice(false);
    }
  };

  const handlePrintSavedInvoice = async (invoice: Invoice) => {
    setPrintingInvoice(invoice);
    setTimeout(async () => {
      if (!printRef.current) return;
      try {
        const canvas = await html2canvas(printRef.current, {
          scale: 2,
          backgroundColor: '#ffffff',
          logging: false,
          useCORS: true,
        });

        canvas.toBlob((blob) => {
          if (!blob) {
            showError('Gagal membuat gambar invoice');
            return;
          }

          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          
          const date = new Date(invoice.created_at);
          const dateStr = date.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
          const timeStr = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/:/g, '-');
          const customerName = invoice.customer_name.replace(/\s+/g, '-').toLowerCase();
          
          link.download = `invoice-${customerName}-${dateStr}-${timeStr}.png`;
          link.click();
          URL.revokeObjectURL(url);
          showSuccess('Invoice berhasil diunduh!');
          setPrintingInvoice(null);
        }, 'image/png');
      } catch (error) {
        console.error('Error printing invoice:', error);
        showError('Gagal mencetak invoice');
        setPrintingInvoice(null);
      }
    }, 100);
  };

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.12),transparent_28%),linear-gradient(180deg,#f4f7fb,#eaf0f8)] p-4">
        <Card className="w-full max-w-md border border-white/80 shadow-[0_24px_70px_rgba(15,23,42,0.12)]">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-900 text-white">
              <Lock size={32} />
            </div>
            <CardTitle className="text-2xl font-bold text-slate-900">
              Admin Login
            </CardTitle>
            <p className="text-sm text-slate-500">
              Masukkan password untuk mengakses dashboard admin
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showCurrentPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="py-6 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showCurrentPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full bg-slate-900 py-6 text-white hover:bg-slate-800">
                Login
              </Button>
              <Button type="button" variant="ghost" onClick={() => navigate('/')} className="w-full">
                <ArrowLeft className="mr-2" size={16} />
                Kembali ke Beranda
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#eef3f9,#f8fafc)]">
      <header className="sticky top-0 z-50 border-b border-slate-800/20 bg-[linear-gradient(135deg,#0f172a,#1e3a5f)] text-white shadow-[0_18px_40px_rgba(15,23,42,0.22)]">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => navigate('/')} className="text-white hover:bg-white/10">
                <ArrowLeft size={20} />
              </Button>
              <div>
                <h1 className="text-xl font-bold">Admin Dashboard</h1>
                <p className="text-sm text-slate-300">Workspace internal untuk mengelola {siteSettings.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={handleLogout} className="bg-white/10 font-medium text-white hover:bg-white/20">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        <Tabs defaultValue="products" className="space-y-6">
          <TabsList className="h-auto flex-wrap gap-1 border border-slate-200 bg-white/90 p-1 shadow-sm">
            <TabsTrigger value="products" className="data-[state=active]:bg-slate-900 data-[state=active]:text-white">
              <Settings size={16} className="mr-2" />
              Kelola Produk
            </TabsTrigger>
            <TabsTrigger value="orders" className="data-[state=active]:bg-slate-900 data-[state=active]:text-white">
              <ClipboardList size={16} className="mr-2" />
              Daftar Pesanan
            </TabsTrigger>
            <TabsTrigger value="invoices" className="data-[state=active]:bg-slate-900 data-[state=active]:text-white">
              <Receipt size={16} className="mr-2" />
              Invoice & Keuntungan
            </TabsTrigger>
            <TabsTrigger value="suppliers" className="data-[state=active]:bg-slate-900 data-[state=active]:text-white">
              <Truck size={16} className="mr-2" />
              Kelola Supplier
            </TabsTrigger>
            <TabsTrigger value="featured" className="data-[state=active]:bg-slate-900 data-[state=active]:text-white">
              <Sparkles size={16} className="mr-2" />
              Produk Unggulan
            </TabsTrigger>
            <TabsTrigger value="categories" className="data-[state=active]:bg-slate-900 data-[state=active]:text-white">
              <Tag size={16} className="mr-2" />
              Kelola Kategori
            </TabsTrigger>
            <TabsTrigger value="contact" className="data-[state=active]:bg-slate-900 data-[state=active]:text-white">
              <Phone size={16} className="mr-2" />
              Kontak & Rekening
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-slate-900 data-[state=active]:text-white">
              <Layout size={16} className="mr-2" />
              Pengaturan Situs
            </TabsTrigger>
            <TabsTrigger value="tutorial" className="data-[state=active]:bg-slate-900 data-[state=active]:text-white">
              <BookOpen size={16} className="mr-2" />
              Tutorial Admin
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tutorial" className="space-y-6">
            <AdminTutorial />
          </TabsContent>

          <TabsContent value="invoices" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Invoice & Keuntungan</h2>
                <p className="text-gray-500">Laporan keuangan dan riwayat invoice</p>
              </div>
              <Button onClick={fetchInvoices} variant="outline" disabled={invoicesLoading}>
                {invoicesLoading ? <Loader2 className="animate-spin mr-2" size={16} /> : <Shuffle className="mr-2" size={16} />}
                Refresh Data
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-white">
                    <Receipt size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-blue-700 font-medium">Total Invoice</p>
                    <p className="text-2xl font-bold text-blue-900">{invoices.length}</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center text-white">
                    <Banknote size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-emerald-700 font-medium">Total Transaksi</p>
                    <p className="text-2xl font-bold text-emerald-900">{formatPrice(totalRevenue)}</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center text-white">
                    <TrendingUp size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-amber-700 font-medium">Total Keuntungan</p>
                    <p className="text-2xl font-bold text-amber-900">{formatPrice(totalProfit)}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="border-none shadow-sm">
              <CardContent className="p-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <Input
                    value={invoiceSearchQuery}
                    onChange={(e) => setInvoiceSearchQuery(e.target.value)}
                    placeholder="Cari nama pelanggan..."
                    className="pl-10 py-6"
                  />
                </div>
              </CardContent>
            </Card>

            {invoicesLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <span className="ml-2 text-gray-600">Memuat invoice...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredInvoices.length > 0 ? (
                  filteredInvoices.map((invoice) => (
                    <Card key={invoice.id} className="overflow-hidden hover:shadow-md transition-shadow">
                      <CardContent className="p-4 sm:p-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                                <User size={20} />
                              </div>
                              <div>
                                <h3 className="font-bold text-gray-800">{invoice.customer_name}</h3>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                  <Calendar size={12} />
                                  {new Date(invoice.created_at).toLocaleString('id-ID', { 
                                    dateStyle: 'medium', 
                                    timeStyle: 'short' 
                                  })}
                                </div>
                              </div>
                            </div>
                            {invoice.order_notes && (
                              <div className="bg-gray-50 p-2 rounded-lg border border-gray-100">
                                <p className="text-xs text-gray-500 font-semibold uppercase">Catatan:</p>
                                <p className="text-sm text-gray-600">{invoice.order_notes}</p>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <div className="text-right">
                              <p className="text-xs text-gray-500">Pendapatan</p>
                              <p className="text-lg font-black text-blue-600">{formatPrice(invoice.total_price)}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-gray-500">Keuntungan</p>
                              <p className="text-lg font-black text-emerald-600">{formatPrice(invoice.profit)}</p>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => handlePrintSavedInvoice(invoice)}
                              >
                                <Download size={14} className="mr-1" /> Cetak
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => {
                                  setSelectedInvoice(invoice);
                                  setIsInvoiceDetailOpen(true);
                                }}
                              >
                                <Eye size={14} className="mr-1" /> Detail
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => handleDeleteInvoice(invoice.id)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 size={14} className="mr-1" /> Hapus
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <div className="text-center py-20 bg-white rounded-2xl border border-dashed">
                    <Receipt className="mx-auto text-gray-300 mb-4" size={64} />
                    <h3 className="text-lg font-semibold text-gray-600">Belum ada invoice</h3>
                    <p className="text-gray-400">Invoice yang dibuat akan muncul di sini</p>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="orders" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Daftar Pesanan</h2>
                <p className="text-gray-500">Total: {orders.length} pesanan masuk</p>
              </div>
              <Button onClick={fetchOrders} variant="outline" disabled={ordersLoading}>
                {ordersLoading ? <Loader2 className="animate-spin mr-2" size={16} /> : <Shuffle className="mr-2" size={16} />}
                Refresh Data
              </Button>
            </div>

            <Card className="border-none shadow-sm">
              <CardContent className="p-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <Input
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    placeholder="Cari nama pemesan..."
                    className="pl-10 py-6"
                  />
                </div>
              </CardContent>
            </Card>

            {ordersLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <span className="ml-2 text-gray-600">Memuat pesanan...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => {
                    const hasInvoice = invoices.some(inv => inv.order_id === order.id);
                    return (
                      <Card key={order.id} className="overflow-hidden hover:shadow-md transition-shadow">
                        <CardContent className="p-4 sm:p-6">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                                  <User size={20} />
                                </div>
                                <div>
                                  <h3 className="font-bold text-gray-800">{order.customer_name}</h3>
                                  <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <Calendar size={12} />
                                    {new Date(order.created_at).toLocaleString('id-ID', { 
                                      dateStyle: 'medium', 
                                      timeStyle: 'short' 
                                    })}
                                  </div>
                                </div>
                              </div>
                              {order.order_notes && (
                                <div className="bg-gray-50 p-2 rounded-lg border border-gray-100">
                                  <p className="text-xs text-gray-500 font-semibold uppercase">Catatan:</p>
                                  <p className="text-sm text-gray-600">{order.order_notes}</p>
                                </div>
                              )}
                            </div>

                            <div className="flex flex-col items-end gap-2">
                              <p className="text-lg font-black text-blue-600">{formatPrice(order.total_price)}</p>
                              <div className="flex gap-2">
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => {
                                    setSelectedOrder(order);
                                    setIsOrderDetailOpen(true);
                                  }}
                                >
                                  <Eye size={14} className="mr-1" /> Detail
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => openInvoiceDialog(order)}
                                  disabled={hasInvoice}
                                  className={hasInvoice ? "opacity-50 cursor-not-allowed" : "text-blue-600 hover:text-blue-700 hover:bg-blue-50"}
                                >
                                  <FileText size={14} className="mr-1" /> 
                                  {hasInvoice ? "Sudah Diinvoice" : "Invoice"}
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => handleDeleteOrder(order.id)}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 size={14} className="mr-1" /> Hapus
                                </Button>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                ) : (
                  <div className="text-center py-20 bg-white rounded-2xl border border-dashed">
                    <ClipboardList className="mx-auto text-gray-300 mb-4" size={64} />
                    <h3 className="text-lg font-semibold text-gray-600">Belum ada pesanan</h3>
                    <p className="text-gray-400">Pesanan yang masuk akan muncul di sini</p>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="products" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Daftar Produk</h2>
                <p className="text-gray-500">Total: {products.length} produk</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setIsExcelDialogOpen(true)} className="border-green-600 text-green-600 hover:bg-green-50">
                  <FileSpreadsheet className="mr-2" size={20} />
                  Impor Excel
                </Button>
                <Button onClick={openAddDialog} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="mr-2" size={20} />
                  Tambah Produk
                </Button>
              </div>
            </div>

            <Card className="border-none shadow-sm">
              <CardContent className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                  <div className="space-y-2">
                    <Label htmlFor="adminSearch" className="flex items-center gap-2 text-gray-600">
                      <Search size={14} />
                      Cari Nama
                    </Label>
                    <div className="relative">
                      <Input
                        id="adminSearch"
                        value={adminSearchQuery}
                        onChange={(e) => setAdminSearchQuery(e.target.value)}
                        placeholder="Ketik nama produk..."
                        className="pr-8"
                      />
                      {adminSearchQuery && (
                        <button
                          onClick={() => setAdminSearchQuery('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="adminCategory" className="flex items-center gap-2 text-gray-600">
                      <Filter size={14} />
                      Kategori
                    </Label>
                    <Select value={adminCategoryFilter} onValueChange={setAdminCategoryFilter}>
                      <SelectTrigger id="adminCategory">
                        <SelectValue placeholder="Semua Kategori" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">Semua Kategori</SelectItem>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="adminStatus" className="flex items-center gap-2 text-gray-600">
                      <Filter size={14} />
                      Status Stok
                    </Label>
                    <Select value={adminStatusFilter} onValueChange={setAdminStatusFilter}>
                      <SelectTrigger id="adminStatus">
                        <SelectValue placeholder="Semua Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">Semua Status</SelectItem>
                        <SelectItem value="In Stock">Tersedia</SelectItem>
                        <SelectItem value="Out of Stock">Habis</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button 
                    variant="outline" 
                    onClick={resetFilters}
                    className="w-full sm:w-auto"
                  >
                    Reset Filter
                  </Button>
                </div>
              </CardContent>
            </Card>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <span className="ml-2 text-gray-600">Memuat produk...</span>
              </div>
            ) : (
              <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead className="w-[100px]">Gambar</TableHead>
                        <TableHead>Nama Produk</TableHead>
                        <TableHead>Kategori</TableHead>
                        <TableHead>Supplier</TableHead>
                        <TableHead>Harga Beli</TableHead>
                        <TableHead>Harga Jual</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAdminProducts.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell>
                            <img src={product.image} alt={product.name} className="w-16 h-16 rounded-lg object-cover" />
                          </TableCell>
                          <TableCell className="font-medium">{product.name}</TableCell>
                          <TableCell>{product.category}</TableCell>
                          <TableCell>
                            {suppliers.find(s => s.id === product.supplier_id)?.name || '-'}
                          </TableCell>
                          <TableCell>{product.cost_price ? formatPrice(product.cost_price) : '-'}</TableCell>
                          <TableCell>{formatPrice(product.price)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Switch checked={product.in_stock} onCheckedChange={() => toggleStock(product)} />
                              {product.in_stock ? <Badge className="bg-green-100 text-green-700">Tersedia</Badge> : <Badge className="bg-red-100 text-red-700">Habis</Badge>}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="outline" size="icon" onClick={() => handleShareToWhatsApp(product)} className="text-green-600 hover:text-green-700 hover:bg-green-50">
                                <Share2 size={16} />
                              </Button>
                              <Button variant="outline" size="icon" onClick={() => openEditDialog(product)}><Pencil size={16} /></Button>
                              <Button variant="outline" size="icon" onClick={() => handleDelete(product.id)} className="text-red-600"><Trash2 size={16} /></Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="suppliers" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800">Kelola Supplier</h2>
              <div className="flex gap-2">
                <Button onClick={() => setIsPoHistoryOpen(true)} variant="outline">
                  <ClipboardCheck className="mr-2" size={16} /> Riwayat PO
                </Button>
                <Button onClick={() => openAddSupplierDialog(false)}><Plus className="mr-2" size={16} /> Tambah Supplier</Button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {suppliers.map((supplier) => {
                const unprocessedInvoices = getUnprocessedInvoices(supplier.id);
                let pendingItemCount = 0;
                unprocessedInvoices.forEach(invoice => {
                  invoice.items.forEach(item => {
                    const product = products.find(p => p.id === item.id);
                    if (product && product.supplier_id === supplier.id && item.quantity > 0) {
                      pendingItemCount += item.quantity;
                    }
                  });
                });

                return (
                  <Card key={supplier.id} className="overflow-hidden hover:shadow-md transition-shadow">
                    <CardContent className="p-5 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                            <Truck className="text-blue-600" size={24} />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-800 text-lg">{supplier.name}</h3>
                            <p className="text-gray-500 text-sm">{supplier.contact_person || 'No Contact Person'}</p>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2 text-sm text-gray-600">
                        {supplier.phone && (
                          <div className="flex items-center gap-2">
                            <Phone size={14} className="text-gray-400" />
                            <span>{supplier.phone}</span>
                          </div>
                        )}
                        {supplier.address && (
                          <div className="flex items-center gap-2">
                            <MapPin size={14} className="text-gray-400" />
                            <span className="line-clamp-1">{supplier.address}</span>
                          </div>
                        )}
                      </div>
                      {pendingItemCount > 0 && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                          <p className="text-sm text-amber-700 font-medium">
                            {pendingItemCount} item perlu di-PO
                          </p>
                        </div>
                      )}
                      <div className="flex gap-2 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openPoDialog(supplier)}
                          disabled={pendingItemCount === 0}
                          className="flex-1"
                        >
                          <FileCheck size={14} className="mr-1" />
                          {pendingItemCount > 0 ? 'Buat PO' : 'Tidak Ada Item'}
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => openEditSupplierDialog(supplier)} className="flex-1"><Pencil size={14} className="mr-1" /> Edit</Button>
                        <Button variant="outline" size="sm" onClick={() => handleDeleteSupplier(supplier)} className="text-red-500 hover:bg-red-50"><Trash2 size={14} className="mr-1" /> Hapus</Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="featured" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Produk Unggulan</h2>
              <p className="text-gray-500">Atur produk yang ditampilkan di bagian atas halaman utama.</p>
            </div>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Mode Tampilan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <Button 
                    variant={featuredMode === 'selected' ? 'default' : 'outline'}
                    onClick={() => handleSaveFeaturedMode('selected')}
                    disabled={savingFeaturedMode}
                  >
                    <ListChecks className="mr-2" size={16} /> Pilihan Manual
                  </Button>
                  <Button 
                    variant={featuredMode === 'random' ? 'default' : 'outline'}
                    onClick={() => handleSaveFeaturedMode('random')}
                    disabled={savingFeaturedMode}
                  >
                    <Shuffle className="mr-2" size={16} /> Acak dari Daftar
                  </Button>
                </div>
                <p className="text-sm text-gray-500">
                  {featuredMode === 'selected' 
                    ? 'Hanya produk yang ditandai "Unggulan" yang akan muncul.' 
                    : 'Sistem akan memilih 4 produk secara acak dari daftar yang Anda tentukan.'}
                </p>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((product) => (
                <Card key={product.id} className={`overflow-hidden ${product.featured ? 'ring-2 ring-blue-500' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <div className="relative">
                        <img src={product.image} alt={product.name} className="w-16 h-16 rounded-lg object-cover" />
                        {product.featured && (
                          <div className="absolute -top-1 -right-1 bg-amber-400 rounded-full p-0.5">
                            <Star size={10} className="text-white fill-current" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-sm">{product.name}</h3>
                        <p className="text-xs text-gray-500">{product.category}</p>
                        <div className="flex items-center gap-2 mt-2">
                          {featuredMode === 'selected' ? (
                            <div className="flex items-center gap-2">
                              <Switch checked={product.featured} onCheckedChange={() => toggleFeatured(product)} />
                              <span className="text-xs">Unggulan</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <Switch checked={randomPool.includes(product.id)} onCheckedChange={() => toggleRandomPool(product.id)} />
                              <span className="text-xs">Masuk Daftar Acak</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="categories" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800">Kelola Kategori</h2>
              <Button onClick={openAddCategoryDialog}><Plus className="mr-2" size={16} /> Tambah Kategori</Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <Card key={cat.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FolderOpen className="text-blue-600" size={20} />
                      <span className="font-medium">{cat.name}</span>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEditCategoryDialog(cat)}><Pencil size={14} /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteCategory(cat)} className="text-red-500"><Trash2 size={14} /></Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="contact" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Phone size={20} /> Informasi Kontak</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Phone size={14} className="text-green-600" /> WhatsApp (628xxx)</Label>
                    <Input value={contactSettings.whatsapp} onChange={(e) => setContactSettings({...contactSettings, whatsapp: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Mail size={14} className="text-blue-600" /> Email</Label>
                    <Input value={contactSettings.email} onChange={(e) => setContactSettings({...contactSettings, email: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Clock size={14} className="text-orange-600" /> Jam Operasional</Label>
                    <Input value={contactSettings.hours} onChange={(e) => setContactSettings({...contactSettings, hours: e.target.value})} />
                  </div>
                  <Button onClick={handleSaveContact} disabled={savingContact}>
                    {savingContact ? <Loader2 className="animate-spin mr-2" size={16} /> : <Save className="mr-2" size={16} />} Simpan Kontak
                  </Button>
                </CardContent>
              </Card>

              <div className="space-y-6">
                <Card>
                  <CardHeader><CardTitle className="flex items-center gap-2"><QrCode size={20} /> Pembayaran QRIS</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2"><QrCode size={14} className="text-blue-600" /> Upload Gambar QRIS</Label>
                      <ImageUpload 
                        value={qrisUrl} 
                        onChange={(url) => setQrisUrl(url)} 
                        onFileSelect={(file) => setUploadingQris(file)} 
                      />
                    </div>
                    <Button onClick={handleSaveQris} disabled={savingQris} className="w-full">
                      {savingQris ? <Loader2 className="animate-spin mr-2" size={16} /> : <Save className="mr-2" size={16} />} Simpan QRIS
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard size={20} /> Rekening Bank</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-4">
                      {bankAccounts.map((acc, index) => (
                        <div key={index} className="p-4 bg-gray-50 rounded-lg space-y-3 border border-gray-100 relative">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <Label className="text-xs">Nama Bank</Label>
                              <Input 
                                placeholder="Contoh: BCA" 
                                value={acc.bank_name} 
                                onChange={(e) => {
                                  const newAccounts = [...bankAccounts];
                                  newAccounts[index].bank_name = e.target.value;
                                  setBankAccounts(newAccounts);
                                }} 
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">No. Rekening</Label>
                              <Input 
                                placeholder="0000-0000-00" 
                                value={acc.bank_number} 
                                onChange={(e) => {
                                  const newAccounts = [...bankAccounts];
                                  newAccounts[index].bank_number = e.target.value;
                                  setBankAccounts(newAccounts);
                                }} 
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Nama Pemilik</Label>
                            <Input 
                              placeholder="Nama lengkap" 
                              value={acc.bank_holder} 
                              onChange={(e) => {
                                const newAccounts = [...bankAccounts];
                                newAccounts[index].bank_holder = e.target.value;
                                setBankAccounts(newAccounts);
                              }} 
                            />
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="absolute top-2 right-2 text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => {
                              const newAccounts = bankAccounts.filter((_, i) => i !== index);
                              setBankAccounts(newAccounts);
                            }}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      ))}
                    </div>
                    <Button 
                      variant="outline" 
                      className="w-full border-dashed"
                      onClick={() => setBankAccounts([...bankAccounts, { bank_name: '', bank_holder: '', bank_number: '' }])}
                    >
                      <Plus size={14} className="mr-2" /> Tambah Rekening
                    </Button>
                    <Button onClick={handleSaveBankAccounts} disabled={savingBankAccounts} className="w-full">
                      {savingBankAccounts ? <Loader2 className="animate-spin mr-2" size={16} /> : <Save className="mr-2" size={16} />} Simpan Rekening
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><ShoppingCart size={20} /> Template Pesan WhatsApp</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><MessageSquare size={14} className="text-blue-600" /> Teks Pembuka Checkout</Label>
                  <textarea className="w-full p-2 border rounded-md text-sm min-h-[80px]" value={waGreeting} onChange={(e) => setWaGreeting(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><MessageSquare size={14} className="text-blue-600" /> Teks Penutup Checkout</Label>
                  <textarea className="w-full p-2 border rounded-md text-sm min-h-[80px]" value={waClosing} onChange={(e) => setWaClosing(e.target.value)} />
                </div>
                <Button onClick={handleSaveWaTemplate} disabled={savingWaTemplate}>
                  {savingWaTemplate ? <Loader2 className="animate-spin mr-2" size={16} /> : <Save className="mr-2" size={16} />} Simpan Template Checkout
                </Button>
                <div className="pt-4 border-t space-y-2">
                  <Label className="flex items-center gap-2"><Send size={14} className="text-emerald-600" /> Pesan Tombol WhatsApp Mengambang</Label>
                  <textarea className="w-full p-2 border rounded-md text-sm min-h-[80px]" value={waFloatGreeting} onChange={(e) => setWaFloatGreeting(e.target.value)} />
                  <Button onClick={handleSaveWaFloatTemplate} disabled={savingWaFloatTemplate} variant="outline">
                    {savingWaFloatTemplate ? <Loader2 className="animate-spin mr-2" size={16} /> : <Save className="mr-2" size={16} />} Simpan Pesan Tombol WA
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Layout size={20} /> Identitas Situs</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Nama Toko</Label>
                  <Input value={siteSettings.name} onChange={(e) => setSiteSettings({...siteSettings, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Tagline</Label>
                  <Input value={siteSettings.tagline} onChange={(e) => setSiteSettings({...siteSettings, tagline: e.target.value})} />
                </div>
                <Button onClick={handleSaveSiteSettings} disabled={savingSite}>
                  {savingSite ? <Loader2 className="animate-spin mr-2" size={16} /> : <Save className="mr-2" size={16} />} Simpan Identitas
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Keamanan</CardTitle></CardHeader>
              <CardContent>
                <Button onClick={() => setIsPasswordDialogOpen(true)} variant="outline"><KeyRound className="mr-2" size={16} /> Ubah Password Admin</Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Excel Upload Dialog */}
      <ExcelUpload 
        isOpen={isExcelDialogOpen} 
        onClose={() => setIsExcelDialogOpen(false)} 
        onSuccess={fetchProducts} 
      />

      {/* Hidden Invoice Template for New Invoices */}
      <div style={{ position: 'fixed', top: '0', left: '0', zIndex: -1, opacity: 0, pointerEvents: 'none' }}>
        <div 
          ref={invoiceRef} 
          className="p-8 bg-white w-[500px] text-gray-800 font-sans"
        >
          {invoiceOrder && (
            <>
              <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-blue-600">
                <div>
                  <h1 className="text-2xl font-bold text-blue-600">{siteSettings.name}</h1>
                  <p className="text-sm text-gray-500">{siteSettings.tagline}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 font-bold uppercase">Invoice</p>
                  <p className="text-sm font-medium">{new Date(invoiceOrder.created_at).toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <p className="text-xs text-gray-500 font-bold uppercase mb-1">Ditagihkan Kepada:</p>
                <p className="font-bold text-lg">{invoiceOrder.customer_name}</p>
                {invoiceOrder.order_notes && (
                  <p className="text-sm text-gray-600 mt-1">Catatan: {invoiceOrder.order_notes}</p>
                )}
              </div>

              <div className="mb-6">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="text-left py-2 font-bold">Produk</th>
                      <th className="text-center py-2 font-bold">Qty</th>
                      <th className="text-right py-2 font-bold">Harga</th>
                      <th className="text-right py-2 font-bold">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceItems.map((item, idx) => (
                      <tr key={idx} className="border-b border-gray-100">
                        <td className="py-3">
                          <p className="font-medium">{item.name}</p>
                          <p className="text-xs text-gray-500">{item.weight || '-'}</p>
                          {!item.in_stock && <p className="text-xs text-red-500 font-semibold mt-0.5">⚠️ Stok Habis</p>}
                        </td>
                        <td className="text-center py-3">{item.quantity}</td>
                        <td className="text-right py-3">{formatPrice(item.price)}</td>
                        <td className="text-right py-3 font-semibold">{formatPrice(item.price * item.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between items-center py-4 border-t-2 border-blue-600 mb-6">
                <p className="text-lg font-bold">Total Pembayaran</p>
                <p className="text-2xl font-black text-blue-600">{formatPrice(calculateInvoiceTotal())}</p>
              </div>

              <div className="space-y-4">
                {qrisUrl && (
                  <div className="text-center">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-2">Pembayaran via QRIS</p>
                    <img src={qrisUrl} alt="QRIS" crossOrigin="anonymous" className="w-48 h-48 object-contain mx-auto border rounded-lg" />
                  </div>
                )}

                {bankAccounts.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase mb-2">Transfer Bank</p>
                    <div className="space-y-2">
                      {bankAccounts.map((acc, idx) => (
                        <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                          <p className="font-bold text-sm">{acc.bank_name}</p>
                          <p className="text-sm">{acc.bank_number}</p>
                          <p className="text-xs text-gray-500">a.n. {acc.bank_holder}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 pt-4 border-t text-center">
                <p className="text-xs text-gray-400">Terima kasih atas pesanan Anda</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Hidden Invoice Template for Printing Saved Invoices */}
      <div style={{ position: 'fixed', top: '0', left: '0', zIndex: -1, opacity: 0, pointerEvents: 'none' }}>
        <div 
          ref={printRef} 
          className="p-8 bg-white w-[500px] text-gray-800 font-sans"
        >
          {printingInvoice && (
            <>
              <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-blue-600">
                <div>
                  <h1 className="text-2xl font-bold text-blue-600">{siteSettings.name}</h1>
                  <p className="text-sm text-gray-500">{siteSettings.tagline}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 font-bold uppercase">Invoice</p>
                  <p className="text-sm font-medium">{new Date(printingInvoice.created_at).toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <p className="text-xs text-gray-500 font-bold uppercase mb-1">Ditagihkan Kepada:</p>
                <p className="font-bold text-lg">{printingInvoice.customer_name}</p>
                {printingInvoice.order_notes && (
                  <p className="text-sm text-gray-600 mt-1">Catatan: {printingInvoice.order_notes}</p>
                )}
              </div>

              <div className="mb-6">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="text-left py-2 font-bold">Produk</th>
                      <th className="text-center py-2 font-bold">Qty</th>
                      <th className="text-right py-2 font-bold">Harga</th>
                      <th className="text-right py-2 font-bold">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printingInvoice.items.map((item, idx) => (
                      <tr key={idx} className="border-b border-gray-100">
                        <td className="py-3">
                          <p className="font-medium">{item.name}</p>
                          <p className="text-xs text-gray-500">{item.weight || '-'}</p>
                        </td>
                        <td className="text-center py-3">{item.quantity}</td>
                        <td className="text-right py-3">{formatPrice(item.price)}</td>
                        <td className="text-right py-3 font-semibold">{formatPrice(item.price * item.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between items-center py-4 border-t-2 border-blue-600 mb-6">
                <p className="text-lg font-bold">Total Pembayaran</p>
                <p className="text-2xl font-black text-blue-600">{formatPrice(printingInvoice.total_price)}</p>
              </div>

              <div className="space-y-4">
                {qrisUrl && (
                  <div className="text-center">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-2">Pembayaran via QRIS</p>
                    <img src={qrisUrl} alt="QRIS" crossOrigin="anonymous" className="w-48 h-48 object-contain mx-auto border rounded-lg" />
                  </div>
                )}

                {bankAccounts.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase mb-2">Transfer Bank</p>
                    <div className="space-y-2">
                      {bankAccounts.map((acc, idx) => (
                        <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                          <p className="font-bold text-sm">{acc.bank_name}</p>
                          <p className="text-sm">{acc.bank_number}</p>
                          <p className="text-xs text-gray-500">a.n. {acc.bank_holder}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 pt-4 border-t text-center">
                <p className="text-xs text-gray-400">Terima kasih atas pesanan Anda</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Hidden PO Template for Printing */}
      <div style={{ position: 'fixed', top: '0', left: '0', zIndex: -1, opacity: 0, pointerEvents: 'none' }}>
        <div 
          ref={printPoRef} 
          className="p-8 bg-white w-[500px] text-gray-800 font-sans"
        >
          {printingPo && (
            <>
              <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-blue-600">
                <div>
                  <h1 className="text-2xl font-bold text-blue-600">{siteSettings.name}</h1>
                  <p className="text-sm text-gray-500">Purchase Order</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 font-bold uppercase">PO #{printingPo.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-sm font-medium">{new Date(printingPo.created_at).toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <p className="text-xs text-gray-500 font-bold uppercase mb-1">Dikirim Kepada:</p>
                <p className="font-bold text-lg">{printingPo.supplier_name}</p>
              </div>

              <div className="mb-6">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="text-left py-2 font-bold">Produk</th>
                      <th className="text-center py-2 font-bold">Qty</th>
                      <th className="text-right py-2 font-bold">Harga Beli</th>
                      <th className="text-right py-2 font-bold">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printingPo.items.map((item, idx) => (
                      <tr key={idx} className="border-b border-gray-100">
                        <td className="py-3">
                          <p className="font-medium">{item.name}</p>
                          <p className="text-xs text-gray-500">{item.weight || '-'}</p>
                        </td>
                        <td className="text-center py-3">{item.quantity}</td>
                        <td className="text-right py-3">{formatPrice(item.cost_price)}</td>
                        <td className="text-right py-3 font-semibold">{formatPrice(item.cost_price * item.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between items-center py-4 border-t-2 border-blue-600 mb-6">
                <p className="text-lg font-bold">Total Biaya PO</p>
                <p className="text-2xl font-black text-blue-600">{formatPrice(printingPo.total_cost)}</p>
              </div>

              <div className="mt-8 pt-4 border-t text-center">
                <p className="text-xs text-gray-400">Terima kasih atas kerja samanya</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Invoice Dialog */}
      <Dialog open={isInvoiceOpen} onOpenChange={setIsInvoiceOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="text-blue-600" size={20} />
              Buat Invoice - {invoiceOrder?.customer_name}
            </DialogTitle>
          </DialogHeader>
          
          {invoiceOrder && (
            <div className="space-y-6">
              <div className="space-y-3">
                <Label className="text-sm font-semibold">Daftar Produk (Edit Jumlah)</Label>
                {invoiceItems.map((item, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.weight || '-'} • {formatPrice(item.price)}</p>
                      {!item.in_stock && (
                        <p className="text-xs text-red-500 font-semibold mt-0.5">⚠️ Stok Habis</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateInvoiceItemQuantity(index, item.quantity - 1)}
                        className="w-8 h-8 rounded-full bg-white border flex items-center justify-center hover:bg-gray-100"
                      >
                        <Minus size={14} />
                      </button>
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateInvoiceItemQuantity(index, parseInt(e.target.value) || 0)}
                        className="w-16 text-center h-8"
                        min="0"
                      />
                      <button
                        onClick={() => updateInvoiceItemQuantity(index, item.quantity + 1)}
                        className="w-8 h-8 rounded-full bg-white border flex items-center justify-center hover:bg-gray-100"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="w-24 text-right">
                      <p className="font-semibold text-sm">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg border border-blue-100">
                <p className="font-bold text-lg">Total Invoice</p>
                <p className="text-2xl font-black text-blue-600">{formatPrice(calculateInvoiceTotal())}</p>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-semibold">Info Pembayaran yang Akan Ditampilkan</Label>
                {qrisUrl && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <QrCode size={16} />
                    <span>QRIS akan ditampilkan di invoice</span>
                  </div>
                )}
                {bankAccounts.length > 0 && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CreditCard size={16} />
                    <span>{bankAccounts.length} rekening bank akan ditampilkan</span>
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsInvoiceOpen(false)}>Batal</Button>
                <Button onClick={generateInvoiceImage} disabled={isGeneratingInvoice}>
                  {isGeneratingInvoice ? (
                    <>
                      <Loader2 className="mr-2 animate-spin" size={16} />
                      Membuat...
                    </>
                  ) : (
                    <>
                      <Download className="mr-2" size={16} />
                      Unduh Invoice
                    </>
                  )}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Saved Invoice Detail Dialog */}
      <Dialog open={isInvoiceDetailOpen} onOpenChange={setIsInvoiceDetailOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Rincian Invoice</DialogTitle></DialogHeader>
          {selectedInvoice && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-xs text-gray-500 font-bold">PELANGGAN</p><p className="font-semibold">{selectedInvoice.customer_name}</p></div>
                <div className="text-right"><p className="text-xs text-gray-500 font-bold">TANGGAL</p><p className="text-sm">{new Date(selectedInvoice.created_at).toLocaleString('id-ID')}</p></div>
              </div>
              {selectedInvoice.order_notes && <div className="bg-blue-50 p-3 rounded-lg"><p className="text-xs text-blue-700 font-bold">CATATAN:</p><p className="text-sm">{selectedInvoice.order_notes}</p></div>}
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader><TableRow className="bg-gray-50"><TableHead>Produk</TableHead><TableHead className="text-center">Qty</TableHead><TableHead className="text-right">Subtotal</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {selectedInvoice.items.map((item, idx) => (
                      <TableRow key={idx}>
                        <TableCell><p className="font-medium text-sm">{item.name}</p><p className="text-[10px] text-gray-500">{item.weight || '-'}</p></TableCell>
                        <TableCell className="text-center text-sm">{item.quantity}</TableCell>
                        <TableCell className="text-right text-sm font-semibold">{formatPrice(item.price * item.quantity)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="flex justify-between items-center pt-4 border-t"><p className="text-lg font-bold">Total Pendapatan</p><p className="text-2xl font-black text-blue-600">{formatPrice(selectedInvoice.total_price)}</p></div>
              <div className="flex justify-between items-center p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                <p className="text-lg font-bold text-emerald-800">Keuntungan Bersih</p>
                <p className="text-2xl font-black text-emerald-600">{formatPrice(selectedInvoice.profit)}</p>
              </div>
            </div>
          )}
          <DialogFooter><Button onClick={() => setIsInvoiceDetailOpen(false)}>Tutup</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialogs */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingProduct ? 'Edit Produk' : 'Tambah Produk'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <ImageUpload value={formData.image} onChange={(url) => setFormData({...formData, image: url})} onFileSelect={(file) => setUploadingImage(file)} />
            <div className="space-y-2">
              <Label>Nama Produk</Label>
              <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Kategori</Label>
                <Select value={formData.category} onValueChange={(v) => setFormData({...formData, category: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih kategori" /></SelectTrigger>
                  <SelectContent>{categories.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Supplier</Label>
                <div className="flex gap-2">
                  <Select value={formData.supplier_id} onValueChange={(v) => setFormData({...formData, supplier_id: v})}>
                    <SelectTrigger className="flex-1"><SelectValue placeholder="Pilih supplier" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Tanpa Supplier</SelectItem>
                      {suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="icon" 
                    onClick={() => openAddSupplierDialog(true)}
                    title="Tambah Supplier Baru"
                  >
                    <Plus size={16} />
                  </Button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Harga Beli</Label>
                <Input type="number" value={formData.cost_price} onChange={(e) => setFormData({...formData, cost_price: e.target.value})} placeholder="Opsional" />
              </div>
              <div className="space-y-2">
                <Label>Harga Jual</Label>
                <Input type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Berat</Label>
                <Input value={formData.weight} onChange={(e) => setFormData({...formData, weight: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Deskripsi</Label>
              <textarea className="w-full p-2 border rounded-md text-sm min-h-[100px]" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
              <Label>Status Stok</Label>
              <Switch checked={formData.in_stock} onCheckedChange={(v) => setFormData({...formData, in_stock: v})} />
            </div>
            <DialogFooter>
              <Button type="submit">{editingProduct ? 'Simpan' : 'Tambah'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{editingCategory ? 'Edit Kategori' : 'Tambah Kategori'}</DialogTitle></DialogHeader>
          <form onSubmit={handleCategorySubmit} className="space-y-4">
            <Input value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="Nama kategori" />
            <DialogFooter><Button type="submit">Simpan</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isSupplierDialogOpen} onOpenChange={setIsSupplierDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{editingSupplier ? 'Edit Supplier' : 'Tambah Supplier'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSupplierSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Nama Supplier</Label>
              <Input value={supplierFormData.name} onChange={(e) => setSupplierFormData({...supplierFormData, name: e.target.value})} placeholder="Nama PT / Toko" />
            </div>
            <div className="space-y-2">
              <Label>Contact Person</Label>
              <Input value={supplierFormData.contact_person} onChange={(e) => setSupplierFormData({...supplierFormData, contact_person: e.target.value})} placeholder="Nama Sales / Pemilik" />
            </div>
            <div className="space-y-2">
              <Label>No. Telepon</Label>
              <Input value={supplierFormData.phone} onChange={(e) => setSupplierFormData({...supplierFormData, phone: e.target.value})} placeholder="0812..." />
            </div>
            <div className="space-y-2">
              <Label>Alamat</Label>
              <textarea className="w-full p-2 border rounded-md text-sm min-h-[80px]" value={supplierFormData.address} onChange={(e) => setSupplierFormData({...supplierFormData, address: e.target.value})} placeholder="Alamat supplier..." />
            </div>
            <DialogFooter><Button type="submit">Simpan</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Ubah Password</DialogTitle></DialogHeader>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-2">
              <Label>Password Saat Ini</Label>
              <div className="relative">
                <Input type={showCurrentPassword ? "text" : "password"} value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})} />
                <button type="button" className="absolute right-2 top-2.5" onClick={() => setShowCurrentPassword(!showCurrentPassword)}>{showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Password Baru</Label>
              <div className="relative">
                <Input type={showNewPassword ? "text" : "password"} value={passwordForm.newPassword} onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})} />
                <button type="button" className="absolute right-2 top-2.5" onClick={() => setShowNewPassword(!showNewPassword)}>{showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Konfirmasi Password Baru</Label>
              <div className="relative">
                <Input type={showConfirmPassword ? "text" : "password"} value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})} />
                <button type="button" className="absolute right-2 top-2.5" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>{showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
              </div>
            </div>
            <DialogFooter><Button type="submit">Simpan Password</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isOrderDetailOpen} onOpenChange={setIsOrderDetailOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Rincian Pesanan</DialogTitle></DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-xs text-gray-500 font-bold">PEMESAN</p><p className="font-semibold">{selectedOrder.customer_name}</p></div>
                <div className="text-right"><p className="text-xs text-gray-500 font-bold">TANGGAL</p><p className="text-sm">{new Date(selectedOrder.created_at).toLocaleString('id-ID')}</p></div>
              </div>
              {selectedOrder.order_notes && <div className="bg-blue-50 p-3 rounded-lg"><p className="text-xs text-blue-700 font-bold">CATATAN:</p><p className="text-sm">{selectedOrder.order_notes}</p></div>}
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader><TableRow className="bg-gray-50"><TableHead>Produk</TableHead><TableHead className="text-center">Qty</TableHead><TableHead className="text-right">Subtotal</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {selectedOrder.items.map((item, idx) => (
                      <TableRow key={idx}>
                        <TableCell><p className="font-medium text-sm">{item.name}</p><p className="text-[10px] text-gray-500">{item.weight || '-'}</p></TableCell>
                        <TableCell className="text-center text-sm">{item.quantity}</TableCell>
                        <TableCell className="text-right text-sm font-semibold">{formatPrice(item.price * item.quantity)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="flex justify-between items-center pt-4 border-t"><p className="text-lg font-bold">Total Pembayaran</p><p className="text-2xl font-black text-blue-600">{formatPrice(selectedOrder.total_price)}</p></div>
            </div>
          )}
          <DialogFooter><Button onClick={() => setIsOrderDetailOpen(false)}>Tutup</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* PO Creation Dialog */}
      <Dialog open={isPoDialogOpen} onOpenChange={setIsPoDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileCheck className="text-blue-600" size={20} />
              Buat PO - {selectedPoSupplier?.name}
            </DialogTitle>
          </DialogHeader>
          
          {selectedPoSupplier && (
            <div className="space-y-6">
              <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                <p className="text-sm text-blue-700">
                  Item berikut dikumpulkan dari invoice yang belum diproses PO-nya.
                </p>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-semibold">Daftar Item (Edit Jumlah)</Label>
                {poItems.map((item, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.weight || '-'} • Harga Beli: {formatPrice(item.cost_price)}</p>
                      <p className="text-xs text-blue-600 mt-0.5">Dari {item.invoice_ids.length} invoice</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updatePoItemQuantity(index, item.quantity - 1)}
                        className="w-8 h-8 rounded-full bg-white border flex items-center justify-center hover:bg-gray-100"
                      >
                        <Minus size={14} />
                      </button>
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updatePoItemQuantity(index, parseInt(e.target.value) || 0)}
                        className="w-16 text-center h-8"
                        min="0"
                      />
                      <button
                        onClick={() => updatePoItemQuantity(index, item.quantity + 1)}
                        className="w-8 h-8 rounded-full bg-white border flex items-center justify-center hover:bg-gray-100"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="w-24 text-right">
                      <p className="font-semibold text-sm">{formatPrice(item.cost_price * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg border border-blue-100">
                <p className="font-bold text-lg">Total Biaya PO</p>
                <p className="text-2xl font-black text-blue-600">{formatPrice(calculatePoTotal())}</p>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsPoDialogOpen(false)}>Batal</Button>
                <Button onClick={handleCreatePO}>
                  <FileCheck className="mr-2" size={16} />
                  Buat PO
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* PO History Dialog */}
      <Dialog open={isPoHistoryOpen} onOpenChange={setIsPoHistoryOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ClipboardCheck className="text-blue-600" size={20} />
              Riwayat Purchase Order
            </DialogTitle>
          </DialogHeader>
          
          {poLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              <span className="ml-2 text-gray-600">Memuat PO...</span>
            </div>
          ) : purchaseOrders.length > 0 ? (
            <div className="space-y-4">
              {purchaseOrders.map((po) => (
                <Card key={po.id} className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                      <div>
                        <h3 className="font-bold text-gray-800">{po.supplier_name}</h3>
                        <p className="text-xs text-gray-500">
                          {new Date(po.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="text-lg font-black text-blue-600">{formatPrice(po.total_cost)}</p>
                        <Button variant="outline" size="sm" onClick={() => handlePrintPO(po)}>
                          <Download size={14} className="mr-1" /> Cetak
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDeletePO(po.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-gray-50">
                            <TableHead>Produk</TableHead>
                            <TableHead className="text-center">Qty</TableHead>
                            <TableHead className="text-right">Harga Beli</TableHead>
                            <TableHead className="text-right">Subtotal</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {po.items.map((item, idx) => (
                            <TableRow key={idx}>
                              <TableCell>
                                <p className="font-medium text-sm">{item.name}</p>
                                <p className="text-[10px] text-gray-500">{item.weight || '-'}</p>
                              </TableCell>
                              <TableCell className="text-center text-sm">{item.quantity}</TableCell>
                              <TableCell className="text-right text-sm">{formatPrice(item.cost_price)}</TableCell>
                              <TableCell className="text-right text-sm font-semibold">{formatPrice(item.cost_price * item.quantity)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                    <div className="mt-2">
                      <p className="text-xs text-gray-500">
                        Sumber: {po.invoice_ids.length} invoice
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 bg-white rounded-2xl border border-dashed">
              <ClipboardCheck className="mx-auto text-gray-300 mb-4" size={64} />
              <h3 className="text-lg font-semibold text-gray-600">Belum ada PO</h3>
              <p className="text-gray-400">PO yang dibuat akan muncul di sini</p>
            </div>
          )}
          <DialogFooter><Button onClick={() => setIsPoHistoryOpen(false)}>Tutup</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
