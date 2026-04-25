export interface Product {
  id: number;
  sku: string;
  name: string;
  description: string | null;
  category: string;
  unit: string;
  cost_price: number;
  sell_price: number;
  quantity: number;
  reorder_level: number;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  tax_id: string | null;
  created_at: string;
  invoices?: Invoice[];
}

export interface InvoiceItem {
  id: number;
  invoice_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  total: number;
  product?: Product;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';

export interface Invoice {
  id: number;
  invoice_number: string;
  customer_id: number;
  customer?: Customer;
  items?: InvoiceItem[];
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  status: InvoiceStatus;
  issue_date: string;
  due_date: string;
  paid_date: string | null;
  notes: string | null;
  created_at: string;
}

export interface StockMovement {
  id: number;
  product_id: number;
  product?: Product;
  type: 'in' | 'out' | 'adjustment';
  quantity: number;
  reason: string | null;
  reference: string | null;
  created_at: string;
}

export interface DashboardData {
  inventory: {
    total_products: number;
    low_stock_products: number;
    total_inventory_value: number;
    total_retail_value: number;
  };
  customers: { total_customers: number };
  invoicing: {
    total_invoices: number;
    paid_count: number;
    unpaid_count: number;
    overdue_count: number;
    total_revenue: number;
    total_outstanding: number;
  };
}

export interface RevenueData {
  month: string;
  revenue: number;
  invoice_count: number;
}

export interface TopProduct {
  product_id: number;
  name: string;
  sku: string;
  total_qty: number;
  total_revenue: number;
}

export interface TopCustomer {
  customer_id: number;
  name: string;
  invoice_count: number;
  total_spent: number;
}

export interface InventoryValuation {
  category: string;
  item_count: number;
  total_cost: number;
  total_retail: number;
  margin: number;
}
