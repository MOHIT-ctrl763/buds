import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, Check } from 'lucide-react';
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

  useEffect(() => {
    api
      .getProducts()
      .then((res) => {
        const list = Array.isArray(res.data)
          ? res.data.filter((p) => p.showInLineup !== false)
          : [];
        if (list.length > 0) {
          setCards(list.slice(0, 6));
        }
      })
      .catch(() => {});
  }, []);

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

  const centerIndex = (cards.length - 1) / 2;

  return (
    <section className="py-14 sm:py-20 bg-[#f6f6f7] relative overflow-hidden">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-10">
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

          <p className="text-xs sm:text-sm text-zinc-500 max-w-xs md:text-right">
            Tap a card to inspect, or hit <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#111113] text-white text-[10px] font-bold align-middle">+</span> to drop straight into your bag.
          </p>
        </div>

        {/* Curved Colorful Card Arc */}
        <div className="flex items-center lg:justify-center gap-4 sm:gap-5 overflow-x-auto pt-4 pb-10 px-2 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {cards.map((item, idx) => {
            const theme = CARD_THEMES[idx % CARD_THEMES.length];
            const offset = idx - centerIndex;
            const rot = offset * 2.4;
            const ty = Math.pow(offset, 2) * 4.5;
            const imgSrc = item.images?.[0] || item.image || podFront;
            const isLiked = Boolean(likedIds[item.id]);
            const isAdded = addedId === item.id;

            return (
              <Link
                key={item.id}
                to={item.id === 'aud-signature' ? '/products' : `/product/${item.id}`}
                style={{
                  '--card-rot': `${rot}deg`,
                  '--card-ty': `${ty}px`,
                }}
                className={`group relative shrink-0 snap-center w-[195px] sm:w-[215px] h-[285px] sm:h-[315px] rounded-[24px] ${theme.bg} ${theme.shadow} p-4 flex flex-col justify-between overflow-hidden transition-all duration-300 lg:[transform:translateY(var(--card-ty))_rotate(var(--card-rot))] hover:scale-105 hover:-translate-y-2 hover:z-20`}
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
                    className="max-h-[145px] sm:max-h-[165px] w-auto object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.32)] transition-transform duration-500 group-hover:scale-110"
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
        <div className="mt-2 rounded-2xl bg-[#111113] text-white/90 py-2.5 px-5 flex items-center justify-center gap-6 overflow-hidden text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.2em]">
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
