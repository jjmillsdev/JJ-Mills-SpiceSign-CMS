import React, { useState, useEffect } from 'react';
import {
  X,
  Upload,
  Image as ImageIcon,
  Flame,
  DollarSign,
  Tag,
  Check,
  AlertCircle,
  Plus,
  Trash2,
  Scale,
  Star,
} from 'lucide-react';
import { Product, ProductPortion } from '../../types';
import { storageService } from '../../services/storageService';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (productData: Partial<Product>) => Promise<void>;
  productToEdit?: Product | null;
  currencySymbol?: string;
}

const CATEGORIES: Product['category'][] = [
  'Curry Powders & Pastes',
  'Processed Meats & Seafood',
  'Vegetarian Specials',
  'Rice & Accompaniments',
  'Signature Specialties',
];

const WEIGHT_PRESETS = [
  { label: '50g Pouch', defaultRatio: 0.15 },
  { label: '100g Pack', defaultRatio: 0.28 },
  { label: '250g Pack', defaultRatio: 0.58 },
  { label: '500g Pack', defaultRatio: 1.0 },
  { label: '1kg Bulk Bag', defaultRatio: 1.9 },
];

export const AddProductModal: React.FC<AddProductModalProps> = ({
  isOpen,
  onClose,
  onSave,
  productToEdit,
  currencySymbol = '₨',
}) => {
  const [name, setName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [category, setCategory] = useState<Product['category']>('Curry Powders & Pastes');
  const [spiceLevel, setSpiceLevel] = useState<number>(3);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isActive, setIsActive] = useState<boolean>(true);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Multi-portion toggle state
  const [enablePortions, setEnablePortions] = useState<boolean>(true);

  // Single price fallback state
  const [singlePrice, setSinglePrice] = useState<number>(850);
  const [singleDiscount, setSingleDiscount] = useState<number | null>(10);
  const [singleNetWeight, setSingleNetWeight] = useState<string>('500g Pack');

  // Multi-portion state (typically 5 portions per product)
  const [portions, setPortions] = useState<ProductPortion[]>([
    { id: '1', weight: '50g Pouch', price: 120, discount: null },
    { id: '2', weight: '100g Pack', price: 220, discount: null },
    { id: '3', weight: '250g Pack', price: 460, discount: null },
    { id: '4', weight: '500g Pack', price: 850, discount: 10, is_default: true },
    { id: '5', weight: '1kg Bulk Bag', price: 1600, discount: 12 },
  ]);

  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name);
      setDescription(productToEdit.description);
      setCategory(productToEdit.category);
      setSpiceLevel(productToEdit.spice_level || 3);
      setImageUrl(productToEdit.image_url);
      setIsActive(productToEdit.is_active);
      setEnablePortions(productToEdit.enable_portions ?? (productToEdit.portions && productToEdit.portions.length > 1));
      setSinglePrice(productToEdit.current_price || 850);
      setSingleDiscount(productToEdit.discount ?? null);
      setSingleNetWeight(productToEdit.net_weight || '500g Pack');

      if (productToEdit.portions && productToEdit.portions.length > 0) {
        setPortions(productToEdit.portions);
      } else {
        // Build 5 default portion tiers from current price
        const base = productToEdit.current_price || 850;
        setPortions([
          { id: 'p1', weight: '50g Pouch', price: Math.round(base * 0.15), discount: null },
          { id: 'p2', weight: '100g Pack', price: Math.round(base * 0.28), discount: null },
          { id: 'p3', weight: '250g Pack', price: Math.round(base * 0.58), discount: null },
          {
            id: 'p4',
            weight: productToEdit.net_weight || '500g Pack',
            price: base,
            discount: productToEdit.discount || null,
            is_default: true,
          },
          { id: 'p5', weight: '1kg Bulk Bag', price: Math.round(base * 1.9), discount: 5 },
        ]);
      }
    } else {
      // Reset defaults for new product
      setName('');
      setDescription('');
      setCategory('Curry Powders & Pastes');
      setSpiceLevel(3);
      setImageUrl('https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=1200&q=80');
      setIsActive(true);
      setEnablePortions(true);
      setSinglePrice(850);
      setSingleDiscount(10);
      setSingleNetWeight('500g Pack');
      setPortions([
        { id: '1', weight: '50g Pouch', price: 120, discount: null },
        { id: '2', weight: '100g Pack', price: 220, discount: null },
        { id: '3', weight: '250g Pack', price: 460, discount: null },
        { id: '4', weight: '500g Pack', price: 850, discount: 10, is_default: true },
        { id: '5', weight: '1kg Bulk Bag', price: 1600, discount: 12 },
      ]);
    }
    setErrorMessage(null);
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const url = await storageService.uploadProductImage(
        file,
        productToEdit ? productToEdit.id : `new-${Date.now()}`
      );
      setImageUrl(url);
    } catch (err: any) {
      setErrorMessage(err.message || 'Image upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  // Portions handlers
  const handleAddPortion = () => {
    const newPortion: ProductPortion = {
      id: `custom-${Date.now()}`,
      weight: 'New Portion',
      price: portions.length > 0 ? portions[portions.length - 1].price * 1.5 : 500,
      discount: null,
      is_default: portions.length === 0,
    };
    setPortions([...portions, newPortion]);
  };

  const handleRemovePortion = (index: number) => {
    if (portions.length <= 1) {
      setErrorMessage('A product must have at least one net weight portion.');
      return;
    }
    const updated = portions.filter((_, i) => i !== index);
    if (portions[index].is_default && updated.length > 0) {
      updated[0].is_default = true;
    }
    setPortions(updated);
  };

  const handlePortionChange = (
    index: number,
    field: keyof ProductPortion,
    value: any
  ) => {
    const updated = [...portions];
    updated[index] = { ...updated[index], [field]: value };
    setPortions(updated);
  };

  const handleSetDefaultPortion = (index: number) => {
    const updated = portions.map((p, i) => {
      if (i === index) {
        // Toggle: if already default, deselect it (no hero price); otherwise select it
        return { ...p, is_default: !p.is_default };
      }
      return { ...p, is_default: false };
    });
    setPortions(updated);
  };

  const handleDeselectHeroPortion = () => {
    const updated = portions.map((p) => ({
      ...p,
      is_default: false,
    }));
    setPortions(updated);
  };

  const handleApply5StandardPresets = () => {
    const defaultItem = portions.find((p) => p.is_default) || portions[0];
    const base = defaultItem ? defaultItem.price : 850;
    setPortions([
      { id: '1', weight: '50g Pouch', price: Math.round(base * 0.15), discount: null },
      { id: '2', weight: '100g Pack', price: Math.round(base * 0.28), discount: null },
      { id: '3', weight: '250g Pack', price: Math.round(base * 0.58), discount: null },
      { id: '4', weight: '500g Pack', price: base, discount: 10, is_default: true },
      { id: '5', weight: '1kg Bulk Bag', price: Math.round(base * 1.9), discount: 12 },
    ]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage('Product name is required');
      return;
    }
    if (!imageUrl.trim()) {
      setErrorMessage('Please provide an image URL or upload an image');
      return;
    }

    let basePrice: number;
    let baseDiscount: number | null;
    let baseNetWeight: string;

    if (enablePortions) {
      if (portions.length === 0) {
        setErrorMessage('Please add at least one portion / net weight');
        return;
      }
      if (portions.some((p) => !p.weight.trim() || isNaN(p.price) || p.price < 0)) {
        setErrorMessage('Please fill in valid weights and prices for all portions');
        return;
      }
      const defaultPortion = portions.find((p) => p.is_default) || portions[0];
      basePrice = defaultPortion.price;
      baseDiscount = defaultPortion.discount || null;
      baseNetWeight = defaultPortion.weight;
    } else {
      if (isNaN(singlePrice) || singlePrice < 0) {
        setErrorMessage('Please enter a valid price');
        return;
      }
      basePrice = singlePrice;
      baseDiscount = singleDiscount;
      baseNetWeight = singleNetWeight.trim() || 'Standard Pack';
    }

    setIsSubmitting(true);
    try {
      await onSave({
        name: name.trim(),
        description: description.trim(),
        current_price: basePrice,
        discount: baseDiscount,
        net_weight: baseNetWeight,
        category,
        spice_level: spiceLevel as any,
        portions,
        enable_portions: enablePortions,
        image_url: imageUrl.trim(),
        is_active: isActive,
      });
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save product');
    } finally {
      setIsSubmitting(false);
    }
  };

  const defaultPortion = portions.find((p) => p.is_default) || portions[0];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-3xl w-full p-6 shadow-2xl my-8 relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-neutral-800 shrink-0">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Scale className="w-5 h-5 text-amber-400" />
              <span>{productToEdit ? 'Edit Curry Product & Portions' : 'Add New Curry Product'}</span>
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              JJ Mills Colombo &bull; Configure Net Weights, Portions & Signage Presentation
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error */}
        {errorMessage && (
          <div className="mt-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800/60 text-rose-200 text-xs flex items-center gap-2 shrink-0">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form Body (Scrollable) */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 overflow-y-auto pr-1 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Product Name */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Product Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Jaffna Fish Curry Special Blend"
                className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Spice Heat Level */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Spice Heat Level (1 to 5)
              </label>
              <div className="flex items-center gap-2 py-1">
                {[1, 2, 3, 4, 5].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSpiceLevel(level)}
                    className={`flex-1 py-2 rounded-lg border text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                      spiceLevel >= level
                        ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-500'
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>{level}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Description & Spice Profile *
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Slow-roasted Ceylon spices with coriander, cumin, and dried chili..."
                className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-500"
                required
              />
            </div>
          </div>

          {/* DYNAMIC MULTI-PORTION & NET WEIGHT PRICING MANAGER WITH TOGGLE */}
          <div className="p-4 bg-neutral-950/80 rounded-2xl border border-neutral-800 space-y-4">
            {/* Enable/Disable Toggle Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-neutral-900/90 rounded-xl border border-neutral-700/60">
              <div>
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-amber-400" />
                  <span>Multiple Net Weights & Portions Matrix</span>
                </span>
                <span className="text-[11px] text-neutral-400 block mt-0.5">
                  {enablePortions
                    ? 'Enabled: Display 5 net weight cards (e.g. 50g, 100g, 250g, 500g, 1kg) on TV'
                    : 'Disabled: Single pack size and standard price will be displayed'}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-semibold text-neutral-300">
                  {enablePortions ? 'Multi-Portion (Active)' : 'Single Weight'}
                </span>
                <button
                  type="button"
                  onClick={() => setEnablePortions(!enablePortions)}
                  className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                    enablePortions ? 'bg-amber-500' : 'bg-neutral-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      enablePortions ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {enablePortions ? (
              /* MULTI-PORTION 5 TIERS MATRIX */
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 border-b border-neutral-800">
                  <div>
                    <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                      5 Net Weight Tiers ({portions.length} Configured)
                    </h4>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleApply5StandardPresets}
                      className="px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-amber-400 text-[11px] font-semibold rounded-lg transition-colors"
                      title="Generate standard 50g, 100g, 250g, 500g, 1kg tiers"
                    >
                      ⚡ Auto 5 Tiers
                    </button>
                    <button
                      type="button"
                      onClick={handleAddPortion}
                      className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Portion</span>
                    </button>
                  </div>
                </div>

                {/* Portions Table */}
                <div className="space-y-2">
                  {portions.map((portion, index) => (
                    <div
                      key={portion.id || index}
                      className={`grid grid-cols-12 gap-2 items-center p-2.5 rounded-xl border transition-all ${
                        portion.is_default
                          ? 'bg-amber-950/30 border-amber-500/60 ring-1 ring-amber-500/30'
                          : 'bg-neutral-900 border-neutral-800'
                      }`}
                    >
                      {/* Default Radio */}
                      <div className="col-span-1 flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => handleSetDefaultPortion(index)}
                          className={`p-1.5 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors ${
                            portion.is_default
                              ? 'text-amber-400 bg-amber-500/20'
                              : 'text-neutral-600 hover:text-neutral-400'
                          }`}
                          title={portion.is_default ? 'Default Featured Portion' : 'Set as Default'}
                        >
                          <Star className={`w-4 h-4 ${portion.is_default ? 'fill-amber-400' : ''}`} />
                        </button>
                      </div>

                      {/* Net Weight Name */}
                      <div className="col-span-4">
                        <label className="block text-[10px] font-bold text-neutral-400 uppercase mb-0.5">
                          Net Weight / Portion {index + 1}
                        </label>
                        <input
                          type="text"
                          value={portion.weight}
                          onChange={(e) => handlePortionChange(index, 'weight', e.target.value)}
                          placeholder="e.g. 500g Pack"
                          className="w-full px-2.5 py-1.5 bg-neutral-950 border border-neutral-700/80 rounded-lg text-white text-xs font-semibold focus:outline-none focus:border-amber-500"
                          required
                        />
                      </div>

                      {/* Price */}
                      <div className="col-span-3">
                        <label className="block text-[10px] font-bold text-neutral-400 uppercase mb-0.5">
                          Price ({currencySymbol})
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={portion.price}
                          onChange={(e) =>
                            handlePortionChange(index, 'price', Number(e.target.value))
                          }
                          placeholder="850"
                          className="w-full px-2.5 py-1.5 bg-neutral-950 border border-neutral-700/80 rounded-lg text-amber-400 text-xs font-mono font-bold focus:outline-none focus:border-amber-500"
                          required
                        />
                      </div>

                      {/* Discount */}
                      <div className="col-span-3">
                        <label className="block text-[10px] font-bold text-neutral-400 uppercase mb-0.5">
                          Discount (% OFF)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="1"
                          value={portion.discount === null || portion.discount === undefined ? '' : portion.discount}
                          onChange={(e) =>
                            handlePortionChange(
                              index,
                              'discount',
                              e.target.value === '' ? null : Number(e.target.value)
                            )
                          }
                          placeholder="Optional %"
                          className="w-full px-2.5 py-1.5 bg-neutral-950 border border-neutral-700/80 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      {/* Delete button */}
                      <div className="col-span-1 flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => handleRemovePortion(index)}
                          disabled={portions.length <= 1}
                          className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-neutral-800 disabled:opacity-30 transition-colors"
                          title="Remove this portion"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Default Portion Summary & Deselect Note */}
                {defaultPortion ? (
                  <div className="text-[11px] text-amber-300/90 bg-amber-950/40 p-2.5 rounded-xl border border-amber-800/30 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                      <span>
                        Featured Hero Price: <strong>{defaultPortion.weight}</strong> &bull; {currencySymbol}{' '}
                        {defaultPortion.price}
                        {defaultPortion.discount ? ` (${defaultPortion.discount}% OFF)` : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleDeselectHeroPortion}
                      className="text-[10px] font-semibold text-neutral-300 hover:text-amber-300 bg-neutral-900 hover:bg-neutral-800 px-2 py-1 rounded border border-neutral-700 transition-colors shrink-0"
                    >
                      ✕ Deselect Hero Price
                    </button>
                  </div>
                ) : (
                  <div className="text-[11px] text-neutral-400 bg-neutral-950 p-2.5 rounded-xl border border-neutral-800 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-neutral-600 shrink-0" />
                      <span>
                        Hero Price: <strong className="text-neutral-200">Deselected</strong> &bull; Digital Signage will display the full price range overview across all sizes
                      </span>
                    </div>
                    <span className="text-[10px] text-amber-400/80 shrink-0">Click any star to set as Hero Price</span>
                  </div>
                )}
              </div>
            ) : (
              /* SINGLE NET WEIGHT / STANDARD PRICE FORM */
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 bg-neutral-900 rounded-xl border border-neutral-800">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Net Weight / Pack Size
                  </label>
                  <input
                    type="text"
                    value={singleNetWeight}
                    onChange={(e) => setSingleNetWeight(e.target.value)}
                    placeholder="e.g. 500g Pack or 1kg"
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Price ({currencySymbol}) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={singlePrice}
                    onChange={(e) => setSinglePrice(Number(e.target.value))}
                    placeholder="850"
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-amber-400 font-mono font-bold text-sm focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Discount (% OFF)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={singleDiscount === null ? '' : singleDiscount}
                    onChange={(e) =>
                      setSingleDiscount(e.target.value === '' ? null : Number(e.target.value))
                    }
                    placeholder="e.g. 10 for 10% OFF"
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Active on Digital Signage & Media */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Active Toggle */}
            <div className="flex items-center justify-between p-3 bg-neutral-950 rounded-xl border border-neutral-800">
              <div>
                <span className="text-xs font-bold text-white block">Active on Signage</span>
                <span className="text-[11px] text-neutral-400">Show in 10s digital display rotation</span>
              </div>
              <button
                type="button"
                onClick={() => setIsActive(!isActive)}
                className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                  isActive ? 'bg-emerald-500' : 'bg-neutral-800'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    isActive ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Image Upload / Link */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Product Image URL / Supabase Storage Upload
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="flex-1 px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-500 font-mono truncate"
                />
                <label className="px-3.5 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold rounded-xl cursor-pointer flex items-center gap-1.5 transition-colors shrink-0">
                  <Upload className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isUploading ? 'Uploading...' : 'Upload File'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={isUploading}
                  />
                </label>
              </div>

              {/* Image Preview Thumbnail */}
              {imageUrl && (
                <div className="mt-2 flex items-center gap-3 p-2 bg-neutral-950 rounded-xl border border-neutral-800">
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-16 h-12 rounded-lg object-cover bg-neutral-900 border border-neutral-700"
                  />
                  <div className="text-xs text-neutral-400">
                    <span className="text-emerald-400 font-medium block">Preview Ready</span>
                    <span className="text-[10px] text-neutral-500 truncate max-w-sm block">
                      {imageUrl}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isUploading}
              className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-bold text-xs rounded-xl transition-all shadow-lg shadow-amber-500/20 flex items-center gap-1.5 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Saving...</span>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>{productToEdit ? 'Save Product & Portions' : 'Add Product with Portions'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

