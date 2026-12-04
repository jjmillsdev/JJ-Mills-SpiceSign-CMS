import { PriceHistory } from '../types';
import { getSupabaseClient } from './supabaseClient';
import { offlineService } from './offlineService';
import { productService } from './productService';

export const priceService = {
  // Get all price changes history
  async getPriceHistoryAll(): Promise<PriceHistory[]> {
    const supabase = getSupabaseClient();

    if (supabase && offlineService.isOnline()) {
      try {
        const { data, error } = await supabase
          .from('price_history')
          .select('*')
          .order('changed_at', { ascending: false });

        if (!error && data && data.length > 0) {
          offlineService.cachePriceHistoryLocally(data);
          return data as PriceHistory[];
        }
      } catch (err) {
        console.warn('Could not fetch price history from Supabase, using local cache:', err);
      }
    }

    return offlineService.getCachedPriceHistory();
  },

  // Get price history for specific product
  async getPriceHistory(productId: string): Promise<PriceHistory[]> {
    const allHistory = await this.getPriceHistoryAll();
    return allHistory.filter((h) => h.product_id === productId);
  },

  // Get price history within date range
  async getPriceHistoryDateRange(
    productId: string | 'ALL',
    startDate: Date,
    endDate: Date
  ): Promise<PriceHistory[]> {
    const allHistory = await this.getPriceHistoryAll();
    const startMs = startDate.getTime();
    const endMs = endDate.getTime();

    return allHistory.filter((item) => {
      const itemTime = new Date(item.changed_at).getTime();
      const matchesProduct = productId === 'ALL' || item.product_id === productId;
      const matchesDate = itemTime >= startMs && itemTime <= endMs;
      return matchesProduct && matchesDate;
    });
  },

  // Record a new price change and update product current_price
  async addPriceChange(
    productId: string,
    oldPrice: number,
    newPrice: number,
    changeReason: string
  ): Promise<PriceHistory> {
    const product = await productService.getProductById(productId);
    const productName = product ? product.name : 'Unknown Product';
    const now = new Date().toISOString();

    const newRecord: PriceHistory = {
      id: `hist-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      product_id: productId,
      product_name: productName,
      old_price: Number(oldPrice),
      new_price: Number(newPrice),
      change_reason: changeReason.trim() || 'Scheduled price revision',
      changed_at: now,
    };

    const supabase = getSupabaseClient();

    if (supabase && offlineService.isOnline()) {
      try {
        await supabase.from('price_history').insert([newRecord]);
      } catch (err) {
        console.warn('Failed to insert price history to Supabase:', err);
      }
    }

    // Save locally
    const current = offlineService.getCachedPriceHistory();
    const updated = [newRecord, ...current];
    offlineService.cachePriceHistoryLocally(updated);

    // Also update the product's current_price
    await productService.updateProduct(productId, {
      current_price: Number(newPrice),
    });

    return newRecord;
  },
};
