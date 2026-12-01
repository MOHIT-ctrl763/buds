import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import {
  heroExact,
  cardBudsPro,
  cardAirPro,
  cardNeo,
  cardGamex,
} from '../data/products';

const QUICK_CATEGORIES = [
  { label: 'Best Deals', img: heroExact, to: '/products' },
  { label: 'Buds Pro', img: cardBudsPro, to: '/product/Aud-buds-pro' },
  { label: 'Air Pro', img: cardAirPro, to: '/product/Aud-air-pro' },
  { label: 'Everyday', img: cardNeo, to: '/product/Aud-neo' },
  { label: 'Esports', img: cardGamex, to: '/product/Aud-gamex' },
];

const SLIDES = [
  {
    id: 'slide-1',
    eyebrow: 'SEASON’S BIGGEST AUDIO DROP',
    title: 'UP TO 45% OFF',
    subtitle: 'ON ALL Aud SIGNATURE SERIES',
    ctaText: 'SHOP NOW',
    ctaLink: '/products',
    badge: 'Aud20 • EXTRA 20% OFF',
    bgClass: 'bg-gradient-to-r from-[#b91c1c] via-[#dc2626] to-[#991b1b]',
    watermark: 'Aud',
    image: heroExact,
    imageAlt: 'Aud Signature Earbuds Case',
  },
  {
    id: 'slide-2',
    eyebrow: 'MASTER STUDIO EDITION',
    title: 'Aud BUDS PRO',
    subtitle: '12.5mm Titanium • 38dB ANC • 48H Battery',
    ctaText: 'SHOP NOW',
    ctaLink: '/product/Aud-buds-pro',
    badge: '₹1,999 • BEST SELLER',
    bgClass: 'bg-gradient-to-r from-[#111113] via-[#1f1f24] to-[#111113]',
    watermark: 'BUDS PRO',
    image: cardBudsPro,
    imageAlt: 'Aud Buds Pro',
  },
  {
    id: 'slide-3',
    eyebrow: 'HAUTE OBSIDIAN EDITION',
    title: 'Aud AIR PRO',
    subtitle: '44dB Silence • Hi-Res LDAC • 52H Qi',
    ctaText: 'SHOP NOW',
    ctaLink: '/product/Aud-air-pro',
    badge: '₹2,499 • EXECUTIVE LUXE',
    bgClass: 'bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0f172a]',
    watermark: 'AIR PRO',
    image: cardAirPro,
    imageAlt: 'Aud Air Pro',
  },
  {
    id: 'slide-4',
    eyebrow: 'CHROMA ESPORTS EDITION',
    title: 'Aud GAMEX',
    subtitle: '24ms Low Latency • 360° Spatial • RGB',
    ctaText: 'SHOP NOW',
    ctaLink: '/product/Aud-gamex',
    badge: '₹2,999 • 24MS ESPORTS',
    bgClass: 'bg-gradient-to-r from-[#052e16] via-[#14532d] to-[#052e16]',
    watermark: 'GAMEX',
    image: cardGamex,
    imageAlt: 'Aud GameX',
  },
  {
    id: 'slide-5',
    eyebrow: 'PURE PEARL EVERYDAY',
    title: 'Aud NEO',
    subtitle: '3.4g Featherweight • Deep Bass • 40H',
    ctaText: 'BUY NOW',
    ctaLink: '/product/Aud-neo',
    badge: '₹1,499 • 40% OFF',
    bgClass: 'bg-gradient-to-r from-[#27272a] via-[#3f3f46] to-[#18181b]',
    watermark: 'NEO',
    image: cardNeo,
    imageAlt: 'Aud Neo',
  },
];

const HeroCarousel = () => {
  const navigate = useNavigate();
  const settings = useSettings();
  const [slides, setSlides] = useState(() => {
    const cached = api.getCached('/carousel')?.data;
    return Array.isArray(cached) && cached.length > 0
      ? cached.map((s) => ({ ...s, id: s._id || s.id }))
      : [];
  });
  const [carouselLoaded, setCarouselLoaded] = useState(() => {
    const cached = api.getCached('/carousel')?.data;
    return Array.isArray(cached) && cached.length > 0;
  });
  const [liveProducts, setLiveProducts] = useState(() => {
    const cached = api.getCached('/products')?.data;
    return Array.isArray(cached) ? cached : [];
  });
  const [current, setCurrent] = useState(0);
  const touchStartX = useRef(null);

  useEffect(() => {
    const applySlides = (list) => {
      if (Array.isArray(list) && list.length > 0) {
        const activeSlides = list.map((s) => ({ ...s, id: s._id || s.id }));
        setSlides(activeSlides);
        activeSlides.forEach((s) => {
          if (s.image) {
            const pre = new Image();
            pre.src = s.image;
          }
        });
      }
    };

    const unsubCarousel = api.subscribe('/carousel', (res) => {
      applySlides(res?.data);
      setCarouselLoaded(true);
    });
    const unsubProducts = api.subscribe('/products', (res) => {
      if (Array.isArray(res?.data)) setLiveProducts(res.data);
    });

    api
      .getCarousel()
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          applySlides(res.data);
        } else {
          setSlides(SLIDES);
        }
      })
      .catch(() => {
        setSlides((prev) => (prev.length > 0 ? prev : SLIDES));
      })
      .finally(() => {
        setCarouselLoaded(true);
      });

    api
      .getProducts()
      .then((res) => {
        if (Array.isArray(res.data)) {
          setLiveProducts(res.data);
        }
      })
      .catch(() => {});

    return () => {
      unsubCarousel();
      unsubProducts();
    };
  }, []);

  const storyItems =
    Array.isArray(settings?.storyCategories) && settings.storyCategories.length > 0
      ? settings.storyCategories
      : liveProducts.length > 0
      ? [
          {
            label: 'Best Deals',
            image: liveProducts[0]?.images?.[0] || liveProducts[0]?.image || heroExact,
            link: '/products',
          },
          ...liveProducts.slice(0, 4).map((p) => ({
            label: p.name,
            image: p.images?.[0] || p.image || cardBudsPro,
            link: `/product/${p.id}`,
          })),
        ]
      : QUICK_CATEGORIES.map((c) => ({ label: c.label, image: c.img, link: '/products' }));

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(nextSlide, 3000);
    return () => clearInterval(timer);
  }, [nextSlide, slides.length]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 40) nextSlide();
    else if (diff < -40) prevSlide();
    touchStartX.current = null;
  };

  return (
    <section className="relative w-full pt-[88px] sm:pt-[90px] bg-[#f6f6f7] select-none">
      {/* Mobile Quick Category Story Strip (Super Admin managed, fallback to live products) */}
      <div className="md:hidden px-3 pt-2 pb-4 flex items-center gap-3 overflow-x-auto no-scrollbar">
        {storyItems.map((cat, idx) => (
          <Link
            key={`${cat.label}-${idx}`}
            to={cat.link || '/products'}
            className="flex flex-col items-center gap-1.5 shrink-0 w-[68px]"
          >
            <div className="w-14 h-14 rounded-2xl bg-white border border-zinc-200 flex items-center justify-center shadow-xs overflow-hidden">
              <img src={cat.image} alt={cat.label} className="w-full h-full object-cover" />
            </div>
            <span className="text-[10px] font-semibold text-zinc-700 text-center leading-tight line-clamp-1">
              {cat.label}
            </span>
          </Link>
        ))}
      </div>

      {/* Slides Track — Adapts to banner aspect ratio so zero text cuts & zero empty space */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative mx-3 md:mx-0 rounded-2xl md:rounded-none overflow-hidden shadow-md md:shadow-none bg-[#111113]"
      >
        {!carouselLoaded && slides.length === 0 ? (
          <div className="w-full aspect-[16/9] sm:aspect-[21/9] bg-zinc-200 animate-pulse" />
        ) : slides.map((slide, idx) => {
          const isActive = idx === current;
          return (
            <div
              key={slide.id}
              onClick={() => navigate(slide.ctaLink || '/products')}
              role="link"
              tabIndex={isActive ? 0 : -1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') navigate(slide.ctaLink || '/products');
              }}
              className={`w-full transition-opacity duration-500 ease-out cursor-pointer ${
                isActive
                  ? 'relative opacity-100 z-10'
                  : 'absolute inset-0 opacity-0 pointer-events-none z-0'
              } ${slide.isFullBanner ? '' : `${slide.bgClass} text-white flex items-center h-[220px] sm:h-[440px] lg:h-[82vh]`}`}
            >
              {slide.isFullBanner ? (
                <>
                  <img
                    src={slide.image}
                    alt={slide.title || slide.imageAlt || 'Aud Banner'}
                    loading="eager"
                    decoding="async"
                    fetchPriority={idx === 0 ? 'high' : 'auto'}
                    className="w-full h-auto max-h-[85vh] object-cover object-center block"
                  />
                  {(slide.title || slide.subtitle) ? (
                    <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent flex items-center">
                      <div className="max-w-[1240px] w-full mx-auto px-5 sm:px-14">
                        <div className="max-w-xl text-left">
                          {slide.eyebrow && (
                            <span className="inline-block text-[9px] sm:text-xs font-bold tracking-[0.2em] uppercase text-white/85 mb-1.5">
                              {slide.eyebrow}
                            </span>
                          )}
                          {slide.title && (
                            <h2 className="text-xl sm:text-5xl lg:text-[56px] font-bold tracking-tight leading-[1.08] font-display mb-1.5 sm:mb-3 uppercase">
                              {slide.title}
                            </h2>
                          )}
                          {slide.subtitle && (
                            <p className="text-[11px] sm:text-base text-white/90 font-medium max-w-md mb-3 sm:mb-6 line-clamp-2">
                              {slide.subtitle}
                            </p>
                          )}
                          {slide.ctaText && (
                            <Link
                              to={slide.ctaLink || '/products'}
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 sm:gap-2 px-4 py-2 sm:px-7 sm:py-3.5 rounded-lg sm:rounded-xl bg-white text-[#111113] hover:bg-zinc-100 text-[10px] sm:text-sm font-bold tracking-wider uppercase shadow-lg transition-transform active:scale-95"
                            >
                              <span>{slide.ctaText}</span>
                              <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    slide.ctaText && (
                      <Link
                        to={slide.ctaLink || '/products'}
                        onClick={(e) => e.stopPropagation()}
                        className="absolute bottom-3 right-3 sm:bottom-8 sm:right-10 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-6 sm:py-3 rounded-lg sm:rounded-xl bg-white/95 hover:bg-white text-[#111113] text-[10px] sm:text-xs font-bold tracking-wider uppercase shadow-lg backdrop-blur-sm transition-transform active:scale-95"
                      >
                        <span>{slide.ctaText}</span>
                        <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
                      </Link>
                    )
                  )}
                </>
              ) : (
                <>
                  {/* Watermark */}
                  <div className="absolute inset-0 flex items-center justify-end pr-4 sm:pr-8 pointer-events-none opacity-[0.07]">
                    <span className="text-[64px] sm:text-[160px] lg:text-[220px] font-black tracking-tighter uppercase leading-none">
                      {slide.watermark}
                    </span>
                  </div>

                  {slide.badge && (
                    <div className="hidden sm:flex absolute top-3 right-6 items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[10px] font-bold tracking-[0.2em] uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      <span>{slide.badge}</span>
                    </div>
                  )}

                  {/* Side-by-side even on mobile */}
                  <div className="max-w-[1240px] w-full mx-auto px-4 sm:px-14 grid grid-cols-12 items-center gap-2 sm:gap-6 relative z-10">
                    {/* Left Content */}
                    <div className="col-span-7 md:col-span-6 text-left">
                      <span className="inline-block text-[8.5px] sm:text-xs font-bold tracking-[0.18em] sm:tracking-[0.24em] uppercase text-white/85 mb-1 sm:mb-2">
                        {slide.eyebrow}
                      </span>
                      <h2 className="text-xl sm:text-5xl lg:text-[58px] font-black tracking-tight leading-[1.05] font-display mb-1.5 sm:mb-3">
                        {slide.title}
                      </h2>
                      <p className="text-[10px] sm:text-base text-white/85 font-medium max-w-md mb-3 sm:mb-6 line-clamp-2">
                        {slide.subtitle}
                      </p>
                      <Link
                        to={slide.ctaLink || '/products'}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-2 sm:px-7 sm:py-3.5 rounded-lg sm:rounded-xl bg-white text-[#111113] hover:bg-zinc-100 text-[10px] sm:text-sm font-black tracking-wider uppercase shadow-lg transition-transform active:scale-95"
                      >
                        <span>{slide.ctaText}</span>
                        <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
                      </Link>
                    </div>

                    {/* Right Product Image */}
                    <div className="col-span-5 md:col-span-6 flex items-center justify-center">
                      <img
                        src={slide.image}
                        alt={slide.imageAlt}
                        className="max-h-[150px] sm:max-h-[320px] lg:max-h-[500px] w-auto object-contain drop-shadow-[0_18px_32px_rgba(0,0,0,0.55)] transition-transform duration-500 hover:scale-105"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          );
        })}

        {/* Left / Right Arrows (hidden on tiny screens since swipe works, visible sm+) */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/65 hover:bg-black text-white items-center justify-center backdrop-blur-sm transition-colors cursor-pointer shadow-lg"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/65 hover:bg-black text-white items-center justify-center backdrop-blur-sm transition-colors cursor-pointer shadow-lg"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bottom Pill Dots */}
        <div className="absolute bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1 rounded-full bg-black/45 backdrop-blur-md">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setCurrent(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-1.5 sm:h-2 rounded-full transition-all cursor-pointer ${
                current === idx ? 'w-5 sm:w-7 bg-white' : 'w-1.5 sm:w-2 bg-white/45 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroCarousel;
