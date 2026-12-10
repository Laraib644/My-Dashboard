export type StockStatus = "In Stock" | "Out of Stock";

export interface DashboardProduct {
  id: string;
  user_id: string;
  name: string;
  category: string;
  price_pkr: number;
  price_usd: number;
  stock_status: StockStatus | string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface NewDashboardProduct {
  user_id: string;
  name: string;
  category: string;
  price_pkr: number;
  price_usd: number;
  stock_status: StockStatus;
  description: string;
}
