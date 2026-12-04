import { getSupabaseClient } from './supabaseClient';
import { offlineService } from './offlineService';

const BUCKET_NAME = 'product-images';

export const storageService = {
  // Upload image to Supabase Storage or convert to data URL for local storage
  async uploadProductImage(file: File, productId: string): Promise<string> {
    const supabase = getSupabaseClient();

    if (supabase && offlineService.isOnline()) {
      try {
        const fileExt = file.name.split('.').pop() || 'jpg';
        const fileName = `${productId}-${Date.now()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { data, error } = await supabase.storage
          .from(BUCKET_NAME)
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: true,
          });

        if (!error && data) {
          const { data: publicData } = supabase.storage
            .from(BUCKET_NAME)
            .getPublicUrl(filePath);

          if (publicData?.publicUrl) {
            console.log('✅ Image uploaded to Supabase Storage:', publicData.publicUrl);
            return publicData.publicUrl;
          }
        } else if (error) {
          console.warn('Supabase storage upload error:', error.message);
        }
      } catch (err) {
        console.warn('Storage upload exception:', err);
      }
    }

    // Fallback: Read file as Data URL / Base64 for offline & local mode
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to read image file'));
        }
      };
      reader.onerror = () => reject(new Error('Error reading image file'));
      reader.readAsDataURL(file);
    });
  },

  // Delete image from storage
  async deleteProductImage(imagePath: string): Promise<boolean> {
    const supabase = getSupabaseClient();
    if (!supabase || !offlineService.isOnline()) return true;

    try {
      // Extract file path from URL if full URL is passed
      const pathPart = imagePath.split(`${BUCKET_NAME}/`).pop();
      if (pathPart) {
        await supabase.storage.from(BUCKET_NAME).remove([pathPart]);
      }
      return true;
    } catch (err) {
      console.warn('Could not delete image from Supabase storage:', err);
      return false;
    }
  },

  // Get public image URL
  getImageUrl(imagePath: string): string {
    if (!imagePath) return 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=1200&q=80';
    if (imagePath.startsWith('http') || imagePath.startsWith('data:')) return imagePath;

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(imagePath);
      return data.publicUrl;
    }

    return imagePath;
  },
};
