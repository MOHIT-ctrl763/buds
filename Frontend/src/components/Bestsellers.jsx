import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useCart } from '../context/CartContext';
import { ArrowRight, ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';

const mapBestsellers = (list) =>
  Array.isArray(list)
    ? list.slice(0, 4).map((p) => ({
        ...p,
        image: p.images?.[0] || p.image || '',
      }))
    : [];

const BestsellerCard = ({ product, index = 0, onAddToCart }) => {
  const [imgIdx, setImgIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);

  const imgs =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images.slice(0, 3)
      : product.image
      ? [product.image]
      : [];

  const totalImgs = imgs.length;

  useEffect(() => {
    if (totalImgs <= 1 || paused) return;
    let intervalId;
    const delayTimer = setTimeout(() => {
      intervalId = setInterval(() => {
        setImgIdx((prev) => (prev + 1) % totalImgs);
      }, 2800);
    }, index * 450);

    return () => {
      clearTimeout(delayTimer);
      if (intervalId) clearInterval(intervalId);
    };
  }, [totalImgs, paused, index]);

  const stepImg = (dir, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (totalImgs <= 1) return;
    setImgIdx((prev) => (prev + dir + totalImgs) % totalImgs);
  };

  const handleTouchStart = (e) => {
    setPaused(true);
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current !== null && totalImgs > 1) {
      const dx = touchStartX.current - e.changedTouches[0].clientX;
      if (Math.abs(dx) > 28) {
        stepImg(dx > 0 ? 1 : -1);
      }
    }
    touchStartX.current = null;
    setPaused(false);
  };

  const discountPct =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  return (
    <div className="luxury-card group relative rounded-2xl p-2.5 sm:p-4 flex flex-col justify-between">
      {product.badge && (
        <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-20 pointer-events-none">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold tracking-wide text-white shadow-sm ${product.badgeColor}`}
          >
            <span>{product.badgeIcon}</span>
            <span>{product.badge}</span>
          </span>
        </div>
      )}

      {/* Multi-Image Slider Box */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="group/img relative w-full aspect-[4/3] rounded-xl overflow-hidden mb-2.5 sm:mb-3.5 bg-[#121215] border border-zinc-200/80"
      >
        <Link to={`/product/${product.id}`} className="w-full h-full block overflow-hidden">
          <div
            className="flex w-full h-full transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${imgIdx * 100}%)` }}
          >
            {imgs.map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`${product.name} view ${i + 1}`}
                className="w-full h-full shrink-0 object-cover object-center transition-transform duration-500 group-hover/img:scale-105"
                loading={i === 0 ? 'eager' : 'lazy'}
              />
            ))}
          </div>
        </Link>

        {totalImgs > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => stepImg(-1, e)}
              aria-label="Previous product image"
              className="hidden sm:flex opacity-0 group-hover/img:opacity-100 absolute left-1.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-black/60 hover:bg-black text-white items-center justify-center backdrop-blur-xs transition-opacity cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => stepImg(1, e)}
              aria-label="Next product image"
              className="hidden sm:flex opacity-0 group-hover/img:opacity-100 absolute right-1.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-black/60 hover:bg-black text-white items-center justify-center backdrop-blur-xs transition-opacity cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Bottom Dots */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/45 backdrop-blur-xs">
              {imgs.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setImgIdx(i);
                  }}
                  aria-label={`View image ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    imgIdx === i ? 'w-3.5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="text-left px-0.5 sm:px-1 mb-3 sm:mb-4">
        <Link to={`/product/${product.id}`}>
          <h3 className="text-[13px] sm:text-base font-bold text-[#111113] hover:text-[#e11d1d] transition-colors leading-snug line-clamp-1">
            {product.name}
          </h3>
        </Link>

        <p className="text-[11px] sm:text-xs text-zinc-600 font-medium mt-0.5 sm:mt-1 mb-2 sm:mb-3 line-clamp-1">
          {product.tagline}
        </p>

        <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
          <span className="text-sm sm:text-lg font-extrabold text-[#111113] price-nums">
            ₹{Number(product.price || 0).toLocaleString('en-IN')}
          </span>
          {discountPct > 0 && (
            <>
              <span className="text-[10px] sm:text-xs text-zinc-500 line-through price-nums">
                ₹{Number(product.originalPrice).toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold text-emerald-700">
                {discountPct}% off
              </span>
            </>
          )}
        </div>
      </div>

      <button
        onClick={() => onAddToCart(product, 1)}
        className="w-full py-2 sm:py-2.5 px-2 sm:px-4 rounded-full bg-[#111113] text-white text-[10px] sm:text-xs font-bold tracking-wider uppercase hover:bg-[#27272a] flex items-center justify-center gap-1.5 sm:gap-2 transition-colors active:scale-95 cursor-pointer"
      >
        <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white shrink-0" />
        <span>Add to Cart</span>
      </button>
    </div>
  );
};

const Bestsellers = () => {
  const { addToCart } = useCart();
  const [products, setProducts] = useState(() =>
    mapBestsellers(api.getCached('/products')?.data)
  );

  useEffect(() => {
    const unsub = api.subscribe('/products', (res) => {
      if (Array.isArray(res?.data)) {
        setProducts(mapBestsellers(res.data));
      }
    });
    api
      .getProducts()
      .then((res) => {
        if (Array.isArray(res.data)) {
          setProducts(mapBestsellers(res.data));
        }
      })
      .catch(() => {});
    return unsub;
  }, []);

  return (
    <section id="bestsellers" className="pt-7 pb-10 sm:py-24 bg-[#f6f6f7] relative">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-6 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 mb-5 sm:mb-12 text-center sm:text-left">
          <div className="w-full sm:w-auto text-center sm:text-left">
            <div className="inline-flex items-center justify-center sm:justify-start gap-2 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e11d1d]" />
              <span className="text-[11px] font-bold tracking-[0.22em] text-zinc-500 uppercase">
                Our Bestsellers
              </span>
            </div>

            <h2 className="text-2xl sm:text-[34px] font-extrabold text-[#111113] tracking-[-0.025em] font-display">
              Discover Our Earbuds
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 mt-1 max-w-md">
              Precision-tuned wireless earbuds built for clarity, comfort, and daily reliability.
            </p>
          </div>

          <Link
            to="/products"
            className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-zinc-300 text-[#111113] text-xs font-bold tracking-wider uppercase hover:border-[#111113] transition-colors"
          >
            <span>View All Products</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* 2-Column Grid on Mobile (boAt style, no horizontal scroll), 4-Col Grid on Desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {products.map((product, index) => (
            <BestsellerCard
              key={product.id}
              product={product}
              index={index}
              onAddToCart={addToCart}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Bestsellers;
