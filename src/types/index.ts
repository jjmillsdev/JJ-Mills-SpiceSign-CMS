export interface ProductPortion {
  id?: string;
  weight: string; // e.g. "50g Pack", "100g Pack", "250g Pack", "500g Pack", "1kg Bulk"
  price: number; // Price in LKR
  discount?: number | null; // Optional discount % for this specific portion
  is_default?: boolean; // If this is the primary featured portion
}

export interface Product {
  id: string;
  name: string;
  description: string;
  current_price: number;
  image_url: string;
  discount: number | null; // e.g. 10 for 10% off
  is_active: boolean;
  qr_code_url?: string;
  category: 'Curry Powders & Pastes' | 'Processed Meats & Seafood' | 'Vegetarian Specials' | 'Rice & Accompaniments' | 'Signature Specialties';
  spice_level?: 1 | 2 | 3 | 4 | 5;
  net_weight?: string; // e.g. "500g", "1kg", "Portion"
  portions?: ProductPortion[]; // Multiple net weights & prices (up to 5 or more portions)
  enable_portions?: boolean; // Toggle multi-portion mode on/off for this specific product
  created_at: string;
  updated_at: string;
}

export interface PriceHistory {
  id: string;
  product_id: string;
  product_name?: string;
  old_price: number;
  new_price: number;
  change_reason: string;
  changed_at: string;
}

export interface ShopSchedule {
  weekdays_opening: string; // "09:00" for Mon, Tue, Thu, Fri
  weekdays_closing: string; // "21:00"
  wednesday_status: 'closed' | 'custom' | 'same_as_weekdays'; // 'closed' | 'custom' | 'same_as_weekdays'
  wednesday_opening?: string; // "09:00"
  wednesday_closing?: string; // "14:00"
  wednesday_note?: string; // "Closed for Fresh Spice Milling & Maintenance"
  weekend_same_hours: boolean; // if true, Sat & Sun share weekend_opening/closing
  saturday_opening: string; // "08:30"
  saturday_closing: string; // "22:00"
  sunday_opening: string; // "08:30"
  sunday_closing: string; // "20:00"
}

export interface ShopSettings {
  id: string;
  opening_time: string; // "09:00" (Base/Weekday opening)
  closing_time: string; // "21:00" (Base/Weekday closing)
  // Granular Schedule for Weekdays (except Wed), Wednesday & Weekends
  schedule?: ShopSchedule;
  wednesday_status?: 'closed' | 'custom' | 'same_as_weekdays';
  wednesday_opening?: string;
  wednesday_closing?: string;
  wednesday_note?: string;
  weekend_same_hours?: boolean;
  saturday_opening?: string;
  saturday_closing?: string;
  sunday_opening?: string;
  sunday_closing?: string;
  special_notice: string | null;
  music_file_url: string | null;
  whatsapp_number: string; // "94771234567"
  shop_name: string;
  location: string;
  tagline: string;
  currency_symbol: string;
  packaging_disclaimer_text?: string;
  updated_at: string;
}

export interface User {
  id: string;
  username: string;
  password_hash: string;
  email?: string;
  last_login?: string;
  created_at: string;
}

export interface SupabaseConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  isConnected: boolean;
  isMockMode: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
  duration?: number;
}
