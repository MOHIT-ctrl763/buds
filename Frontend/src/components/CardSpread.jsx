import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import podFront from '../assets/images/pod-3d-front.png';
import budsProImg from '../assets/images/clean-buds-pro.png';
import airProImg from '../assets/images/clean-air-pro.png';
import gamexImg from '../assets/images/clean-gamex.png';
import neoImg from '../assets/images/clean-neo.png';
import { api } from '../lib/api';
import { useCart } from '../context/CartContext';

const CARD_THEMES = [
  { bg: 'bg-[#00c853]', shadow: 'shadow-[0_18px_38px_rgba(0,200,83,0.28)]' },
  { bg: 'bg-[#ff3d00]', shadow: 'shadow-[0_18px_38px_rgba(255,61,0,0.28)]' },
  { bg: 'bg-[#0091ea]', shadow: 'shadow-[0_18px_38px_rgba(0,145,234,0.28)]' },
  { bg: 'bg-[#ff9100]', shadow: 'shadow-[0_18px_38px_rgba(255,145,0,0.28)]' },
  { bg: 'bg-[#651fff]', shadow: 'shadow-[0_18px_38px_rgba(101,31,255,0.28)]' },
  { bg: 'bg-[#e11d1d]', shadow: 'shadow-[0_18px_38px_rgba(225,29,29,0.28)]' },
];

const FALLBACK_CARDS = [
  { id: 'aud-buds-pro', name: 'Aud Buds Pro', price: 1999, color: 'Obsidian', image: budsProImg },
  { id: 'aud-air-pro', name: 'Aud Air Pro', price: 1499, color: 'Pearl White', image: airProImg },
  { id: 'aud-signature', name: 'Aud Signature', price: 2799, color: 'Obsidian', image: podFront },
  { id: 'aud-gamex', name: 'Aud GameX', price: 1799, color: 'Stealth Black', image: gamexImg },
  { id: 'aud-neo', name: 'Aud Neo', price: 999, color: 'Carbon', image: neoImg },
];

const CardSpread = () => {
  const { addToCart } = useCart();
  const [cards, setCards] = useState(FALLBACK_CARDS);
  const [likedIds, setLikedIds] = useState({});
  const [addedId, setAddedId] = useState(null);
  const [cardOffsets, setCardOffsets] = useState({});

  const scrollerRef = useRef(null);
  const cardRefs = useRef([]);
  const dragState = useRef({ isDown: false, startX: 0, scrollLeft: 0, moved: false });

  useEffect(() => {
    api
      .getProducts()
      .then((res) => {
        const list = Array.isArray(res.data)
          ? res.data.filter((p) => p.showInLineup !== false)
          : [];
        if (list.length > 0) {
          setCards(list);
        }
      })
      .catch(() => {});
  }, []);

  // Dynamically compute curved arc rotation & Y-drop based on each card's distance from viewport center
  const updateArc = useCallback(() => {
    const container = scrollerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    const centerX = containerRect.left + containerRect.width / 2;

    const nextOffsets = {};
    cardRefs.current.forEach((el, idx) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cardCenterX = rect.left + rect.width / 2;
      // Normalized distance (-2..2 roughly)
      const norm = (cardCenterX - centerX) / Math.max(220, rect.width * 1.1);
      nextOffsets[idx] = norm;
    });
    setCardOffsets(nextOffsets);
  }, []);

  useEffect(() => {
    const container = scrollerRef.current;
    if (!container) return;
    // Center the middle card initially
    const targetScroll = Math.max(0, (container.scrollWidth - container.clientWidth) / 2);
    container.scrollLeft = targetScroll;
    updateArc();
    window.addEventListener('resize', updateArc);
    return () => window.removeEventListener('resize', updateArc);
  }, [cards, updateArc]);

  const slideBy = (direction) => {
    const container = scrollerRef.current;
    if (!container) return;
    const step = window.innerWidth < 640 ? 220 : 250;
    container.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const handleMouseDown = (e) => {
    const container = scrollerRef.current;
    if (!container) return;
    dragState.current = {
      isDown: true,
      startX: e.pageX - container.offsetLeft,
      scrollLeft: container.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e) => {
    if (!dragState.current.isDown) return;
    const container = scrollerRef.current;
    if (!container) return;
    const x = e.pageX - container.offsetLeft;
    const walk = (x - dragState.current.startX) * 1.2;
    if (Math.abs(walk) > 6) dragState.current.moved = true;
    container.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const handleMouseUpOrLeave = () => {
    dragState.current.isDown = false;
  };

  const toggleLike = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleQuickAdd = (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(
      {
        ...item,
        image: item.images?.[0] || item.image || podFront,
      },
      1,
      item.color || 'Signature Black',
      ''
    );
    setAddedId(item.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <section className="py-14 sm:py-20 bg-[#f6f6f7] relative overflow-hidden">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div className="text-left">
            <div className="inline-flex items-center gap-2 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e11d1d]" />
              <span className="text-[11px] font-bold tracking-[0.22em] text-zinc-500 uppercase">
                The Collection
              </span>
            </div>
            <h2 className="text-2xl sm:text-[36px] font-extrabold text-[#111113] tracking-[-0.025em] font-display">
              Explore <span className="text-[#e11d1d]">Aud</span> Lineup
            </h2>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            <p className="hidden md:block text-xs text-zinc-500 mr-2">
              Slide left or right, tap <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#111113] text-white text-[10px] font-bold align-middle">+</span> to add
            </p>
            <button
              type="button"
              onClick={() => slideBy(-1)}
              aria-label="Slide left"
              className="w-9 h-9 rounded-full bg-white border border-zinc-300 hover:border-[#111113] flex items-center justify-center text-[#111113] shadow-xs cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => slideBy(1)}
              aria-label="Slide right"
              className="w-9 h-9 rounded-full bg-white border border-zinc-300 hover:border-[#111113] flex items-center justify-center text-[#111113] shadow-xs cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dynamic Curved Arc Slider (Works on both Mobile & Desktop) */}
        <div
          ref={scrollerRef}
          onScroll={updateArc}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          className="flex items-center gap-4 sm:gap-5 overflow-x-auto pt-6 pb-14 px-[22vw] sm:px-12 snap-x snap-mandatory cursor-grab active:cursor-grabbing select-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {cards.map((item, idx) => {
            const theme = CARD_THEMES[idx % CARD_THEMES.length];
            const norm = cardOffsets[idx] ?? idx - (cards.length - 1) / 2;
            const rot = Math.max(-14, Math.min(14, norm * 4.5));
            const ty = Math.min(48, Math.pow(norm, 2) * 8);
            const imgSrc = item.images?.[0] || item.image || podFront;
            const isLiked = Boolean(likedIds[item.id]);
            const isAdded = addedId === item.id;

            return (
              <Link
                key={item.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                to={item.id === 'aud-signature' ? '/products' : `/product/${item.id}`}
                onClick={(e) => {
                  if (dragState.current.moved) e.preventDefault();
                }}
                style={{
                  transform: `translate3d(0, ${ty}px, 0) rotate(${rot}deg)`,
                }}
                className={`group relative shrink-0 snap-center w-[200px] sm:w-[220px] h-[290px] sm:h-[320px] rounded-[24px] ${theme.bg} ${theme.shadow} p-4 flex flex-col justify-between overflow-hidden transition-[box-shadow] duration-200 hover:z-20`}
              >
                {/* Top Title + Heart */}
                <div className="relative z-10 flex items-start justify-between gap-2">
                  <h3 className="text-white font-black uppercase tracking-tight text-base sm:text-lg leading-[1.05] drop-shadow-xs line-clamp-2">
                    {item.name}
                  </h3>
                  <button
                    type="button"
                    onClick={(e) => toggleLike(e, item.id)}
                    aria-label="Favorite"
                    className="w-7 h-7 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shrink-0 shadow-xs cursor-pointer transition-transform active:scale-90"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        isLiked ? 'fill-[#e11d1d] text-[#e11d1d]' : 'text-[#111113]'
                      }`}
                    />
                  </button>
                </div>

                {/* Center Product Visual */}
                <div className="relative z-10 flex-1 flex items-center justify-center my-2">
                  <img
                    src={imgSrc}
                    alt={item.name}
                    draggable={false}
                    className="max-h-[145px] sm:max-h-[165px] w-auto object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.32)] transition-transform duration-300 group-hover:scale-110"
                  />
                </div>

                {/* Bottom Price + Quick Add (+) */}
                <div className="relative z-10 flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-extrabold text-white drop-shadow-xs price-nums">
                    ₹{Number(item.price || 0).toLocaleString('en-IN')}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(e, item)}
                    aria-label={`Add ${item.name} to bag`}
                    className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md cursor-pointer transition-all active:scale-90 ${
                      isAdded
                        ? 'bg-emerald-500 text-white'
                        : 'bg-[#111113] hover:bg-white text-white hover:text-[#111113]'
                    }`}
                  >
                    {isAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </button>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Bottom Dark Ticker Strip */}
        <div className="mt-1 rounded-2xl bg-[#111113] text-white/90 py-2.5 px-5 flex items-center justify-center gap-6 overflow-hidden text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.2em]">
          <span>AUD COLLECTION</span>
          <span className="text-[#e11d1d]">◆</span>
          <span>PRECISION ACOUSTICS</span>
          <span className="hidden sm:inline text-[#e11d1d]">◆</span>
          <span className="hidden sm:inline">ZERO-LATENCY AUDIO</span>
          <span className="hidden md:inline text-[#e11d1d]">◆</span>
          <span className="hidden md:inline">BESPOKE CRAFTSMANSHIP</span>
        </div>
      </div>
    </section>
  );
};

export default CardSpread;
