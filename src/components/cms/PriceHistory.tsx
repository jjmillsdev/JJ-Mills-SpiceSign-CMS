import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Plus,
  Calendar,
  Filter,
  Download,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,
  X,
  FileSpreadsheet,
} from 'lucide-react';
import { PriceHistory, Product, ShopSettings } from '../../types';
import { PriceChart } from './PriceChart';

interface PriceHistoryProps {
  products: Product[];
  priceHistory: PriceHistory[];
  settings: ShopSettings;
  onAddPriceChange: (
    productId: string,
    oldPrice: number,
    newPrice: number,
    reason: string
  ) => Promise<void>;
}

export const PriceHistoryPage: React.FC<PriceHistoryProps> = ({
  products,
  priceHistory,
  settings,
  onAddPriceChange,
}) => {
  const [selectedProductId, setSelectedProductId] = useState<string>('ALL');
  const [dateRange, setDateRange] = useState<'7' | '30' | 'ALL'>('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  // Form states for Add Price Change Modal
  const [formProductId, setFormProductId] = useState<string>(products[0]?.id || '');
  const [formNewPrice, setFormNewPrice] = useState<string>('');
  const [formReason, setFormReason] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const currency = settings.currency_symbol || '₨';

  // Filter history based on product selection and date range
  const filteredHistory = useMemo(() => {
    let list = [...priceHistory];

    if (selectedProductId !== 'ALL') {
      list = list.filter((item) => item.product_id === selectedProductId);
    }

    if (dateRange !== 'ALL') {
      const days = parseInt(dateRange, 10);
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      const cutoffMs = cutoff.getTime();

      list = list.filter((item) => new Date(item.changed_at).getTime() >= cutoffMs);
    }

    return list.sort(
      (a, b) => new Date(b.changed_at).getTime() - new Date(a.changed_at).getTime()
    );
  }, [priceHistory, selectedProductId, dateRange]);

  // Selected product current price for form preview
  const activeFormProduct = products.find((p) => p.id === formProductId) || products[0];

  const handleOpenModal = () => {
    if (products.length > 0) {
      setFormProductId(products[0].id);
      setFormNewPrice(products[0].current_price.toString());
      setFormReason('');
      setErrorMessage(null);
      setIsAddModalOpen(true);
    }
  };

  const handlePriceChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!activeFormProduct) {
      setErrorMessage('Please select a product');
      return;
    }
    if (!formNewPrice || isNaN(Number(formNewPrice)) || Number(formNewPrice) <= 0) {
      setErrorMessage('Please enter a valid new price');
      return;
    }
    if (!formReason.trim()) {
      setErrorMessage('Please provide a reason for the price adjustment');
      return;
    }

    setIsSubmitting(true);
    try {
      await onAddPriceChange(
        activeFormProduct.id,
        activeFormProduct.current_price,
        Number(formNewPrice),
        formReason.trim()
      );
      setIsAddModalOpen(false);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to record price change');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Product Name', 'Old Price (LKR)', 'New Price (LKR)', 'Difference', 'Date & Time', 'Reason'];
    const rows = filteredHistory.map((item) => [
      `"${item.product_name || 'Item'}"`,
      item.old_price,
      item.new_price,
      item.new_price - item.old_price,
      `"${new Date(item.changed_at).toLocaleString()}"`,
      `"${item.change_reason.replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `jj_mills_price_history_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Filter & Actions Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-neutral-900/80 backdrop-blur-md p-4 rounded-2xl border border-neutral-800 shadow-xl">
        <div className="flex flex-wrap items-center gap-3">
          {/* Select Product Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-amber-400" />
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-500 max-w-[220px]"
            >
              <option value="ALL">All Products Combined</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({currency} {p.current_price})
                </option>
              ))}
            </select>
          </div>

          {/* Date Range Selector */}
          <div className="flex items-center bg-neutral-950 p-1 rounded-xl border border-neutral-800">
            <button
              onClick={() => setDateRange('7')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                dateRange === '7'
                  ? 'bg-amber-500 text-neutral-950'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Last 7 Days
            </button>
            <button
              onClick={() => setDateRange('30')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                dateRange === '30'
                  ? 'bg-amber-500 text-neutral-950'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Last 30 Days
            </button>
            <button
              onClick={() => setDateRange('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                dateRange === 'ALL'
                  ? 'bg-amber-500 text-neutral-950'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              All Time
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-neutral-950 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
            title="Download CSV Spreadsheet"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleOpenModal}
            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Record Price Change</span>
          </button>
        </div>
      </div>

      {/* Price Trend Chart Card */}
      <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-400" />
              <span>Price Trend Analytics</span>
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Visualizing price changes over time for Colombo outlet retail pricing
            </p>
          </div>
          <span className="text-xs font-mono text-amber-400 bg-amber-950/40 border border-amber-800/40 px-2.5 py-1 rounded-lg">
            {filteredHistory.length} Recorded Adjustments
          </span>
        </div>

        {/* Recharts Line Chart */}
        <PriceChart
          history={filteredHistory}
          products={products}
          selectedProductId={selectedProductId}
          currencySymbol={currency}
        />
      </div>

      {/* Price Change Audit Trail Table */}
      <div className="bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden shadow-2xl">
        <div className="p-4 bg-neutral-950/60 border-b border-neutral-800 flex items-center justify-between">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>Price Change History Audit Log</span>
          </h4>
          <span className="text-xs text-neutral-400">
            Showing {filteredHistory.length} entries
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-950/80 border-b border-neutral-800 text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                <th className="py-3.5 px-4">Product Name</th>
                <th className="py-3.5 px-4">Old Price</th>
                <th className="py-3.5 px-4">New Price</th>
                <th className="py-3.5 px-4">Change Difference</th>
                <th className="py-3.5 px-4">Reason / Notes</th>
                <th className="py-3.5 px-4 text-right">Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60 text-xs">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-neutral-400">
                    No price change records found for this criteria.
                  </td>
                </tr>
              ) : (
                filteredHistory.map((item) => {
                  const diff = item.new_price - item.old_price;
                  const isIncrease = diff > 0;
                  const pctDiff = item.old_price > 0 ? ((diff / item.old_price) * 100).toFixed(1) : '0';

                  return (
                    <tr key={item.id} className="hover:bg-neutral-800/30 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-white">
                        {item.product_name || 'Curry Product'}
                      </td>
                      <td className="py-3.5 px-4 text-neutral-400 font-mono">
                        {currency} {item.old_price.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-amber-400 font-mono text-sm">
                        {currency} {item.new_price.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[11px] font-bold ${
                            isIncrease
                              ? 'bg-rose-950/60 text-rose-300 border border-rose-800/40'
                              : 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/40'
                          }`}
                        >
                          {isIncrease ? (
                            <ArrowUpRight className="w-3 h-3 text-rose-400" />
                          ) : (
                            <ArrowDownRight className="w-3 h-3 text-emerald-400" />
                          )}
                          <span>
                            {isIncrease ? '+' : ''}
                            {diff} ({isIncrease ? '+' : ''}
                            {pctDiff}%)
                          </span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-neutral-300 max-w-xs truncate">
                        {item.change_reason}
                      </td>
                      <td className="py-3.5 px-4 text-right text-neutral-400 font-mono text-[11px]">
                        {new Date(item.changed_at).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Record Price Change */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-amber-400" />
                <span>Record New Price Adjustment</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMessage && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800/60 text-rose-200 text-xs">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handlePriceChangeSubmit} className="space-y-4">
              {/* Product Select */}
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Select Product *
                </label>
                <select
                  value={formProductId}
                  onChange={(e) => {
                    setFormProductId(e.target.value);
                    const sel = products.find((p) => p.id === e.target.value);
                    if (sel) {
                      setFormNewPrice(sel.current_price.toString());
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-500"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Current: {currency} {p.current_price})
                    </option>
                  ))}
                </select>
              </div>

              {/* Old Price vs New Price */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800">
                  <span className="text-[10px] text-neutral-400 uppercase font-bold block">
                    Current Base Price
                  </span>
                  <span className="text-lg font-bold text-neutral-300 font-mono">
                    {currency} {activeFormProduct?.current_price || 0}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    New Price ({currency}) *
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={formNewPrice}
                    onChange={(e) => setFormNewPrice(e.target.value)}
                    className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm font-mono font-bold focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              {/* Reason for change */}
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Reason for Adjustment *
                </label>
                <textarea
                  rows={2}
                  value={formReason}
                  onChange={(e) => setFormReason(e.target.value)}
                  placeholder="e.g. Raw spice commodity cost increase (coriander import tariff)"
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs rounded-xl shadow-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Apply & Update Price'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
