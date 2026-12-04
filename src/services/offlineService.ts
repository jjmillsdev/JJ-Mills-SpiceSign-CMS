import { Product, ShopSettings, PriceHistory } from '../types';
import { INITIAL_PRODUCTS, INITIAL_SHOP_SETTINGS, INITIAL_PRICE_HISTORIES } from '../data/initialData';

const CACHE_KEY_PRODUCTS = 'jjmills_cached_products';
const CACHE_KEY_SETTINGS = 'jjmills_cached_settings';
const CACHE_KEY_PRICE_HISTORY = 'jjmills_cached_price_history';
const QUEUE_KEY_PENDING = 'jjmills_offline_sync_queue';

export interface PendingSyncItem {
  id: string;
  type: 'PRODUCT_CREATE' | 'PRODUCT_UPDATE' | 'PRODUCT_DELETE' | 'SETTINGS_UPDATE' | 'PRICE_CHANGE';
  payload: any;
  timestamp: string;
}

export const offlineService = {
  // Check if browser is currently online
  isOnline(): boolean {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  },

  // Cache products locally
  cacheProductsLocally(products: Product[]): void {
    try {
      localStorage.setItem(CACHE_KEY_PRODUCTS, JSON.stringify(products));
      localStorage.setItem(`${CACHE_KEY_PRODUCTS}_timestamp`, new Date().toISOString());
      console.log(`📦 Cached ${products.length} products to localStorage`);
    } catch (err) {
      console.error('Failed to cache products locally:', err);
    }
  },

  // Get cached products
  getCachedProducts(): Product[] {
    try {
      const cached = localStorage.getItem(CACHE_KEY_PRODUCTS);
      if (cached) {
        const parsed: Product[] = JSON.parse(cached);
        // If existing cached items lack portions, backfill with default portion tiers
        const enriched = parsed.map((p) => {
          if (!p.portions || p.portions.length === 0) {
            const basePrice = p.current_price || 850;
            const defaultWeight = p.net_weight || '500g Pack';
            return {
              ...p,
              portions: [
                { id: `por-1-${p.id}`, weight: '50g Pouch', price: Math.round(basePrice * 0.15), discount: null },
                { id: `por-2-${p.id}`, weight: '100g Pack', price: Math.round(basePrice * 0.28), discount: null },
                { id: `por-3-${p.id}`, weight: '250g Pack', price: Math.round(basePrice * 0.58), discount: null },
                { id: `por-4-${p.id}`, weight: defaultWeight, price: basePrice, discount: p.discount || null, is_default: true },
                { id: `por-5-${p.id}`, weight: '1kg Bulk Bag', price: Math.round(basePrice * 1.9), discount: 5 },
              ],
            };
          }
          return p;
        });
        return enriched;
      }
    } catch (err) {
      console.error('Failed to read cached products:', err);
    }
    // Return initial fallback data if empty
    this.cacheProductsLocally(INITIAL_PRODUCTS);
    return INITIAL_PRODUCTS;
  },

  // Cache shop settings
  cacheSettingsLocally(settings: ShopSettings): void {
    try {
      localStorage.setItem(CACHE_KEY_SETTINGS, JSON.stringify(settings));
    } catch (err) {
      console.error('Failed to cache settings:', err);
    }
  },

  // Get cached shop settings
  getCachedSettings(): ShopSettings {
    try {
      const cached = localStorage.getItem(CACHE_KEY_SETTINGS);
      if (cached) {
        const parsed = JSON.parse(cached);
        return {
          ...INITIAL_SHOP_SETTINGS,
          ...parsed,
          schedule: parsed.schedule || {
            weekdays_opening: parsed.opening_time || '09:00',
            weekdays_closing: parsed.closing_time || '21:00',
            wednesday_status: parsed.wednesday_status || 'closed',
            wednesday_opening: parsed.wednesday_opening || '09:00',
            wednesday_closing: parsed.wednesday_closing || '14:00',
            wednesday_note: parsed.wednesday_note || 'Closed on Wednesday for Fresh Milling & Maintenance',
            weekend_same_hours: parsed.weekend_same_hours ?? false,
            saturday_opening: parsed.saturday_opening || '08:30',
            saturday_closing: parsed.saturday_closing || '22:00',
            sunday_opening: parsed.sunday_opening || '08:30',
            sunday_closing: parsed.sunday_closing || '20:00',
          },
        };
      }
    } catch (err) {
      console.error('Failed to read cached settings:', err);
    }
    this.cacheSettingsLocally(INITIAL_SHOP_SETTINGS);
    return INITIAL_SHOP_SETTINGS;
  },

  // Cache price history
  cachePriceHistoryLocally(history: PriceHistory[]): void {
    try {
      localStorage.setItem(CACHE_KEY_PRICE_HISTORY, JSON.stringify(history));
    } catch (err) {
      console.error('Failed to cache price history:', err);
    }
  },

  // Get cached price history
  getCachedPriceHistory(): PriceHistory[] {
    try {
      const cached = localStorage.getItem(CACHE_KEY_PRICE_HISTORY);
      if (cached) {
        return JSON.parse(cached);
      }
    } catch (err) {
      console.error('Failed to read cached price history:', err);
    }
    this.cachePriceHistoryLocally(INITIAL_PRICE_HISTORIES);
    return INITIAL_PRICE_HISTORIES;
  },

  // Add pending mutation to offline queue
  queuePendingMutation(item: Omit<PendingSyncItem, 'id' | 'timestamp'>): void {
    try {
      const queue: PendingSyncItem[] = this.getPendingQueue();
      const newItem: PendingSyncItem = {
        ...item,
        id: `queue-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
      };
      queue.push(newItem);
      localStorage.setItem(QUEUE_KEY_PENDING, JSON.stringify(queue));
      console.log('📝 Queued offline mutation:', newItem);
    } catch (err) {
      console.error('Failed to queue offline mutation:', err);
    }
  },

  getPendingQueue(): PendingSyncItem[] {
    try {
      const queue = localStorage.getItem(QUEUE_KEY_PENDING);
      return queue ? JSON.parse(queue) : [];
    } catch {
      return [];
    }
  },

  clearPendingQueue(): void {
    localStorage.removeItem(QUEUE_KEY_PENDING);
  },

  // Subscribe to connection status changes
  subscribeToNetworkStatus(callback: (isOnline: boolean) => void): () => void {
    const handleOnline = () => callback(true);
    const handleOffline = () => callback(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  },
};
