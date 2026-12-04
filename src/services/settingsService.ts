import { ShopSettings } from '../types';
import { getSupabaseClient } from './supabaseClient';
import { offlineService } from './offlineService';

export const settingsService = {
  // Get shop settings
  async getShopSettings(): Promise<ShopSettings> {
    const supabase = getSupabaseClient();

    if (supabase && offlineService.isOnline()) {
      try {
        const { data, error } = await supabase
          .from('shop_settings')
          .select('*')
          .limit(1)
          .single();

        if (!error && data) {
          offlineService.cacheSettingsLocally(data);
          return data as ShopSettings;
        }
      } catch (err) {
        console.warn('Error fetching shop settings from Supabase, using cached:', err);
      }
    }

    return offlineService.getCachedSettings();
  },

  // Update shop settings
  async updateShopSettings(settingsData: Partial<ShopSettings>): Promise<ShopSettings> {
    const current = await this.getShopSettings();
    const now = new Date().toISOString();
    const updated: ShopSettings = {
      ...current,
      ...settingsData,
      updated_at: now,
    };

    const supabase = getSupabaseClient();

    if (supabase && offlineService.isOnline()) {
      try {
        const { data, error } = await supabase
          .from('shop_settings')
          .upsert([updated])
          .select()
          .single();

        if (!error && data) {
          offlineService.cacheSettingsLocally(data);
          return data;
        }
      } catch (err) {
        console.warn('Supabase settings update failed:', err);
      }
    }

    offlineService.cacheSettingsLocally(updated);

    if (!offlineService.isOnline()) {
      offlineService.queuePendingMutation({
        type: 'SETTINGS_UPDATE',
        payload: updated,
      });
    }

    return updated;
  },

  // Subscribe to real-time changes
  subscribeToShopSettings(callback: (settings: ShopSettings) => void): () => void {
    const supabase = getSupabaseClient();

    const handleLocalUpdate = () => {
      callback(offlineService.getCachedSettings());
    };
    window.addEventListener('storage', handleLocalUpdate);

    if (supabase) {
      const channel = supabase
        .channel('public:shop_settings')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'shop_settings' },
          async () => {
            const freshSettings = await settingsService.getShopSettings();
            callback(freshSettings);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
        window.removeEventListener('storage', handleLocalUpdate);
      };
    }

    return () => {
      window.removeEventListener('storage', handleLocalUpdate);
    };
  },
};
