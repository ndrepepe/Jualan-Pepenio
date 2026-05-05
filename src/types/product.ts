export type Category = 'All' | string;

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  cost_price?: number;
  image: string;
  description: string;
  in_stock: boolean;
  weight?: string;
  featured?: boolean;
  created_at?: string;
  supplier_id?: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact_person?: string;
  phone?: string;
  address?: string;
  created_at?: string;
}