import React, { useState, useEffect } from 'react';
import { Maximize2, Minimize2, RefreshCw, Flame, Store, Sparkles } from 'lucide-react';
import { Product, ShopSettings } from '../../types';
import { productService } from '../../services/productService';
import { settingsService } from '../../services/settingsService';
import { offlineService } from '../../services/offlineService';
import { ProductCarousel } from './ProductCarousel';
import { ShopInfo } from './ShopInfo';
import { MusicPlayer } from './MusicPlayer';
import brandLogo from '../../assets/logo.png';

interface DisplayAppProps {
  onOpenCMS?: () => void;
  onOpenSupabase?: () => void;
}

export const DisplayApp: React.FC<DisplayAppProps> = ({ onOpenCMS, onOpenSupabase }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<ShopSettings>(offlineService.getCachedSettings());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isOnline, setIsOnline] = useState<boolean>(offlineService.isOnline());
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Load initial data
  const loadData = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) setIsRefreshing(true);
    try {
      const [fetchedProducts, fetchedSettings] = await Promise.all([
        productService.getAllProducts(),
        settingsService.getShopSettings(),
      ]);
      setProducts(fetchedProducts);
      setSettings(fetchedSettings);
    } catch (err) {
      console.warn('Error loading display data, loading from cache:', err);
      setProducts(offlineService.getCachedProducts());
      setSettings(offlineService.getCachedSettings());
    } finally {
      setIsLoading(false);
      if (showRefreshIndicator) {
        setTimeout(() => setIsRefreshing(false), 600);
      }
    }
  };

  useEffect(() => {
    loadData();

    // Subscribe to network online/offline events
    const unsubscribeNetwork = offlineService.subscribeToNetworkStatus((online) => {
      setIsOnline(online);
      if (online) {
        loadData();
      }
    });

    // Subscribe to real-time changes
    const unsubscribeProducts = productService.subscribeToProductChanges((updatedProducts) => {
      console.log('🔄 Live Display received updated products count:', updatedProducts.length);
      setProducts(updatedProducts);
    });

    const unsubscribeSettings = settingsService.subscribeToShopSettings((updatedSettings) => {
      console.log('🔄 Live Display received updated settings');
      setSettings(updatedSettings);
    });

    return () => {
      unsubscribeNetwork();
      unsubscribeProducts();
      unsubscribeSettings();
    };
  }, []);

  // Toggle true browser full-screen
  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
      }
    }
  };

  if (isLoading && products.length === 0) {
    return (
      <div className="w-full h-screen bg-neutral-950 flex flex-col items-center justify-center text-amber-500">
        <div className="relative mb-4">
          <Flame className="w-12 h-12 text-amber-500 animate-bounce" />
          <Sparkles className="w-6 h-6 text-amber-300 absolute -top-2 -right-2 animate-spin" />
        </div>
        <h2 className="text-xl font-bold text-white tracking-wide">JJ MILLS COLOMBO</h2>
        <p className="text-xs text-neutral-400 mt-1">Initializing Digital Signage Display...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-neutral-950 flex flex-col overflow-hidden select-none font-sans">
      {/* 1280x720 Target Aspect Container with Flex Growth */}
      <div className="w-full h-full max-w-[1920px] mx-auto flex flex-col justify-between">
        {/* Top Header Bar */}
        <header className="w-full bg-neutral-950/90 backdrop-blur-md border-b border-neutral-800/80 px-6 py-3 flex items-center justify-between z-30 shadow-xl">
          {/* Brand & Outlet Logo */}
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-neutral-900 flex items-center justify-center shadow-lg border border-neutral-800 p-0.5 overflow-hidden">
              <img
                src={brandLogo}
                alt={settings.shop_name}
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black tracking-tight text-white uppercase font-sans">
                  {settings.shop_name}
                </h1>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/30 text-amber-400 text-[10px] font-bold tracking-wider uppercase">
                  Colombo Outlet
                </span>
              </div>
              <p className="text-xs text-neutral-400 font-medium">{settings.tagline}</p>
            </div>
          </div>

          {/* Center / Right Control Panel: Music Player, Refresh, Fullscreen, CMS Link */}
          <div className="flex items-center gap-3">
            {/* Music Player (Phase 2 Component) */}
            <MusicPlayer audioUrl={settings.music_file_url} shopName={settings.shop_name} />

            {/* Refresh Button */}
            <button
              onClick={() => loadData(true)}
              className={`p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white transition-all shadow-md ${
                isRefreshing ? 'animate-spin text-amber-400' : ''
              }`}
              title="Manually Reload Products & Prices"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {/* Fullscreen Button (Optimized for 1280x720 TVs) */}
            <button
              onClick={toggleFullScreen}
              className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white transition-all shadow-md"
              title={isFullscreen ? 'Exit Full Screen' : 'Toggle 1280x720 Full Screen'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Direct CMS Admin Link */}
            {onOpenCMS && (
              <button
                onClick={onOpenCMS}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 hover:text-amber-400 text-xs font-semibold transition-all shadow-md"
                title="Open Owner CMS Management Dashboard"
              >
                <Store className="w-3.5 h-3.5 text-amber-400" />
                <span>Admin CMS</span>
              </button>
            )}
          </div>
        </header>

        {/* Middle: Main 10s Rotating Digital Signage Carousel */}
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
          <ProductCarousel products={products} settings={settings} rotationInterval={10000} />
        </main>

        {/* Bottom Bar: Shop Hours, Location, Live Clock & Status */}
        <ShopInfo settings={settings} isOnline={isOnline} onOpenSupabase={onOpenSupabase} />
      </div>
    </div>
  );
};
