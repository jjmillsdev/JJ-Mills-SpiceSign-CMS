import React, { useState } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Flame,
  Tag,
  Eye,
  Sparkles,
  Layers,
} from 'lucide-react';
import { Product, ShopSettings } from '../../types';
import { AddProductModal } from './AddProductModal';

interface ProductManagementProps {
  products: Product[];
  settings: ShopSettings;
  onAddProduct: (data: Omit<Product, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  onUpdateProduct: (id: string, data: Partial<Product>) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onToggleActive: (id: string) => Promise<void>;
}

export const ProductManagement: React.FC<ProductManagementProps> = ({
  products,
  settings,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onToggleActive,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const currency = settings.currency_symbol || '₨';

  // Filter products by search and category
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleSave = async (data: Partial<Product>) => {
    if (editingProduct) {
      await onUpdateProduct(editingProduct.id, data);
    } else {
      await onAddProduct(data as any);
    }
  };

  const categories = ['ALL', ...Array.from(new Set(products.map((p) => p.category)))];
  const activeCount = products.filter((p) => p.is_active).length;

  return (
    <div className="space-y-6">
      {/* Top Action & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-neutral-900/80 backdrop-blur-md p-4 rounded-2xl border border-neutral-800 shadow-xl">
        {/* Search & Category Filter */}
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search curries, spices, categories..."
              className="w-full pl-10 pr-4 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-400 font-medium hidden sm:inline">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'ALL' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action: Add New Product */}
        <div className="flex items-center gap-3">
          <div className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-300">
            Active on TV: <span className="text-amber-400 font-bold">{activeCount}</span> /{' '}
            {products.length}
          </div>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-950/80 border-b border-neutral-800 text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                <th className="py-3.5 px-4">Item</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Price ({currency})</th>
                <th className="py-3.5 px-4">Discount</th>
                <th className="py-3.5 px-4">Heat</th>
                <th className="py-3.5 px-4 text-center">Signage Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60 text-xs">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-400">
                    <p className="font-semibold text-sm text-neutral-300">No products found</p>
                    <p className="text-xs text-neutral-500 mt-1">
                      Try adjusting your search filters or click "Add New Product".
                    </p>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-neutral-800/30 transition-colors group"
                  >
                    {/* Item Thumbnail & Name */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="w-12 h-12 rounded-lg object-cover bg-neutral-950 border border-neutral-800 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0">
                          <h4 className="font-bold text-white text-xs sm:text-sm truncate">
                            {product.name}
                          </h4>
                          <p className="text-[11px] text-neutral-400 line-clamp-1">
                            {product.description}
                          </p>
                          {/* Portion Badges */}
                          {product.enable_portions !== false && product.portions && product.portions.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-1 mt-1">
                              <span className="text-[10px] font-bold text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/40">
                                {product.portions.length} Sizes
                              </span>
                              <div className="flex flex-wrap gap-1 text-[10px] text-neutral-400">
                                {product.portions.map((por, idx) => (
                                  <span
                                    key={por.id || idx}
                                    className={`px-1.5 py-0.2 rounded ${
                                      por.is_default
                                        ? 'bg-neutral-800 text-amber-300 font-semibold'
                                        : 'bg-neutral-950 text-neutral-400'
                                    }`}
                                  >
                                    {por.weight}: {currency}
                                    {por.price}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className="text-[10px] font-semibold text-neutral-400 bg-neutral-950 px-1.5 py-0.5 rounded border border-neutral-800">
                                Single Size: {product.net_weight || 'Standard'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-full bg-neutral-950 border border-neutral-800 text-neutral-300 text-[11px] font-medium">
                        {product.category}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="py-3 px-4 font-mono font-bold text-sm text-white">
                      {(() => {
                        if (
                          product.enable_portions !== false &&
                          product.portions &&
                          product.portions.length > 1
                        ) {
                          const hero = product.portions.find((p) => p.is_default);
                          if (hero) {
                            return (
                              <div className="flex flex-col">
                                <span>
                                  {currency} {hero.price.toLocaleString()}
                                </span>
                                <span className="text-[10px] font-sans font-normal text-amber-400">
                                  ★ {hero.weight}
                                </span>
                              </div>
                            );
                          }
                          const minP = Math.min(...product.portions.map((p) => p.price));
                          const maxP = Math.max(...product.portions.map((p) => p.price));
                          return (
                            <div className="flex flex-col">
                              <span>
                                {currency} {minP.toLocaleString()} – {currency} {maxP.toLocaleString()}
                              </span>
                              <span className="text-[10px] font-sans font-normal text-neutral-400">
                                Range ({product.portions.length} sizes)
                              </span>
                            </div>
                          );
                        }
                        return `${currency} ${product.current_price.toLocaleString()}`;
                      })()}
                    </td>

                    {/* Discount */}
                    <td className="py-3 px-4">
                      {product.discount ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-950/70 border border-rose-800/40 text-rose-300 text-[11px] font-black">
                          <Tag className="w-3 h-3" />
                          {product.discount}% OFF
                        </span>
                      ) : (
                        <span className="text-neutral-500 text-[11px]">—</span>
                      )}
                    </td>

                    {/* Heat Level */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: product.spice_level || 3 }).map((_, i) => (
                          <Flame key={i} className="w-3.5 h-3.5 fill-amber-500" />
                        ))}
                      </div>
                    </td>

                    {/* Active Switch */}
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => onToggleActive(product.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                          product.is_active
                            ? 'bg-emerald-950/70 text-emerald-300 border-emerald-800/40 hover:bg-emerald-900/60'
                            : 'bg-neutral-950 text-neutral-500 border-neutral-800 hover:text-neutral-300'
                        }`}
                        title="Click to toggle active on Digital Signage"
                      >
                        {product.is_active ? (
                          <>
                            <CheckCircle className="w-3 h-3 text-emerald-400" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 text-neutral-500" />
                            <span>Hidden</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(product)}
                          className="p-1.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white transition-colors"
                          title="Edit Product"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        {deleteConfirmId === product.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                onDeleteProduct(product.id);
                                setDeleteConfirmId(null);
                              }}
                              className="px-2 py-1 bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold rounded"
                            >
                              Delete!
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-1.5 py-1 bg-neutral-800 text-neutral-300 text-[10px] rounded"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmId(product.id)}
                            className="p-1.5 rounded-lg bg-neutral-950 hover:bg-rose-950/60 border border-neutral-800 text-neutral-400 hover:text-rose-400 transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Add / Edit */}
      <AddProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        productToEdit={editingProduct}
        currencySymbol={currency}
      />
    </div>
  );
};
