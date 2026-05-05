export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      products: {
        Row: {
          id: string
          name: string
          category: string
          price: number
          cost_price: number | null
          image: string
          description: string
          in_stock: boolean
          weight: string | null
          created_at: string
          featured: boolean
          supplier_id: string | null
        }
        Insert: {
          id?: string
          name: string
          category: string
          price: number
          cost_price?: number | null
          image: string
          description: string
          in_stock?: boolean
          weight?: string | null
          created_at?: string
          featured?: boolean
          supplier_id?: string | null
        }
        Update: {
          id?: string
          name?: string
          category?: string
          price?: number
          cost_price?: number | null
          image?: string
          description?: string
          in_stock?: boolean
          weight?: string | null
          created_at?: string
          featured?: boolean
          supplier_id?: string | null
        }
      }
      suppliers: {
        Row: {
          id: string
          name: string
          contact_person: string | null
          phone: string | null
          address: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          contact_person?: string | null
          phone?: string | null
          address?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          contact_person?: string | null
          phone?: string | null
          address?: string | null
          created_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          created_at?: string
        }
      }
      settings: {
        Row: {
          id: string
          key: string
          value: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          key: string
          value: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          key?: string
          value?: string
          created_at?: string
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          customer_name: string
          order_notes: string | null
          total_price: number
          items: Json
          created_at: string
        }
        Insert: {
          id?: string
          customer_name: string
          order_notes?: string | null
          total_price: number
          items: Json
          created_at?: string
        }
        Update: {
          id?: string
          customer_name?: string
          order_notes?: string | null
          total_price?: number
          items?: Json
          created_at?: string
        }
      }
      invoices: {
        Row: {
          id: string
          customer_name: string
          order_notes: string | null
          total_price: number
          items: Json
          profit: number
          created_at: string
        }
        Insert: {
          id?: string
          customer_name: string
          order_notes?: string | null
          total_price: number
          items: Json
          profit?: number
          created_at?: string
        }
        Update: {
          id?: string
          customer_name?: string
          order_notes?: string | null
          total_price?: number
          items?: Json
          profit?: number
          created_at?: string
        }
      }
    }
  }
}