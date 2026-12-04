import React from 'react';
import { Flame, Sparkles, Tag, CheckCircle2, Scale, ShoppingBag, Star } from 'lucide-react';
import { Product, ProductPortion, ShopSettings } from '../../types';
import { QRCodeView } from './QRCodeView';

interface ProductCardProps {
  product: Product;
  settings: ShopSettings;
  isActiveHero?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  settings,
  isActiveHero = true,
}) => {
  const currency = settings.currency_symbol || '₨';

  // Extract portions list or generate default single tier if missing
  const portions: ProductPortion[] =
    product.portions && product.portions.length > 0
      ? product.portions
      : [
          {
            id: 'default',
            weight: product.net_weight || '500g Pack',
            price: product.current_price,
            discount: product.discount || null,
            is_default: true,
          },
        ];

  // Check if portions are active for this specific product
  const isPortionsEnabled =
    product.enable_portions !== false &&
    portions.length > 1;

  // Hero portion is configured by the admin in the CMS (is_default: true)
  // If the admin deselected the hero price, heroPortion will be undefined
  const heroPortion = isPortionsEnabled ? portions.find((p) => p.is_default) : null;
  const hasHeroPortion = Boolean(heroPortion);

  const packagingText =
    settings.packaging_disclaimer_text ||
    '* Hygienic food-grade packaging included • Colombo Outlet Counter';

  // Compute portion prices for range calculation
  const portionPriceSummaries = portions.map((p) => {
    const itemDiscount = p.discount ?? (p.is_default ? product.discount : null);
    const hasItemDiscount = itemDiscount !== null && itemDiscount !== undefined && itemDiscount > 0;
    const finalPrice = hasItemDiscount
      ? Math.round(p.price * (1 - (itemDiscount || 0) / 100))
      : p.price;
    return {
      originalPrice: p.price,
      finalPrice,
      discount: itemDiscount,
    };
  });

  const minFinalPrice = Math.min(...portionPriceSummaries.map((p) => p.finalPrice));
  const maxFinalPrice = Math.max(...portionPriceSummaries.map((p) => p.finalPrice));
  const minOriginalPrice = Math.min(...portionPriceSummaries.map((p) => p.originalPrice));
  const maxOriginalPrice = Math.max(...portionPriceSummaries.map((p) => p.originalPrice));

  let displayedFinalPrice: string;
  let displayedOriginalPrice: string | null = null;
  let hasActiveDiscount = false;

  if (hasHeroPortion && heroPortion) {
    const selDiscount = heroPortion.discount ?? (heroPortion.is_default ? product.discount : null);
    hasActiveDiscount = selDiscount !== null && selDiscount !== undefined && selDiscount > 0;
    const finalPrice = hasActiveDiscount
      ? Math.round(heroPortion.price * (1 - (selDiscount || 0) / 100))
      : heroPortion.price;
    displayedFinalPrice = `${currency} ${finalPrice.toLocaleString()}`;
    if (hasActiveDiscount) {
      displayedOriginalPrice = `${currency} ${heroPortion.price.toLocaleString()}`;
    }
  } else if (isPortionsEnabled) {
    // Admin deselected hero price: Show full price range from min to max
    if (minFinalPrice === maxFinalPrice) {
      displayedFinalPrice = `${currency} ${minFinalPrice.toLocaleString()}`;
    } else {
      displayedFinalPrice = `${currency} ${minFinalPrice.toLocaleString()} – ${currency} ${maxFinalPrice.toLocaleString()}`;
    }
    if (minOriginalPrice !== minFinalPrice || maxOriginalPrice !== maxFinalPrice) {
      displayedOriginalPrice = `${currency} ${minOriginalPrice.toLocaleString()} – ${currency} ${maxOriginalPrice.toLocaleString()}`;
      hasActiveDiscount = true;
    }
  } else {
    // Single price mode
    const prodDiscount = product.discount;
    hasActiveDiscount = prodDiscount !== null && prodDiscount !== undefined && prodDiscount > 0;
    const finalPrice = hasActiveDiscount
      ? Math.round(product.current_price * (1 - (prodDiscount || 0) / 100))
      : product.current_price;
    displayedFinalPrice = `${currency} ${finalPrice.toLocaleString()}`;
    if (hasActiveDiscount) {
      displayedOriginalPrice = `${currency} ${product.current_price.toLocaleString()}`;
    }
  }

  // Overall discount badge calculation
  const maxDiscountInPortions = Math.max(
    ...portionPriceSummaries.map((p) => p.discount || 0),
    product.discount || 0
  );
  const activeDiscountValue = hasHeroPortion && heroPortion
    ? (heroPortion.discount ?? (heroPortion.is_default ? product.discount : null))
    : (product.discount || (maxDiscountInPortions > 0 ? maxDiscountInPortions : null));
  const showDiscountBadge = activeDiscountValue !== null && activeDiscountValue !== undefined && activeDiscountValue > 0;

  // WhatsApp order link
  const whatsAppOrderText = hasHeroPortion && heroPortion
    ? `Hello JJ Mills Colombo! I would like to order: ${product.name} [${heroPortion.weight}] (${displayedFinalPrice})`
    : `Hello JJ Mills Colombo! I would like to order: ${product.name} (${displayedFinalPrice})`;

  const whatsAppUrl = `https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(whatsAppOrderText)}`;

  return (
    <div
      className={`relative w-full h-full rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-800 shadow-2xl flex flex-col ${
        isActiveHero ? 'ring-1 ring-amber-500/30' : ''
      }`}
    >
      {/* Background Subtle Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/60 to-transparent z-10 pointer-events-none" />

      {/* Main Grid: Left is rich food photography, Right is typography & multi-weight pricing matrix */}
      <div className="relative z-20 grid grid-cols-12 h-full">
        {/* Left Col: High-Res Food Photography */}
        <div className="col-span-5 relative h-full overflow-hidden bg-neutral-950 flex flex-col">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
            loading="eager"
            referrerPolicy="no-referrer"
          />

          {/* Category Chip */}
          <div className="absolute top-4 left-4 z-20">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-neutral-950/85 backdrop-blur-md border border-amber-500/40 text-amber-300 text-xs font-bold uppercase tracking-wider shadow-lg">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              {product.category}
            </span>
          </div>

          {/* Overall Discount Ribbon */}
          {showDiscountBadge && (
            <div className="absolute top-4 right-4 z-20">
              <span className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-rose-600/90 backdrop-blur-md text-white text-xs font-black uppercase tracking-wider shadow-xl animate-pulse">
                <Tag className="w-3.5 h-3.5" />
                {hasHeroPortion ? `${activeDiscountValue}% OFF` : `SAVE UP TO ${activeDiscountValue}%`}
              </span>
            </div>
          )}

          {/* Portions count banner / Net weight info */}
          <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between">
            {isPortionsEnabled ? (
              <span className="px-3 py-1.5 rounded-lg bg-neutral-950/90 backdrop-blur-md text-neutral-300 text-xs font-semibold border border-neutral-700/60 shadow-lg flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-amber-400" />
                <span>{portions.length} Net Weight Options</span>
              </span>
            ) : product.net_weight ? (
              <span className="px-3 py-1.5 rounded-lg bg-neutral-950/90 backdrop-blur-md text-neutral-300 text-xs font-semibold border border-neutral-700/60 shadow-lg flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-amber-400" />
                <span>Pack: {product.net_weight}</span>
              </span>
            ) : (
              <span className="px-3 py-1.5 rounded-lg bg-neutral-950/90 backdrop-blur-md text-neutral-300 text-xs font-semibold border border-neutral-700/60 shadow-lg flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Premium Quality</span>
              </span>
            )}
            <span className="px-2.5 py-1 rounded-md bg-amber-950/80 text-amber-300 text-[11px] font-bold border border-amber-800/60">
              Fresh Milled
            </span>
          </div>
        </div>

        {/* Right Col: High-Impact Details & Multi-Portion Price Matrix */}
        <div className="col-span-7 p-5 lg:p-7 flex flex-col justify-between h-full bg-gradient-to-br from-neutral-900/95 via-neutral-900/95 to-neutral-950 overflow-hidden">
          {/* Top Section: Badges, Title, Description */}
          <div>
            {/* Spice Level & Quality Guarantee */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1 text-amber-500">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 mr-1.5">
                  Spice Heat:
                </span>
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Flame
                    key={idx}
                    className={`w-4 h-4 ${
                      idx < (product.spice_level || 3)
                        ? 'text-amber-500 fill-amber-500'
                        : 'text-neutral-700'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1 text-xs text-emerald-400 font-semibold bg-emerald-950/50 px-2.5 py-1 rounded-md border border-emerald-800/40">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>100% Pure Ceylon Spices</span>
              </div>
            </div>

            {/* Product Name (Distance-Optimized Display) */}
            <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-tight mb-1.5">
              {product.name}
            </h2>

            {/* Product Description */}
            <p className={`text-neutral-300 text-xs lg:text-sm leading-snug ${isPortionsEnabled ? 'line-clamp-2 mb-3' : 'line-clamp-4 mb-4'}`}>
              {product.description}
            </p>

            {/* MULTIPLE NET WEIGHT / PORTION PRICING MATRIX */}
            {isPortionsEnabled && (
              <div className="mb-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Scale className="w-3.5 h-3.5 text-amber-400" />
                    <span>Available Net Weights & Prices</span>
                  </span>
                  <span className="text-[11px] text-neutral-400">
                    Fresh counter packaging
                  </span>
                </div>

                {/* 5-Column Display Portion Cards Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                  {portions.map((portion, idx) => {
                    const isHero = Boolean(portion.is_default);
                    const itemDiscount = portion.discount ?? (portion.is_default ? product.discount : null);
                    const hasItemDiscount = itemDiscount && itemDiscount > 0;
                    const finalPortionPrice = hasItemDiscount
                      ? Math.round(portion.price * (1 - (itemDiscount || 0) / 100))
                      : portion.price;

                    return (
                      <div
                        key={portion.id || idx}
                        className={`relative flex flex-col p-2.5 rounded-xl text-left border ${
                          isHero
                            ? 'bg-amber-950/50 border-amber-500 shadow-md shadow-amber-500/20 ring-1 ring-amber-400/80'
                            : 'bg-neutral-950/80 border-neutral-800'
                        }`}
                      >
                        {/* Portion Weight / Size */}
                        <span className="text-[11px] font-bold text-neutral-300 truncate block">
                          {portion.weight}
                        </span>

                        {/* Portion Price */}
                        <div className="mt-1 flex items-baseline gap-1">
                          <span
                            className={`text-sm lg:text-base font-black font-mono tracking-tight ${
                              isHero ? 'text-amber-400' : 'text-white'
                            }`}
                          >
                            {currency} {finalPortionPrice.toLocaleString()}
                          </span>
                        </div>

                        {/* Strikethrough if discounted */}
                        {hasItemDiscount && (
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-neutral-500 line-through font-mono">
                              {currency} {portion.price}
                            </span>
                            <span className="text-[9px] font-bold text-rose-400">
                              -{itemDiscount}%
                            </span>
                          </div>
                        )}

                        {/* Featured Badge */}
                        {isHero && (
                          <div className="absolute top-1.5 right-1.5 flex items-center gap-0.5 px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold uppercase border border-amber-500/40">
                            <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                            <span>Hero</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Row: Large Hero Selected Price + Instant WhatsApp QR Ordering */}
          <div className="flex items-end justify-between pt-3 border-t border-neutral-800/80 gap-4">
            {/* Price Box */}
            <div className="flex flex-col">
              {/* Pack Size / Hero Status */}
              <div className="flex items-center gap-2">
                {hasHeroPortion && heroPortion ? (
                  <>
                    <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">
                      Featured Pack:
                    </span>
                    <span className="text-xs font-black text-amber-300 bg-amber-950/60 px-2.5 py-0.5 rounded border border-amber-800/40">
                      {heroPortion.weight}
                    </span>
                  </>
                ) : isPortionsEnabled ? (
                  <>
                    <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">
                      Pack Sizes:
                    </span>
                    <span className="text-xs font-bold text-amber-400 bg-neutral-950 px-2.5 py-0.5 rounded border border-neutral-800">
                      {portions.length} Options Available
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">
                      Pack Size:
                    </span>
                    <span className="text-xs font-black text-amber-300 bg-amber-950/60 px-2.5 py-0.5 rounded border border-amber-800/40">
                      {product.net_weight || 'Standard Pack'}
                    </span>
                  </>
                )}
              </div>

              {/* Big Price Display */}
              <div className="flex items-baseline gap-3 mt-1">
                <span className="text-3xl lg:text-4xl font-black text-amber-400 font-sans tracking-tight">
                  {displayedFinalPrice}
                </span>
                {displayedOriginalPrice && (
                  <span className="text-base lg:text-xl text-neutral-500 line-through font-medium">
                    {displayedOriginalPrice}
                  </span>
                )}
              </div>

              {/* Packaging / Location Disclaimer Note */}
              <span className="text-[11px] text-neutral-400">
                {packagingText}
              </span>
            </div>

            {/* WhatsApp QR Code for Instant Ordering */}
            <div className="shrink-0 flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-white uppercase tracking-wider flex items-center justify-end gap-1">
                  <ShoppingBag className="w-3 h-3 text-amber-400" />
                  <span>Order at Counter</span>
                </p>
                <p className="text-[11px] text-amber-400 font-medium">
                  Scan WhatsApp Direct
                </p>
                <p className="text-[10px] text-neutral-400 font-mono mt-0.5">
                  +{settings.whatsapp_number}
                </p>
              </div>
              <QRCodeView url={whatsAppUrl} size={84} label="Scan to Order" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

