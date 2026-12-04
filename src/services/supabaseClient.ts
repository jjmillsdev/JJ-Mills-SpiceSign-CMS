import { createClient, SupabaseClient } from '@supabase/supabase-js';

const STORAGE_KEY_CONFIG = 'jjmills_supabase_config';

interface SupabaseConfig {
  url: string;
  anonKey: string;
}

// Check environment variables first, then localStorage
export function getSavedSupabaseConfig(): SupabaseConfig {
  const env = (import.meta as any).env || {};
  const envUrl = env.VITE_SUPABASE_URL || '';
  const envKey = env.VITE_SUPABASE_ANON_KEY || '';

  if (envUrl && envKey && envUrl.startsWith('http')) {
    return { url: envUrl, anonKey: envKey };
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.url && parsed.anonKey) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error reading Supabase config from localStorage:', err);
  }

  return { url: '', anonKey: '' };
}

export function saveSupabaseConfig(url: string, anonKey: string): void {
  try {
    localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify({ url, anonKey }));
    // Reinitialize client
    initSupabaseClient();
  } catch (err) {
    console.error('Error saving Supabase config:', err);
  }
}

export function clearSupabaseConfig(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_CONFIG);
    cachedClient = null;
  } catch (err) {
    console.error('Error clearing Supabase config:', err);
  }
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (cachedClient) return cachedClient;
  return initSupabaseClient();
}

export function initSupabaseClient(): SupabaseClient | null {
  const config = getSavedSupabaseConfig();
  if (config.url && config.anonKey && config.url.startsWith('http')) {
    try {
      cachedClient = createClient(config.url, config.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      });
      console.log('⚡ Supabase Client initialized successfully with:', config.url);
      return cachedClient;
    } catch (err) {
      console.warn('⚠️ Could not initialize Supabase Client, fallback mode will be used:', err);
      cachedClient = null;
      return null;
    }
  }
  return null;
}

export function isSupabaseConfigured(): boolean {
  const client = getSupabaseClient();
  return client !== null;
}

export interface SupabaseHealthCheckResult {
  isConfigured: boolean;
  status: 'connected' | 'not_configured' | 'error' | 'tables_missing';
  message: string;
  latencyMs?: number;
  url?: string;
  tables: {
    products: boolean;
    shop_settings: boolean;
    price_history: boolean;
    storageBucket: boolean;
  };
  details?: string;
}

export async function testSupabaseConnectivity(
  customUrl?: string,
  customKey?: string
): Promise<SupabaseHealthCheckResult> {
  const config =
    customUrl && customKey
      ? { url: customUrl, anonKey: customKey }
      : getSavedSupabaseConfig();

  if (!config.url || !config.anonKey || !config.url.startsWith('http')) {
    return {
      isConfigured: false,
      status: 'not_configured',
      message: 'Supabase credentials are not configured. The app is running smoothly in Local Storage mode.',
      tables: {
        products: false,
        shop_settings: false,
        price_history: false,
        storageBucket: false,
      },
    };
  }

  const startTime = Date.now();
  let testClient: SupabaseClient;

  try {
    testClient = createClient(config.url, config.anonKey, {
      auth: { persistSession: false },
    });
  } catch (err: any) {
    return {
      isConfigured: true,
      status: 'error',
      url: config.url,
      message: `Failed to initialize client: ${err?.message || 'Invalid format'}`,
      tables: {
        products: false,
        shop_settings: false,
        price_history: false,
        storageBucket: false,
      },
      details: err?.message,
    };
  }

  // Probe queries
  const tableStatus = {
    products: false,
    shop_settings: false,
    price_history: false,
    storageBucket: false,
  };

  try {
    // 1. Probe products table
    const { data: prodData, error: prodErr } = await testClient
      .from('products')
      .select('id')
      .limit(1);

    if (!prodErr) {
      tableStatus.products = true;
    }

    // 2. Probe shop_settings table
    const { data: settsData, error: settsErr } = await testClient
      .from('shop_settings')
      .select('id')
      .limit(1);

    if (!settsErr) {
      tableStatus.shop_settings = true;
    }

    // 3. Probe price_history table
    const { data: histData, error: histErr } = await testClient
      .from('price_history')
      .select('id')
      .limit(1);

    if (!histErr) {
      tableStatus.price_history = true;
    }

    // 4. Probe storage bucket
    try {
      const { data: bucketData, error: bucketErr } = await testClient.storage.getBucket('product-images');
      if (!bucketErr && bucketData) {
        tableStatus.storageBucket = true;
      }
    } catch {
      // Storage probe non-fatal
    }

    const latency = Date.now() - startTime;

    // Check if any error occurred on the core table
    if (prodErr && prodErr.code === 'PGRST204') {
      // Table doesn't exist
      return {
        isConfigured: true,
        status: 'tables_missing',
        latencyMs: latency,
        url: config.url,
        message: 'Connected to Supabase, but required SQL tables (products, shop_settings, price_history) are not found. Please run the SQL schema script in Supabase SQL Editor.',
        tables: tableStatus,
        details: prodErr.message,
      };
    } else if (prodErr) {
      return {
        isConfigured: true,
        status: 'error',
        latencyMs: latency,
        url: config.url,
        message: `Connected with error: ${prodErr.message} (Code: ${prodErr.code || 'UNKNOWN'})`,
        tables: tableStatus,
        details: prodErr.message,
      };
    }

    const allTablesPresent = tableStatus.products && tableStatus.shop_settings && tableStatus.price_history;

    return {
      isConfigured: true,
      status: allTablesPresent ? 'connected' : 'tables_missing',
      latencyMs: latency,
      url: config.url,
      message: allTablesPresent
        ? `Successfully connected to Supabase PostgreSQL database (${latency}ms roundtrip). Real-time synchronization is live!`
        : `Connected to Supabase (${latency}ms), but some schema tables are missing.`,
      tables: tableStatus,
    };
  } catch (err: any) {
    const latency = Date.now() - startTime;
    return {
      isConfigured: true,
      status: 'error',
      latencyMs: latency,
      url: config.url,
      message: `Network connection failed: ${err?.message || 'Unable to reach Supabase endpoint'}. Check your internet connection or URL.`,
      tables: tableStatus,
      details: err?.message,
    };
  }
}

