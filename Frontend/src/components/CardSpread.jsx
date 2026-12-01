import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Layers, ChevronLeft, ChevronRight } from 'lucide-react';
import podFront from '../assets/images/pod-3d-front-aud.jpg';
import { api } from '../lib/api';

const SPRING_CONFIG = {
  type: 'spring',
  stiffness: 280,
  damping: 26,
  mass: 0.9,
};

function getCircularOffset(idx, activeIdx, total) {
  let diff = idx - activeIdx;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

const CardSpread = () => {
  const navigate = useNavigate();
  const stageRef = useRef(null);
  const touchStartX = useRef(null);

  const [isSpread, setIsSpread] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [activeMobileIdx, setActiveMobileIdx] = useState(0);
  const [stageWidth, setStageWidth] = useState(() =>
    typeof window !== 'undefined' ? Math.min(window.innerWidth - 40, 1180) : 1024
  );
  const mapDeck = (rawList) => {
    const list = Array.isArray(rawList)
      ? rawList.filter((p) => p.isActive !== false && p.showInLineup !== false)
      : [];
    return list.slice(0, 6).map((p) => ({
      id: p.id,
      name: p.name,
      edition: p.edition || p.category,
      price: `₹${Number(p.price).toLocaleString('en-IN')}`,
      tag: p.badge || p.category,
      image: p.images?.[0] || p.image || podFront,
      link: `/product/${p.id}`,
    }));
  };

  const [deckCards, setDeckCards] = useState(() =>
    mapDeck(api.getCached('/products')?.data)
  );

  useEffect(() => {
    if (deckCards.length > 0) {
      setActiveMobileIdx(Math.floor(deckCards.length / 2));
    }
  }, [deckCards.length]);

  useEffect(() => {
    const unsub = api.subscribe('/products', (res) => {
      const mapped = mapDeck(res?.data);
      setDeckCards(mapped);
    });
    api
      .getProducts()
      .then((res) => {
        setDeckCards(mapDeck(res.data));
      })
      .catch(() => {});
    return unsub;
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateWidth = () => {
      if (stageRef.current) {
        setStageWidth(stageRef.current.clientWidth);
      }
    };
    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [deckCards.length]);

  if (deckCards.length === 0) return null;

  const total = deckCards.length;
  const centerIndex = (total - 1) / 2;
  const isMobile = stageWidth < 640;
  const isTablet = stageWidth >= 640 && stageWidth < 1024;

  // Responsive card dimensions
  const cardWidth = isMobile
    ? Math.min(196, Math.max(150, Math.round(stageWidth * 0.5)))
    : isTablet
    ? 210
    : 240;

  // Safe horizontal spread bounds so cards never overflow the parent stage
  const maxHalfSpread = Math.max(24, (stageWidth - cardWidth) / 2 - 16);
  const desktopCollapsedStep = Math.min(24, maxHalfSpread / Math.max(1, centerIndex));
  const desktopSpreadStep = Math.min(145, maxHalfSpread / Math.max(1, centerIndex));
  const mobileSpreadStep = Math.min(82, Math.max(44, (stageWidth - cardWidth) * 0.48));

  const cycleMobile = (dir) => {
    setIsSpread(true);
    setActiveMobileIdx((prev) => (prev + dir + total) % total);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (!isMobile || touchStartX.current === null) return;
    const dx = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 36) {
      cycleMobile(dx > 0 ? 1 : -1);
    }
    touchStartX.current = null;
  };

  return (
    <section className="pt-12 pb-28 sm:py-24 bg-[#f6f6f7] relative">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-8 sm:mb-12">
          <div className="text-left">
            <div className="inline-flex items-center gap-2 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e11d1d]" />
              <span className="text-[11px] font-bold tracking-[0.22em] text-zinc-500 uppercase">
                Collection Deck
              </span>
            </div>
            <h2 className="text-2xl sm:text-[36px] font-extrabold text-[#111113] tracking-[-0.025em] font-display">
              Explore <span className="text-[#e11d1d]">Aud</span> Lineup
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 mt-1 max-w-lg">
              {isMobile
                ? 'Tap Spread Deck, then tap any card or swipe to bring every Aud edition to the front.'
                : 'Hover over the fanned deck to spread every Aud edition open and inspect each model.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsSpread((s) => !s);
              setHoveredIdx(null);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-zinc-300 text-xs font-bold text-[#111113] hover:border-[#111113] transition-colors cursor-pointer shadow-xs"
          >
            <Layers className="w-3.5 h-3.5 text-[#e11d1d]" />
            <span>{isSpread ? 'Stack Deck' : 'Spread Deck'}</span>
          </button>
        </div>

        {/* Fanned Card Spread Stage */}
        <div
          ref={stageRef}
          onMouseEnter={() => {
            if (!isMobile) setIsSpread(true);
          }}
          onMouseLeave={() => {
            if (!isMobile) {
              setIsSpread(false);
              setHoveredIdx(null);
            }
          }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative h-[370px] sm:h-[460px] rounded-3xl bg-white border border-zinc-200 flex items-center justify-center shadow-sm px-3 sm:px-4 select-none touch-pan-y"
        >
          <div className="relative w-full h-full flex items-center justify-center">
            {deckCards.map((card, idx) => {
              let tx = 0;
              let ty = 0;
              let rot = 0;
              let scale = 1;
              let zIndex = 20;
              let opacity = 1;
              let isActive = false;

              if (isMobile) {
                const rel = getCircularOffset(idx, activeMobileIdx, total);
                const absRel = Math.abs(rel);
                isActive = rel === 0;

                if (!isSpread) {
                  // State 1 / State 4: Compact stacked fan on mobile
                  tx = rel * 11;
                  ty = absRel * 5;
                  rot = rel * 3.2;
                  scale = isActive ? 1 : Math.max(0.86, 0.96 - absRel * 0.03);
                  zIndex = isActive ? 35 : 25 - absRel;
                  opacity = absRel <= 2 ? 1 : 0;
                } else {
                  // State 2 / State 3: Compact 3-prominent-card fan on mobile
                  if (isActive) {
                    tx = 0;
                    ty = -8;
                    rot = 0;
                    scale = 1.04;
                    zIndex = 50;
                    opacity = 1;
                  } else if (absRel === 1) {
                    tx = rel * mobileSpreadStep;
                    ty = 12;
                    rot = rel * 5.5;
                    scale = 0.89;
                    zIndex = 32;
                    opacity = 1;
                  } else {
                    const sign = rel > 0 ? 1 : -1;
                    tx = sign * mobileSpreadStep * 1.12;
                    ty = 20;
                    rot = sign * 7.5;
                    scale = 0.82;
                    zIndex = 20 - absRel;
                    opacity = absRel === 2 ? 0.55 : 0;
                  }
                }
              } else {
                // Desktop / Tablet fan math bounded inside stageWidth
                const offset = idx - centerIndex;
                const absOffset = Math.abs(offset);
                isActive = hoveredIdx === idx;

                if (!isSpread) {
                  tx = offset * desktopCollapsedStep;
                  ty = absOffset * 6;
                  rot = offset * 4;
                  scale = 1 - absOffset * 0.03;
                  zIndex = 20 - Math.round(absOffset);
                } else if (isActive) {
                  // State 3: Bring hovered card toward center, straight (0deg), scaled up
                  tx = offset * desktopSpreadStep * 0.25;
                  ty = -18;
                  rot = 0;
                  scale = 1.08;
                  zIndex = 50;
                } else {
                  tx = offset * desktopSpreadStep;
                  ty = absOffset * 14;
                  rot = offset * 6.5;
                  scale = hoveredIdx !== null ? 0.96 : 1;
                  zIndex = 25 - Math.round(absOffset);
                }
              }

              const handleCardClick = (e) => {
                e.preventDefault();
                if (isMobile) {
                  if (!isSpread) {
                    setIsSpread(true);
                    setActiveMobileIdx(idx);
                    return;
                  }
                  if (idx !== activeMobileIdx) {
                    setActiveMobileIdx(idx);
                    return;
                  }
                  navigate(card.link);
                } else {
                  navigate(card.link);
                }
              };

              return (
                <motion.div
                  key={card.id}
                  initial={false}
                  animate={{
                    x: tx,
                    y: ty,
                    rotate: rot,
                    scale,
                    opacity,
                  }}
                  transition={SPRING_CONFIG}
                  style={{
                    width: cardWidth,
                    zIndex,
                    pointerEvents: opacity === 0 ? 'none' : 'auto',
                  }}
                  onMouseEnter={() => {
                    if (!isMobile) setHoveredIdx(idx);
                  }}
                  onClick={handleCardClick}
                  role="button"
                  tabIndex={opacity === 0 ? -1 : 0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') handleCardClick(e);
                  }}
                  className={`absolute rounded-2xl p-3 sm:p-3.5 bg-white border flex flex-col justify-between cursor-pointer will-change-transform ${
                    isActive
                      ? 'border-[#111113] shadow-[0_24px_50px_rgba(17,17,19,0.2)]'
                      : 'border-zinc-200 shadow-[0_14px_34px_rgba(17,17,19,0.1)]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-[9px] sm:text-[9.5px] font-mono uppercase tracking-wider text-zinc-700 font-bold truncate max-w-[125px]">
                      {card.tag}
                    </span>
                    <span className="w-6 h-6 rounded-full bg-zinc-100 flex items-center justify-center text-[#111113] shrink-0">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="relative h-[145px] sm:h-[185px] rounded-xl bg-[#121215] border border-zinc-200 overflow-hidden flex items-center justify-center p-2.5 sm:p-3 mb-2.5 sm:mb-3">
                    <img
                      src={card.image}
                      alt={card.name}
                      draggable={false}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>

                  <div className="text-left px-0.5">
                    <h3 className="text-[13px] sm:text-[15px] font-bold text-[#111113] leading-snug truncate">
                      {card.name}
                    </h3>
                    <p className="text-[10.5px] sm:text-[11px] text-zinc-500 truncate mt-0.5">
                      {card.edition}
                    </p>
                    <div className="mt-2 pt-2 border-t border-zinc-100 flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-extrabold text-[#111113] price-nums">
                        {card.price}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#e11d1d] font-bold">
                        {isMobile && isSpread && idx !== activeMobileIdx ? 'Inspect →' : 'View →'}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Mobile Compact Navigation Controls (when spread & >1 product) */}
          {isMobile && total > 1 && (
            <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-3 z-40">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  cycleMobile(-1);
                }}
                aria-label="Previous card"
                className="w-7 h-7 rounded-full bg-white border border-zinc-200 shadow-sm flex items-center justify-center text-[#111113] active:scale-95 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono font-bold text-zinc-500">
                {activeMobileIdx + 1} / {total}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  cycleMobile(1);
                }}
                aria-label="Next card"
                className="w-7 h-7 rounded-full bg-white border border-zinc-200 shadow-sm flex items-center justify-center text-[#111113] active:scale-95 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default CardSpread;
