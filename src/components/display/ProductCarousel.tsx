import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Play, Pause, Grid, Layers, Sparkles } from 'lucide-react';
import { Product, ShopSettings } from '../../types';
import { ProductCard } from './ProductCard';

interface ProductCarouselProps {
  products: Product[];
  settings: ShopSettings;
  rotationInterval?: number; // default 10 seconds (10000ms)
}

export const ProductCarousel: React.FC<ProductCarouselProps> = ({
  products,
  settings,
  rotationInterval = 10000,
}) => {
  const activeProducts = products.filter((p) => p.is_active);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'single' | 'grid'>('single');

  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  // Handle auto-rotation & progress bar
  useEffect(() => {
    if (activeProducts.length <= 1 || isPaused || viewMode === 'grid') {
      setProgress(0);
      return;
    }

    startTimeRef.current = Date.now();
    const updateProgress = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min(100, (elapsed / rotationInterval) * 100);
      setProgress(pct);

      if (elapsed >= rotationInterval) {
        setCurrentIndex((prev) => (prev + 1) % activeProducts.length);
        startTimeRef.current = Date.now();
        setProgress(0);
      }
    };

    const interval = setInterval(updateProgress, 100);
    return () => clearInterval(interval);
  }, [currentIndex, activeProducts.length, isPaused, rotationInterval, viewMode]);

  const handleNext = () => {
    if (activeProducts.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % activeProducts.length);
    startTimeRef.current = Date.now();
    setProgress(0);
  };

  const handlePrev = () => {
    if (activeProducts.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + activeProducts.length) % activeProducts.length);
    startTimeRef.current = Date.now();
    setProgress(0);
  };

  const currentProduct = activeProducts[currentIndex] || activeProducts[0];

  if (activeProducts.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
        <div className="p-4 rounded-full bg-neutral-900 border border-neutral-800 mb-4">
          <Sparkles className="w-8 h-8 text-amber-500" />
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">No Active Products on Display</h3>
        <p className="text-neutral-400 max-w-md text-sm">
          Please log into the JJ Mills CMS Admin Dashboard to activate or add curry items to the digital display.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 relative flex flex-col overflow-hidden px-6 py-4">
      {/* Top Carousel Navigation & Progress Bar */}
      <div className="flex items-center justify-between mb-3 z-30">
        {/* Category & Item Counter */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-neutral-900/90 px-3 py-1 rounded-full border border-neutral-800 text-xs font-semibold text-neutral-300">
            <span className="text-amber-400 font-bold">Item {currentIndex + 1}</span>
            <span className="text-neutral-500">of</span>
            <span className="text-white">{activeProducts.length}</span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-xs text-neutral-400">
            <span>Rotating every {rotationInterval / 1000}s</span>
          </div>
        </div>

        {/* Controls: Pause/Play, Prev, Next, View Switcher */}
        <div className="flex items-center gap-2">
          {/* View Mode Switcher */}
          <div className="flex items-center bg-neutral-900 p-1 rounded-lg border border-neutral-800">
            <button
              onClick={() => setViewMode('single')}
              className={`p-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'single'
                  ? 'bg-amber-500 text-neutral-950 font-bold'
                  : 'text-neutral-400 hover:text-white'
              }`}
              title="Spotlight Single Slide View"
            >
              <Layers className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'grid'
                  ? 'bg-amber-500 text-neutral-950 font-bold'
                  : 'text-neutral-400 hover:text-white'
              }`}
              title="All Items Grid View"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
          </div>

          {viewMode === 'single' && (
            <>
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white transition-colors"
                title={isPaused ? 'Resume Auto-rotation' : 'Pause Auto-rotation'}
              >
                {isPaused ? <Play className="w-4 h-4 text-amber-400" /> : <Pause className="w-4 h-4" />}
              </button>

              <button
                onClick={handlePrev}
                className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white transition-colors"
                title="Previous Product"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                onClick={handleNext}
                className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white transition-colors"
                title="Next Product"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* 10-Second Progress Line Indicator */}
      {viewMode === 'single' && (
        <div className="w-full bg-neutral-900 h-1 rounded-full mb-3 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-amber-300 transition-all ease-linear"
            style={{ width: `${progress}%`, transitionDuration: '100ms' }}
          />
        </div>
      )}

      {/* Main Display Area */}
      <div className="flex-1 relative flex items-center justify-center min-h-0">
        {viewMode === 'single' ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentProduct.id}
              initial={{ opacity: 0, scale: 0.98, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.98, x: -20 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="w-full h-full"
            >
              <ProductCard product={currentProduct} settings={settings} isActiveHero={true} />
            </motion.div>
          </AnimatePresence>
        ) : (
          /* Multi-item Grid View */
          <div className="w-full h-full overflow-y-auto pr-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeProducts.map((prod) => {
              const portionList = prod.portions && prod.portions.length > 0 ? prod.portions : null;
              const minPrice = portionList
                ? Math.min(...portionList.map((p) => p.price))
                : prod.current_price;
              const maxPrice = portionList
                ? Math.max(...portionList.map((p) => p.price))
                : prod.current_price;

              return (
                <div
                  key={prod.id}
                  className="bg-neutral-900 rounded-xl border border-neutral-800 overflow-hidden flex flex-col p-3 shadow-lg hover:border-amber-500/50 transition-colors"
                >
                  <div className="h-32 w-full rounded-lg overflow-hidden relative mb-2 bg-neutral-950">
                    <img
                      src={prod.image_url}
                      alt={prod.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    {prod.discount && (
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-rose-600 text-white font-bold text-[10px]">
                        {prod.discount}% OFF
                      </span>
                    )}
                    {portionList && (
                      <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-neutral-950/90 text-amber-300 font-bold text-[10px] border border-neutral-700">
                        {portionList.length} Weight Sizes
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-white truncate mb-1">{prod.name}</h4>
                  
                  {/* Portions preview chips */}
                  {portionList && (
                    <div className="flex flex-wrap gap-1 my-1.5">
                      {portionList.slice(0, 5).map((por, idx) => (
                        <span
                          key={por.id || idx}
                          className="text-[10px] px-1.5 py-0.5 bg-neutral-950 border border-neutral-800 rounded text-neutral-300"
                        >
                          {por.weight}: {settings.currency_symbol}
                          {por.price}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-baseline justify-between mt-auto pt-2 border-t border-neutral-800">
                    <div>
                      <span className="text-[10px] text-neutral-400 block uppercase">
                        {portionList && portionList.length > 1 ? 'From' : 'Price'}
                      </span>
                      <span className="text-base font-black text-amber-400 font-mono">
                        {settings.currency_symbol} {minPrice.toLocaleString()}
                        {portionList && portionList.length > 1 ? ` - ${maxPrice.toLocaleString()}` : ''}
                      </span>
                    </div>
                    <span className="text-[10px] text-neutral-400">{prod.category}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Thumbnail Bar for Quick Nav in Single Mode */}
      {viewMode === 'single' && activeProducts.length > 1 && (
        <div className="flex items-center justify-center gap-2 mt-3 z-30 overflow-x-auto py-1">
          {activeProducts.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => {
                setCurrentIndex(idx);
                startTimeRef.current = Date.now();
                setProgress(0);
              }}
              className={`h-2 rounded-full transition-all ${
                idx === currentIndex
                  ? 'w-8 bg-amber-400 shadow-md shadow-amber-500/30'
                  : 'w-2 bg-neutral-700 hover:bg-neutral-500'
              }`}
              title={`View ${p.name}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
