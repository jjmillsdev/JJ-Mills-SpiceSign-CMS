import { Product } from '../types';
import { getSupabaseClient } from './supabaseClient';
import { offlineService } from './offlineService';

export const productService = {
  // Fetch all products (Supabase if available, fallback to localStorage cache)
  async getAllProducts(): Promise<Product[]> {
    const supabase = getSupabaseClient();

    if (supabase && offlineService.isOnline()) {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          offlineService.cacheProductsLocally(data);
          return data as Product[];
        } else if (error) {
          console.warn('⚠️ Supabase fetch error, using local cache:', error.message);
        }
      } catch (err) {
        console.warn('⚠️ Failed to connect to Supabase, loading from offline cache:', err);
      }
    }

    // Return cached products
    return offlineService.getCachedProducts();
  },

  // Get single product by ID
  async getProductById(id: string): Promise<Product | null> {
    const products = await this.getAllProducts();
    return products.find((p) => p.id === id) || null;
  },

  // Add new product
  async addProduct(productData: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product> {
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...productData,
      id: `prod-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      created_at: now,
      updated_at: now,
    };

    const supabase = getSupabaseClient();

    if (supabase && offlineService.isOnline()) {
      try {
        const { data, error } = await supabase
          .from('products')
          .insert([newProduct])
          .select()
          .single();

        if (!error && data) {
          const currentCached = offlineService.getCachedProducts();
          offlineService.cacheProductsLocally([data, ...currentCached.filter((p) => p.id !== data.id)]);
          return data;
        } else if (error) {
          console.warn('Supabase insert failed, saving locally:', error.message);
        }
      } catch (err) {
        console.warn('Error during Supabase insert:', err);
      }
    }

    // Save to local cache
    const current = offlineService.getCachedProducts();
    const updated = [newProduct, ...current];
    offlineService.cacheProductsLocally(updated);

    if (!offlineService.isOnline()) {
      offlineService.queuePendingMutation({
        type: 'PRODUCT_CREATE',
        payload: newProduct,
      });
    }

    return newProduct;
  },

  // Update existing product
  async updateProduct(id: string, productData: Partial<Product>): Promise<Product> {
    const now = new Date().toISOString();
    const supabase = getSupabaseClient();

    if (supabase && offlineService.isOnline()) {
      try {
        const { data, error } = await supabase
          .from('products')
          .update({ ...productData, updated_at: now })
          .eq('id', id)
          .select()
          .single();

        if (!error && data) {
          const current = offlineService.getCachedProducts();
          const updated = current.map((p) => (p.id === id ? { ...p, ...data } : p));
          offlineService.cacheProductsLocally(updated);
          return data;
        } else if (error) {
          console.warn('Supabase update failed, updating locally:', error.message);
        }
      } catch (err) {
        console.warn('Error during Supabase update:', err);
      }
    }

    // Update in local cache
    const current = offlineService.getCachedProducts();
    let updatedProduct: Product | null = null;
    const updated = current.map((p) => {
      if (p.id === id) {
        updatedProduct = { ...p, ...productData, updated_at: now };
        return updatedProduct;
      }
      return p;
    });

    if (updatedProduct) {
      offlineService.cacheProductsLocally(updated);
      if (!offlineService.isOnline()) {
        offlineService.queuePendingMutation({
          type: 'PRODUCT_UPDATE',
          payload: { id, ...productData },
        });
      }
      return updatedProduct;
    }

    throw new Error(`Product with ID ${id} not found.`);
  },

  // Delete product
  async deleteProduct(id: string): Promise<boolean> {
    const supabase = getSupabaseClient();

    if (supabase && offlineService.isOnline()) {
      try {
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (error) {
          console.warn('Supabase delete failed:', error.message);
        }
      } catch (err) {
        console.warn('Error during Supabase delete:', err);
      }
    }

    const current = offlineService.getCachedProducts();
    const updated = current.filter((p) => p.id !== id);
    offlineService.cacheProductsLocally(updated);

    if (!offlineService.isOnline()) {
      offlineService.queuePendingMutation({
        type: 'PRODUCT_DELETE',
        payload: { id },
      });
    }

    return true;
  },

  // Toggle active / inactive state
  async toggleProductActive(id: string): Promise<Product> {
    const product = await this.getProductById(id);
    if (!product) throw new Error('Product not found');
    return this.updateProduct(id, { is_active: !product.is_active });
  },

  // Subscribe to real-time product changes (Supabase Realtime + custom window dispatch fallback)
  subscribeToProductChanges(callback: (products: Product[]) => void): () => void {
    const supabase = getSupabaseClient();

    // Local event listener for instant multi-tab/in-app synchronization
    const handleLocalUpdate = () => {
      callback(offlineService.getCachedProducts());
    };
    window.addEventListener('storage', handleLocalUpdate);

    if (supabase) {
      const channel = supabase
        .channel('public:products')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'products' },
          async (payload) => {
            console.log('⚡ Real-time Product change detected:', payload);
            const freshProducts = await productService.getAllProducts();
            callback(freshProducts);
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
