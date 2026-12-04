import React, { useState, useEffect } from 'react';
import {
  Store,
  Layers,
  TrendingUp,
  Settings,
  LogOut,
  Database,
  Tv,
  Plus,
  Flame,
  Clock,
  DollarSign,
  Wifi,
  Sparkles,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { Product, PriceHistory, ShopSettings, User, ToastMessage } from '../../types';
import { productService } from '../../services/productService';
import { priceService } from '../../services/priceService';
import { settingsService } from '../../services/settingsService';
import { authService } from '../../services/authService';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import { offlineService } from '../../services/offlineService';
import { ProductManagement } from './ProductManagement';
import { PriceHistoryPage } from './PriceHistory';
import { ShopSettingsPage } from './ShopSettings';
import { SqlSchemaModal } from './SqlSchemaModal';
import brandLogo from '../../assets/logo.png';
import { SupabaseConfigModal } from './SupabaseConfigModal';
import { ToastContainer } from '../ui/Toast';

interface DashboardProps {
  currentUser: Omit<User, 'password_hash'>;
  onLogout: () => void;
  onViewDisplay: () => void;
  onOpenSupabaseModal?: () => void;
  onOpenSqlModal?: () => void;
}

type TabType = 'products' | 'pricing' | 'settings';

export const Dashboard: React.FC<DashboardProps> = ({
  currentUser,
  onLogout,
  onViewDisplay,
  onOpenSupabaseModal,
  onOpenSqlModal,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [priceHistory, setPriceHistory] = useState<PriceHistory[]>([]);
  const [settings, setSettings] = useState<ShopSettings>(offlineService.getCachedSettings());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSqlModalOpen, setIsSqlModalOpen] = useState<boolean>(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: ToastMessage['type'], title: string, message?: string) => {
    const newToast: ToastMessage = {
      id: `toast-${Date.now()}-${Math.random()}`,
      type,
      title,
      message,
    };
    setToasts((prev) => [...prev, newToast]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loadAllData = async () => {
    try {
      const [fetchedProducts, fetchedHistory, fetchedSettings] = await Promise.all([
        productService.getAllProducts(),
        priceService.getPriceHistoryAll(),
        settingsService.getShopSettings(),
      ]);
      setProducts(fetchedProducts);
      setPriceHistory(fetchedHistory);
      setSettings(fetchedSettings);
    } catch (err) {
      console.warn('Error loading CMS data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();

    // Listen for storage events (multi-tab sync)
    const handleSync = () => {
      loadAllData();
    };
    window.addEventListener('storage', handleSync);
    return () => window.removeEventListener('storage', handleSync);
  }, []);

  // Handlers for Product CRUD
  const handleAddProduct = async (data: Omit<Product, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const created = await productService.addProduct(data);
      setProducts((prev) => [created, ...prev]);
      addToast('success', 'Product Created', `${created.name} is now in your catalog.`);
    } catch (err: any) {
      addToast('error', 'Failed to Add Product', err.message);
    }
  };

  const handleUpdateProduct = async (id: string, data: Partial<Product>) => {
    try {
      const updated = await productService.updateProduct(id, data);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      addToast('success', 'Product Updated', `${updated.name} has been updated.`);
    } catch (err: any) {
      addToast('error', 'Failed to Update Product', err.message);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await productService.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      addToast('info', 'Product Deleted', 'Item removed from catalog and digital display.');
    } catch (err: any) {
      addToast('error', 'Failed to Delete Product', err.message);
    }
  };

  const handleToggleActive = async (id: string) => {
    try {
      const updated = await productService.toggleProductActive(id);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      addToast(
        'success',
        updated.is_active ? 'Activated on Display' : 'Hidden from Display',
        `${updated.name} is now ${updated.is_active ? 'visible in rotation' : 'hidden'}.`
      );
    } catch (err: any) {
      addToast('error', 'Toggle Failed', err.message);
    }
  };

  // Handler for Price Change
  const handleAddPriceChange = async (
    productId: string,
    oldPrice: number,
    newPrice: number,
    reason: string
  ) => {
    try {
      const record = await priceService.addPriceChange(productId, oldPrice, newPrice, reason);
      setPriceHistory((prev) => [record, ...prev]);
      // Update local product price in state
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, current_price: newPrice } : p))
      );
      addToast(
        'success',
        'Price Updated & Logged',
        `Adjusted to ${settings.currency_symbol || '₨'} ${newPrice}. Audit history recorded.`
      );
    } catch (err: any) {
      addToast('error', 'Failed to Update Price', err.message);
    }
  };

  // Handler for Shop Settings
  const handleSaveSettings = async (settingsData: Partial<ShopSettings>) => {
    try {
      const updated = await settingsService.updateShopSettings(settingsData);
      setSettings(updated);
      addToast('success', 'Shop Settings Saved', 'Digital signage display updated instantly.');
    } catch (err: any) {
      addToast('error', 'Failed to Save Settings', err.message);
    }
  };

  // Calculate Quick Stats
  const totalProductsCount = products.length;
  const activeProductsCount = products.filter((p) => p.is_active).length;
  const avgPrice =
    totalProductsCount > 0
      ? Math.round(products.reduce((acc, p) => acc + p.current_price, 0) / totalProductsCount)
      : 0;
  const priceChangesCount = priceHistory.length;

  const isConnected = isSupabaseConfigured();

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="bg-neutral-900 border-b border-neutral-800 px-6 py-3.5 flex items-center justify-between sticky top-0 z-40 shadow-xl">
        {/* Brand */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-neutral-950 flex items-center justify-center border border-neutral-800 p-0.5 shadow-md overflow-hidden">
            <img
              src={brandLogo}
              alt={settings.shop_name}
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black text-white uppercase tracking-tight">
                {settings.shop_name} CMS
              </h1>
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 text-[10px] font-bold uppercase border border-amber-500/30">
                Colombo Outlet
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Welcome back, <strong className="text-neutral-200">{currentUser.username}</strong> ({currentUser.email || 'Owner'})
            </p>
          </div>
        </div>

        {/* Action Header: Display Switcher, Database SQL, Supabase Config, Logout */}
        <div className="flex items-center gap-2.5">
          {/* Live Display Switcher */}
          <button
            onClick={onViewDisplay}
            className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-amber-500/20"
            title="Switch to 1280x720 Digital Signage Display Mode"
          >
            <Tv className="w-4 h-4" />
            <span>Open Display Screen</span>
          </button>

          {/* SQL Setup Script */}
          <button
            onClick={() => (onOpenSqlModal ? onOpenSqlModal() : setIsSqlModalOpen(true))}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 text-xs font-semibold transition-colors"
            title="View or Copy Supabase SQL Database Schema & Sample Seed"
          >
            <Database className="w-3.5 h-3.5 text-amber-400" />
            <span>Database SQL</span>
          </button>

          {/* Supabase Connection Status Pill */}
          <button
            onClick={() =>
              onOpenSupabaseModal ? onOpenSupabaseModal() : setIsSupabaseModalOpen(true)
            }
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-md ${
              isConnected
                ? 'bg-emerald-950/80 border-emerald-700/80 text-emerald-300 hover:bg-emerald-900/80'
                : 'bg-amber-950/80 border-amber-700/80 text-amber-300 hover:bg-amber-900/80'
            }`}
            title="Click to check or configure Supabase Cloud Database Connectivity & Diagnostics"
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            <Database className="w-3.5 h-3.5" />
            <span>{isConnected ? 'Supabase Connected' : 'Local Storage Mode'}</span>
          </button>

          {/* Logout */}
          <button
            onClick={onLogout}
            className="p-2 rounded-xl bg-neutral-950 hover:bg-rose-950/60 border border-neutral-800 hover:border-rose-800/60 text-neutral-400 hover:text-rose-300 transition-colors"
            title="Sign Out of CMS"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main CMS Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Products */}
          <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-4 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                Total Products
              </span>
              <Layers className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-white">{totalProductsCount} Items</div>
            <p className="text-[11px] text-neutral-400 mt-1">In JJ Mills Colombo inventory</p>
          </div>

          {/* Card 2: Active on TV */}
          <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-4 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                Live on Display
              </span>
              <Tv className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400">
              {activeProductsCount} <span className="text-xs text-neutral-500 font-normal">/ {totalProductsCount}</span>
            </div>
            <p className="text-[11px] text-neutral-400 mt-1">10s auto-rotating carousel</p>
          </div>

          {/* Card 3: Average Price */}
          <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-4 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                Average Price
              </span>
              <DollarSign className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-white font-mono">
              {settings.currency_symbol || '₨'} {avgPrice.toLocaleString()}
            </div>
            <p className="text-[11px] text-neutral-400 mt-1">Across all product lines</p>
          </div>

          {/* Card 4: Price Adjustments */}
          <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-4 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                Price Audits
              </span>
              <TrendingUp className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-2xl font-black text-white">{priceChangesCount} Logs</div>
            <p className="text-[11px] text-neutral-400 mt-1">Historical adjustments</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center border-b border-neutral-800 gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab('products')}
            className={`flex items-center gap-2 px-5 py-3 border-b-2 text-xs font-bold transition-colors whitespace-nowrap ${
              activeTab === 'products'
                ? 'border-amber-400 text-amber-400 bg-neutral-900/50 rounded-t-xl'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Product Catalog ({totalProductsCount})</span>
          </button>

          <button
            onClick={() => setActiveTab('pricing')}
            className={`flex items-center gap-2 px-5 py-3 border-b-2 text-xs font-bold transition-colors whitespace-nowrap ${
              activeTab === 'pricing'
                ? 'border-amber-400 text-amber-400 bg-neutral-900/50 rounded-t-xl'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Price Management & Trends</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-5 py-3 border-b-2 text-xs font-bold transition-colors whitespace-nowrap ${
              activeTab === 'settings'
                ? 'border-amber-400 text-amber-400 bg-neutral-900/50 rounded-t-xl'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Shop Settings & Signage</span>
          </button>
        </div>

        {/* Tab Views */}
        <main className="pt-2">
          {activeTab === 'products' && (
            <ProductManagement
              products={products}
              settings={settings}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              onToggleActive={handleToggleActive}
            />
          )}

          {activeTab === 'pricing' && (
            <PriceHistoryPage
              products={products}
              priceHistory={priceHistory}
              settings={settings}
              onAddPriceChange={handleAddPriceChange}
            />
          )}

          {activeTab === 'settings' && (
            <ShopSettingsPage settings={settings} onSaveSettings={handleSaveSettings} />
          )}
        </main>
      </div>

      {/* Database SQL Modal */}
      <SqlSchemaModal isOpen={isSqlModalOpen} onClose={() => setIsSqlModalOpen(false)} />

      {/* Supabase Config Modal */}
      <SupabaseConfigModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onConfigUpdated={() => {
          loadAllData();
          addToast('success', 'Supabase Client Re-initialized');
        }}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
};
