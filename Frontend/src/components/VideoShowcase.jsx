import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Volume2, VolumeX, ArrowUpRight, X } from 'lucide-react';
import { defaultVideoClips } from '../data/videoClips';
import { api } from '../lib/api';
import AudLogo from './RockoLogo';

const ReelCard = ({ clip, linkedProduct, onExpand }) => {
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);

  const toggleMute = (e) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  };

  const discountPct =
    linkedProduct?.originalPrice && linkedProduct.originalPrice > linkedProduct.price
      ? Math.round(((linkedProduct.originalPrice - linkedProduct.price) / linkedProduct.originalPrice) * 100)
      : 0;

  return (
    <div className="w-[220px] sm:w-[270px] lg:w-[290px] shrink-0 snap-start flex flex-col">
      {/* Portrait Video Frame */}
      <div
        onClick={() => onExpand(clip)}
        className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#111113] border border-zinc-200/80 shadow-sm cursor-pointer"
      >
        <video
          ref={videoRef}
          src={clip.videoUrl}
          poster={clip.poster}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Subtle Top & Bottom Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/20 pointer-events-none" />

        {/* Top-Right Mute / Unmute Button (MOSS style) */}
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute video' : 'Mute video'}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-sm text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        {/* Bottom-Right White Circular Expand Arrow (MOSS style) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onExpand(clip);
          }}
          aria-label={`Play ${clip.title || 'reel'} fullscreen`}
          className="absolute bottom-3 right-3 z-10 w-9 h-9 rounded-full bg-white hover:scale-105 text-[#111113] shadow-lg flex items-center justify-center transition-transform cursor-pointer"
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Mini Product Strip */}
      {linkedProduct ? (
        <Link
          to={`/product/${linkedProduct.id}`}
          className="mt-2.5 flex items-center gap-2.5 px-0.5 group/prod"
        >
          <div className="w-9 h-9 rounded-lg bg-white border border-zinc-200 overflow-hidden shrink-0 flex items-center justify-center p-0.5">
            <img
              src={linkedProduct.images?.[0] || linkedProduct.image}
              alt={linkedProduct.name}
              className="w-full h-full object-cover rounded"
              loading="lazy"
            />
          </div>
          <div className="min-w-0 flex-1 text-left">
            <p className="text-xs font-bold text-[#111113] group-hover/prod:text-[#e11d1d] transition-colors truncate">
              {linkedProduct.name}
            </p>
            <div className="flex items-baseline gap-1.5 text-[11px] price-nums">
              <span className="font-bold text-[#111113]">
                ₹{Number(linkedProduct.price || 0).toLocaleString('en-IN')}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-zinc-400 line-through text-[10px]">
                    ₹{Number(linkedProduct.originalPrice).toLocaleString('en-IN')}
                  </span>
                  <span className="font-bold text-[#e11d1d] text-[10px]">
                    -{discountPct}%
                  </span>
                </>
              )}
            </div>
          </div>
        </Link>
      ) : (
        <div className="mt-2.5 px-0.5 text-left">
          <p className="text-xs font-bold text-[#111113] truncate">{clip.title}</p>
          <p className="text-[11px] text-zinc-500 truncate">{clip.subtitle || clip.tag}</p>
        </div>
      )}
    </div>
  );
};

const VideoShowcase = () => {
  const [clips, setClips] = useState(() => {
    const cached = api.getCached('/videos')?.data;
    return Array.isArray(cached) && cached.length > 0 ? cached : defaultVideoClips;
  });
  const [products, setProducts] = useState(() => {
    const cached = api.getCached('/products')?.data;
    return Array.isArray(cached) ? cached : [];
  });
  const [activeClip, setActiveClip] = useState(null);

  useEffect(() => {
    const unsubVideos = api.subscribe('/videos', (res) => {
      if (Array.isArray(res?.data) && res.data.length > 0) setClips(res.data);
    });
    const unsubProducts = api.subscribe('/products', (res) => {
      if (Array.isArray(res?.data)) setProducts(res.data);
    });

    api
      .getVideos()
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setClips(res.data);
        }
      })
      .catch(() => {});

    api
      .getProducts()
      .then((res) => {
        if (Array.isArray(res.data)) {
          setProducts(res.data);
        }
      })
      .catch(() => {});

    return () => {
      unsubVideos();
      unsubProducts();
    };
  }, []);

  if (!clips || clips.length === 0) return null;

  const firstProduct = products[0] || null;
  const firstDiscount =
    firstProduct?.originalPrice && firstProduct.originalPrice > firstProduct.price
      ? Math.round(((firstProduct.originalPrice - firstProduct.price) / firstProduct.originalPrice) * 100)
      : 0;

  return (
    <section className="py-14 sm:py-20 bg-white border-y border-zinc-200/80 relative overflow-hidden">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 sm:mb-9">
          <div className="text-left">
            <div className="inline-flex items-center gap-2 mb-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e11d1d]" />
              <span className="text-[11px] font-bold tracking-[0.22em] text-zinc-500 uppercase">
                Aud In Motion
              </span>
            </div>
            <h2 className="text-2xl sm:text-[34px] font-bold text-[#111113] tracking-[-0.025em] font-display">
              Experience The Sound Reels
            </h2>
          </div>

          <Link
            to="/products"
            className="text-xs font-bold uppercase tracking-wider text-[#111113] hover:text-[#e11d1d] transition-colors self-start sm:self-auto"
          >
            Shop All Audio →
          </Link>
        </div>

        {/* MOSS-Style Horizontal Video Reels Strip */}
        <div className="flex gap-4 sm:gap-5 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {/* First Brand Feature Card (MOSS style) */}
          <div className="hidden sm:flex w-[260px] lg:w-[285px] shrink-0 snap-start flex-col">
            <Link
              to="/products"
              className="group relative aspect-[3/4] rounded-2xl bg-[#f6f6f7] border border-zinc-200/80 flex items-center justify-center p-6 overflow-hidden"
            >
              <AudLogo variant="dark" className="scale-110 transition-transform duration-300 group-hover:scale-125" />
              <span className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-white text-[#111113] shadow-md flex items-center justify-center transition-transform group-hover:scale-105">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </Link>

            {firstProduct && (
              <Link
                to={`/product/${firstProduct.id}`}
                className="mt-2.5 flex items-center gap-2.5 px-0.5 group/prod"
              >
                <div className="w-9 h-9 rounded-lg bg-white border border-zinc-200 overflow-hidden shrink-0 flex items-center justify-center p-0.5">
                  <img
                    src={firstProduct.images?.[0] || firstProduct.image}
                    alt={firstProduct.name}
                    className="w-full h-full object-cover rounded"
                    loading="lazy"
                  />
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <p className="text-xs font-bold text-[#111113] group-hover/prod:text-[#e11d1d] transition-colors truncate">
                    {firstProduct.name}
                  </p>
                  <div className="flex items-baseline gap-1.5 text-[11px] price-nums">
                    <span className="font-bold text-[#111113]">
                      ₹{Number(firstProduct.price || 0).toLocaleString('en-IN')}
                    </span>
                    {firstDiscount > 0 && (
                      <>
                        <span className="text-zinc-400 line-through text-[10px]">
                          ₹{Number(firstProduct.originalPrice).toLocaleString('en-IN')}
                        </span>
                        <span className="font-bold text-[#e11d1d] text-[10px]">
                          -{firstDiscount}%
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </Link>
            )}
          </div>

          {/* Portrait Video Reel Cards */}
          {clips.map((clip, idx) => {
            const linkedProduct =
              products.find((p) => p.id === clip.productId) ||
              (products.length > 0 ? products[idx % products.length] : null);
            return (
              <ReelCard
                key={clip.id || clip._id || idx}
                clip={clip}
                linkedProduct={linkedProduct}
                onExpand={setActiveClip}
              />
            );
          })}
        </div>
      </div>

      {/* Full-Screen Reel Lightbox Modal */}
      {activeClip && (
        <div
          onClick={() => setActiveClip(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-md w-full rounded-3xl overflow-hidden bg-[#111113] border border-white/15 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setActiveClip(null)}
              aria-label="Close reel"
              className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <video
              src={activeClip.videoUrl}
              poster={activeClip.poster}
              controls
              autoPlay
              playsInline
              className="w-full max-h-[75vh] object-contain bg-black"
            />

            <div className="p-4 flex items-center justify-between gap-3 bg-[#111113] text-white border-t border-white/10">
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{activeClip.title}</p>
                <p className="text-xs text-zinc-400 truncate">{activeClip.subtitle}</p>
              </div>
              <Link
                to="/products"
                onClick={() => setActiveClip(null)}
                className="px-4 py-2 rounded-xl bg-[#e11d1d] hover:bg-red-600 text-white text-xs font-bold shrink-0"
              >
                Shop Now
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default VideoShowcase;
