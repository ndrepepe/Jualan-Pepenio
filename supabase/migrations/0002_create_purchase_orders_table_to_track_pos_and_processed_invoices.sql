CREATE TABLE purchase_orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  supplier_id UUID REFERENCES suppliers(id),
  supplier_name TEXT NOT NULL,
  items JSONB NOT NULL,
  total_cost INTEGER NOT NULL,
  invoice_ids UUID[] NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "purchase_orders_select_policy" ON purchase_orders FOR SELECT USING (true);
CREATE POLICY "purchase_orders_insert_policy" ON purchase_orders FOR INSERT WITH CHECK (true);
CREATE POLICY "purchase_orders_update_policy" ON purchase_orders FOR UPDATE USING (true);
CREATE POLICY "purchase_orders_delete_policy" ON purchase_orders FOR DELETE USING (true);