import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useCart } from '../context/CartContext';
import { ArrowRight, ShoppingCart, Sparkles, Check } from 'lucide-react';

const Bestsellers = () => {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api
      .getProducts()
      .then((res) => {
        if (Array.isArray(res.data)) {
          setProducts(
            res.data.slice(0, 4).map((p) => ({
              ...p,
              image: p.images?.[0] || p.image || '',
            }))
          );
        }
      })
      .catch(() => setProducts([]));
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
          {products.map((product) => (
            <div
              key={product.id}
              className="luxury-card group relative rounded-2xl p-2.5 sm:p-4 flex flex-col justify-between"
            >
              {product.badge && (
                <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-20">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold tracking-wide text-white shadow-sm ${product.badgeColor}`}>
                    <span>{product.badgeIcon}</span>
                    <span>{product.badge}</span>
                  </span>
                </div>
              )}

              <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mb-2.5 sm:mb-3.5 bg-[#121215] border border-zinc-200/80 flex items-center justify-center p-2 sm:p-3">
                <Link to={`/product/${product.id}`} className="w-full h-full flex items-center justify-center">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </Link>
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
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                  {product.originalPrice > product.price && (
                    <>
                      <span className="text-[10px] sm:text-xs text-zinc-500 line-through price-nums">
                        ₹{product.originalPrice.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-bold text-emerald-700">
                        {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% off
                      </span>
                    </>
                  )}
                </div>
              </div>

              <button
                onClick={() => addToCart(product, 1)}
                className="w-full py-2 sm:py-2.5 px-2 sm:px-4 rounded-full bg-[#111113] text-white text-[10px] sm:text-xs font-bold tracking-wider uppercase hover:bg-[#27272a] flex items-center justify-center gap-1.5 sm:gap-2 transition-colors active:scale-95 cursor-pointer"
              >
                <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white shrink-0" />
                <span>Add to Cart</span>
              </button>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Bestsellers;
