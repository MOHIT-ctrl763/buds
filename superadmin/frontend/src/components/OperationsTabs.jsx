import React, { useState, useEffect } from 'react';
import { useAdmin } from '../context/AdminContext';
import { adminApi } from '../lib/adminApi';
import {
  Tag,
  MessageSquare,
  Film,
  Mail,
  History,
  Settings,
  Images,
  Pencil,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  Loader2,
} from 'lucide-react';

const OperationsTabs = () => {
  const {
    products,
    promos,
    addPromo,
    togglePromo,
    deletePromo,
    inquiries,
    updateInquiryStatus,
    videos,
    addVideo,
    toggleVideo,
    removeVideo,
    subscribers,
    removeSubscriber,
    auditLogs,
    settings,
    updateSettings,
    carouselSlides,
    addCarouselSlide,
    updateCarouselSlide,
    toggleCarouselSlide,
    deleteCarouselSlide,
  } = useAdmin();

  const [subTab, setSubTab] = useState('carousel');
  const [promoForm, setPromoForm] = useState({ code: '', discountPercent: 15, description: '' });
  const [videoForm, setVideoForm] = useState({
    tag: '',
    title: '',
    subtitle: '',
    duration: '0:15',
    videoUrl: '',
  });
  const [uploadingReel, setUploadingReel] = useState(false);
  const [uploadingSlideImg, setUploadingSlideImg] = useState(false);
  const [editingSlideId, setEditingSlideId] = useState(null);
  const [slideForm, setSlideForm] = useState({
    order: 1,
    eyebrow: '',
    title: '',
    subtitle: '',
    ctaText: 'Discover More',
    ctaLink: '/products',
    badge: '',
    bgClass: 'bg-gradient-to-r from-[#111113] via-[#1f1f24] to-[#111113]',
    watermark: 'Aud',
    image: '',
    isFullBanner: true,
  });

  const handleSlideImageUpload = async (file) => {
    if (!file) return;
    setUploadingSlideImg(true);
    try {
      const url = await adminApi.uploadToImageKit(file, '/Aud-carousel');
      setSlideForm((prev) => ({ ...prev, image: url }));
    } catch (err) {
      alert(err.message || 'Image upload failed');
    } finally {
      setUploadingSlideImg(false);
    }
  };

  const handleSaveSlide = async (e) => {
    e.preventDefault();
    if (editingSlideId) {
      await updateCarouselSlide(editingSlideId, slideForm);
      setEditingSlideId(null);
    } else {
      await addCarouselSlide(slideForm);
    }
    setSlideForm({
      order: carouselSlides.length + 1,
      eyebrow: '',
      title: '',
      subtitle: '',
      ctaText: 'Discover More',
      ctaLink: '/products',
      badge: '',
      bgClass: 'bg-gradient-to-r from-[#111113] via-[#1f1f24] to-[#111113]',
      watermark: 'Aud',
      image: '',
      isFullBanner: true,
    });
  };
  const [settingsForm, setSettingsForm] = useState({
    brandName: 'Aud',
    announcementText: '',
    supportPhone: '',
    supportEmail: '',
    deliveryPromise: '',
    maintenanceMode: false,
  });
  const [storyItems, setStoryItems] = useState([]);
  const [uploadingStoryIdx, setUploadingStoryIdx] = useState(null);

  useEffect(() => {
    if (settings) {
      setSettingsForm({
        brandName: settings.brandName || 'Aud',
        announcementText: settings.announcementText || '',
        supportPhone: settings.supportPhone || '',
        supportEmail: settings.supportEmail || '',
        deliveryPromise: settings.deliveryPromise || '',
        maintenanceMode: Boolean(settings.maintenanceMode),
      });
      setStoryItems(Array.isArray(settings.storyCategories) ? settings.storyCategories : []);
    }
  }, [settings]);

  const handleStoryImageUpload = async (idx, file) => {
    if (!file) return;
    setUploadingStoryIdx(idx);
    try {
      const url = await adminApi.uploadToImageKit(file, '/Aud-stories');
      setStoryItems((prev) => prev.map((it, i) => (i === idx ? { ...it, image: url } : it)));
    } catch (err) {
      alert(err.message || 'Image upload failed');
    } finally {
      setUploadingStoryIdx(null);
    }
  };

  const handleSaveStoryStrip = async () => {
    const cleaned = storyItems
      .filter((it) => (it.label || '').trim() && (it.image || '').trim())
      .map((it) => ({
        label: it.label.trim(),
        image: it.image.trim(),
        link: (it.link || '/products').trim(),
      }));
    await updateSettings({ storyCategories: cleaned });
  };

  const handleReelUpload = async (file) => {
    if (!file) return;
    setUploadingReel(true);
    try {
      const url = await adminApi.uploadToImageKit(file, '/Aud-reels');
      setVideoForm((prev) => ({ ...prev, videoUrl: url }));
    } catch (err) {
      alert(err.message || 'Video upload failed');
    } finally {
      setUploadingReel(false);
    }
  };

  const handleCreatePromo = (e) => {
    e.preventDefault();
    if (!promoForm.code.trim()) return;
    addPromo(promoForm);
    setPromoForm({ code: '', discountPercent: 15, description: '' });
  };

  const handleCreateVideo = (e) => {
    e.preventDefault();
    if (!videoForm.title.trim() || !videoForm.videoUrl.trim()) return;
    addVideo(videoForm);
    setVideoForm({ tag: '', title: '', subtitle: '', duration: '0:15', videoUrl: '' });
  };

  const tabs = [
    { id: 'carousel', label: 'Hero Carousel', icon: Images, count: carouselSlides.length },
    { id: 'promos', label: 'Promo Codes', icon: Tag, count: promos.length },
    { id: 'inquiries', label: 'Concierge Tickets', icon: MessageSquare, count: inquiries.length },
    { id: 'videos', label: 'Video Reels CMS', icon: Film, count: videos.length },
    { id: 'newsletter', label: 'Newsletter', icon: Mail, count: subscribers.length },
    { id: 'audit', label: 'Activity Log', icon: History, count: auditLogs.length },
    { id: 'settings', label: 'Store Settings', icon: Settings, count: null },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold tracking-[0.22em] text-[#e11d1d] uppercase">
          Brand Operations & CMS
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#111113] mt-0.5">
          Storefront Controls
        </h1>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#111113] text-white'
                  : 'bg-white border border-zinc-200 text-zinc-600 hover:text-[#111113]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
              {t.count !== null && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-zinc-100 text-zinc-600'
                  }`}
                >
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 0. Hero Carousel CMS */}
      {subTab === 'carousel' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleSaveSlide}
            className="lg:col-span-5 admin-card rounded-2xl p-5 space-y-3 text-xs h-fit"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#111113]">
                {editingSlideId ? 'Edit Carousel Slide' : 'Add Hero Carousel Slide'}
              </h2>
              {editingSlideId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingSlideId(null);
                    setSlideForm({
                      order: carouselSlides.length + 1,
                      eyebrow: '',
                      title: '',
                      subtitle: '',
                      ctaText: 'Discover More',
                      ctaLink: '/products',
                      badge: '',
                      bgClass: 'bg-gradient-to-r from-[#111113] via-[#1f1f24] to-[#111113]',
                      watermark: 'Aud',
                      image: '',
                      isFullBanner: true,
                    });
                  }}
                  className="text-[11px] text-[#e11d1d] font-semibold cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            {/* Banner Image Upload & Preview */}
            <div className="p-3 rounded-xl bg-[#f6f6f7] border border-zinc-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#111113]">Banner Image *</span>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(slideForm.isFullBanner)}
                    onChange={(e) => setSlideForm({ ...slideForm, isFullBanner: e.target.checked })}
                    className="accent-[#e11d1d]"
                  />
                  <span>Full Banner Mode</span>
                </label>
              </div>

              {slideForm.image && (
                <div className="w-full aspect-[16/6] rounded-lg overflow-hidden bg-zinc-900 border border-zinc-200">
                  <img
                    src={slideForm.image}
                    alt="Banner preview"
                    className={`w-full h-full ${slideForm.isFullBanner ? 'object-cover' : 'object-contain'}`}
                  />
                </div>
              )}

              <div className="flex gap-2">
                <label className="px-3 py-2 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shrink-0">
                  {uploadingSlideImg ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>{uploadingSlideImg ? 'Uploading...' : 'Upload Banner'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingSlideImg}
                    onChange={(e) => handleSlideImageUpload(e.target.files?.[0])}
                  />
                </label>
                <input
                  required
                  type="url"
                  value={slideForm.image}
                  onChange={(e) => setSlideForm({ ...slideForm, image: e.target.value })}
                  placeholder="Or paste ImageKit Banner URL *"
                  className="flex-1 bg-white border border-zinc-200 rounded-xl px-3 py-2"
                />
              </div>
            </div>

            {/* Redirect Product Selector */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                Redirect Banner Click to Product
              </label>
              <select
                value={
                  [
                    '/products',
                    '/about',
                    '/contact',
                    ...(products || []).map((p) => `/product/${p.id}`),
                  ].includes(slideForm.ctaLink)
                    ? slideForm.ctaLink
                    : '__custom__'
                }
                onChange={(e) => {
                  if (e.target.value !== '__custom__') {
                    setSlideForm({ ...slideForm, ctaLink: e.target.value });
                  }
                }}
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 font-semibold text-[#111113]"
              >
                <optgroup label="Store Pages">
                  <option value="/products">All Products (/products)</option>
                  <option value="/about">About Page (/about)</option>
                  <option value="/contact">Contact / Support (/contact)</option>
                </optgroup>
                <optgroup label={`Products (${(products || []).length} Auto-Synced)`}>
                  {(products || []).map((p) => (
                    <option key={p.id} value={`/product/${p.id}`}>
                      {p.name} — ₹{Number(p.price || 0).toLocaleString('en-IN')} (/product/{p.id})
                      {p.isActive === false ? ' [Hidden]' : ''}
                    </option>
                  ))}
                </optgroup>
                <option value="__custom__">Custom URL...</option>
              </select>
              <input
                type="text"
                value={slideForm.ctaLink}
                onChange={(e) => setSlideForm({ ...slideForm, ctaLink: e.target.value })}
                placeholder="Redirect URL (/product/id or /products)"
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 text-[11px] font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min="1"
                value={slideForm.order}
                onChange={(e) => setSlideForm({ ...slideForm, order: Number(e.target.value) })}
                placeholder="Order (1..5)"
                className="bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
              <input
                type="text"
                value={slideForm.ctaText}
                onChange={(e) => setSlideForm({ ...slideForm, ctaText: e.target.value })}
                placeholder="Button (Discover More, or blank)"
                className="bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
            </div>

            <div className="pt-1 border-t border-zinc-200/70 space-y-2.5">
              <p className="text-[10.5px] font-semibold text-zinc-500">
                Optional Overlay Text (Leave blank if details are already inside your banner image)
              </p>
              <input
                type="text"
                value={slideForm.title}
                onChange={(e) => setSlideForm({ ...slideForm, title: e.target.value })}
                placeholder="Heading (e.g. SOUND THAT MOVES YOU.)"
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
              <input
                type="text"
                value={slideForm.subtitle}
                onChange={(e) => setSlideForm({ ...slideForm, subtitle: e.target.value })}
                placeholder="Subheading (e.g. Powerful audio. Incredible clarity.)"
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
              {!slideForm.isFullBanner && (
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={slideForm.eyebrow}
                    onChange={(e) => setSlideForm({ ...slideForm, eyebrow: e.target.value })}
                    placeholder="Eyebrow"
                    className="bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
                  />
                  <select
                    value={slideForm.bgClass}
                    onChange={(e) => setSlideForm({ ...slideForm, bgClass: e.target.value })}
                    className="bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
                  >
                    <option value="bg-gradient-to-r from-[#111113] via-[#1f1f24] to-[#111113]">Obsidian Black</option>
                    <option value="bg-gradient-to-r from-[#b91c1c] via-[#dc2626] to-[#991b1b]">Crimson Red</option>
                    <option value="bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0f172a]">Midnight Slate</option>
                    <option value="bg-gradient-to-r from-[#052e16] via-[#14532d] to-[#052e16]">Esports Emerald</option>
                  </select>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white font-bold uppercase tracking-wider cursor-pointer"
            >
              {editingSlideId ? 'Update Banner Slide' : 'Publish Banner Slide'}
            </button>
          </form>

          <div className="lg:col-span-7 admin-card rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#111113]">Homepage Carousel Slides ({carouselSlides.length})</h2>
            {carouselSlides.length === 0 ? (
              <p className="text-xs text-zinc-500">No slides in database yet.</p>
            ) : (
              carouselSlides.map((slide) => (
                <div
                  key={slide.id}
                  className="p-3.5 rounded-xl bg-[#f6f6f7] border border-zinc-200 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-14 h-14 rounded-xl ${slide.bgClass} p-1.5 flex items-center justify-center shrink-0`}>
                      <img src={slide.image} alt={slide.title} className="w-full h-full object-contain" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-zinc-400">#{slide.order}</span>
                        <span className="font-bold text-[#111113] truncate">
                          {slide.title || (slide.isFullBanner ? 'Full Banner Slide' : 'Untitled Slide')}
                        </span>
                        {slide.isFullBanner && (
                          <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[9px] font-bold uppercase">
                            Banner
                          </span>
                        )}
                      </div>
                      {slide.subtitle && <p className="text-zinc-500 truncate">{slide.subtitle}</p>}
                      <span className="text-[10px] font-mono text-[#e11d1d]">→ {slide.ctaLink}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        setEditingSlideId(slide.id);
                        setSlideForm({
                          order: slide.order || 1,
                          eyebrow: slide.eyebrow || '',
                          title: slide.title || '',
                          subtitle: slide.subtitle || '',
                          ctaText: slide.ctaText ?? 'Discover More',
                          ctaLink: slide.ctaLink || '/products',
                          badge: slide.badge || '',
                          bgClass: slide.bgClass || 'bg-gradient-to-r from-[#111113] via-[#1f1f24] to-[#111113]',
                          watermark: slide.watermark || 'Aud',
                          image: slide.image || '',
                          isFullBanner: Boolean(slide.isFullBanner),
                        });
                      }}
                      className="p-2 rounded-lg bg-white border border-zinc-200 text-zinc-600 hover:text-[#111113] cursor-pointer"
                      title="Edit slide"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => toggleCarouselSlide(slide.id)}
                      className="p-2 rounded-lg bg-white border border-zinc-200 text-zinc-600 cursor-pointer"
                      title="Toggle visibility"
                    >
                      {slide.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => deleteCarouselSlide(slide.id)}
                      className="p-2 rounded-lg bg-white border border-zinc-200 text-zinc-500 hover:text-[#e11d1d] cursor-pointer"
                      title="Delete slide"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Mobile Top Story Strip Manager (Above Carousel) */}
          <div className="lg:col-span-12 admin-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#111113]">
                  Mobile Top Story Strip (Above Carousel)
                </h2>
                <p className="text-[11px] text-zinc-500">
                  Add quick-tap product icons shown above the carousel on mobile and choose which product each icon opens.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const auto = [
                      {
                        label: 'Best Deals',
                        image: products?.[0]?.images?.[0] || products?.[0]?.image || '',
                        link: '/products',
                      },
                      ...(products || []).slice(0, 4).map((p) => ({
                        label: p.name,
                        image: p.images?.[0] || p.image || '',
                        link: `/product/${p.id}`,
                      })),
                    ];
                    setStoryItems(auto);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:border-[#111113] text-[11px] font-bold cursor-pointer"
                >
                  Auto-Fill from Products
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setStoryItems((prev) => [...prev, { label: '', image: '', link: '/products' }])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white text-[11px] font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Story Icon</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveStoryStrip}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                >
                  Save Story Strip
                </button>
              </div>
            </div>

            {storyItems.length === 0 ? (
              <p className="text-xs text-zinc-500">
                No custom story icons saved — storefront automatically shows your live products until you customize them here.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {storyItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#f6f6f7] border border-zinc-200 flex items-start gap-3"
                  >
                    <div className="w-14 h-14 rounded-xl bg-white border border-zinc-200 overflow-hidden flex items-center justify-center shrink-0">
                      {item.image ? (
                        <img src={item.image} alt={item.label} className="w-full h-full object-cover" />
                      ) : (
                        <Images className="w-4 h-4 text-zinc-300" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2 min-w-0">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={item.label}
                          onChange={(e) =>
                            setStoryItems((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, label: e.target.value } : it))
                            )
                          }
                          placeholder="Label (e.g. Buds Pro)"
                          className="flex-1 bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setStoryItems((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-[#e11d1d] hover:bg-red-50 cursor-pointer"
                          title="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <select
                        value={
                          ['/products', ...(products || []).map((p) => `/product/${p.id}`)].includes(item.link)
                            ? item.link
                            : '__custom__'
                        }
                        onChange={(e) => {
                          if (e.target.value !== '__custom__') {
                            setStoryItems((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, link: e.target.value } : it))
                            );
                          }
                        }}
                        className="w-full bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <option value="/products">All Products (/products)</option>
                        {(products || []).map((p) => (
                          <option key={p.id} value={`/product/${p.id}`}>
                            {p.name} (/product/{p.id})
                          </option>
                        ))}
                        <option value="__custom__">Custom Route...</option>
                      </select>
                      <input
                        type="text"
                        value={item.link || ''}
                        onChange={(e) =>
                          setStoryItems((prev) =>
                            prev.map((it, i) => (i === idx ? { ...it, link: e.target.value } : it))
                          )
                        }
                        placeholder="Route (e.g. /product/aud-pulse-x or /products)"
                        className="w-full bg-white border border-zinc-200 rounded-lg px-2.5 py-1 text-[11px] font-mono"
                      />

                      <div className="flex gap-2">
                        <label className="px-2.5 py-1 rounded-lg bg-[#111113] hover:bg-[#e11d1d] text-white text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer shrink-0">
                          {uploadingStoryIdx === idx ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Upload className="w-3 h-3" />
                          )}
                          <span>{uploadingStoryIdx === idx ? '...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={uploadingStoryIdx !== null}
                            onChange={(e) => handleStoryImageUpload(idx, e.target.files?.[0])}
                          />
                        </label>
                        <input
                          type="url"
                          value={item.image}
                          onChange={(e) =>
                            setStoryItems((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, image: e.target.value } : it))
                            )
                          }
                          placeholder="Image URL"
                          className="flex-1 bg-white border border-zinc-200 rounded-lg px-2.5 py-1 text-[11px]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 1. Promos */}
      {subTab === 'promos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleCreatePromo}
            className="lg:col-span-4 admin-card rounded-2xl p-5 space-y-3.5 text-xs h-fit"
          >
            <h2 className="text-sm font-bold text-[#111113]">Create Privilege Code</h2>
            <div>
              <label className="block font-semibold text-zinc-600 mb-1">Code *</label>
              <input
                required
                type="text"
                value={promoForm.code}
                onChange={(e) => setPromoForm({ ...promoForm, code: e.target.value.toUpperCase() })}
                placeholder="e.g. ATELIER25"
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 font-mono uppercase focus:outline-none focus:border-[#e11d1d]"
              />
            </div>
            <div>
              <label className="block font-semibold text-zinc-600 mb-1">Discount (%) *</label>
              <input
                required
                type="number"
                min="1"
                max="90"
                value={promoForm.discountPercent}
                onChange={(e) => setPromoForm({ ...promoForm, discountPercent: e.target.value })}
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#e11d1d]"
              />
            </div>
            <div>
              <label className="block font-semibold text-zinc-600 mb-1">Description *</label>
              <input
                required
                type="text"
                value={promoForm.description}
                onChange={(e) => setPromoForm({ ...promoForm, description: e.target.value })}
                placeholder="25% Festive VIP Offer"
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#e11d1d]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Code</span>
            </button>
          </form>

          <div className="lg:col-span-8 admin-card rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#111113]">Active & Scheduled Codes</h2>
            {promos.map((promo) => (
              <div
                key={promo.code}
                className="p-4 rounded-xl bg-[#f6f6f7] border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-[#111113]">{promo.code}</span>
                    <span className="px-2 py-0.5 rounded-full bg-red-50 text-[#e11d1d] font-bold text-[10px]">
                      {Math.round(promo.discountPercent * 100)}% OFF
                    </span>
                  </div>
                  <p className="text-zinc-500 mt-0.5">{promo.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => togglePromo(promo.code)}
                    className={`px-3 py-1.5 rounded-lg font-bold text-[11px] border cursor-pointer ${
                      promo.isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-white text-zinc-500 border-zinc-200'
                    }`}
                  >
                    {promo.isActive ? 'Active' : 'Paused'}
                  </button>
                  <button
                    onClick={() => deletePromo(promo.code)}
                    className="p-2 rounded-lg bg-white border border-zinc-200 text-zinc-500 hover:text-[#e11d1d] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Concierge Inquiries */}
      {subTab === 'inquiries' && (
        <div className="admin-card rounded-2xl p-5 space-y-3">
          {inquiries.map((inq) => (
            <div
              key={inq.id}
              className="p-4 rounded-xl bg-[#f6f6f7] border border-zinc-200 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-zinc-400">{inq.id}</span>
                  <span className="font-bold text-[#111113] text-sm">{inq.name}</span>
                  <span className="text-zinc-500">({inq.email})</span>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-zinc-200 font-semibold text-[10px]">
                    {inq.topic}
                  </span>
                  {inq.orderId && (
                    <span className="font-mono text-[#e11d1d] font-bold text-[11px]">
                      {inq.orderId}
                    </span>
                  )}
                </div>
                <p className="text-zinc-600">{inq.message}</p>
              </div>

              <select
                value={inq.status}
                onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                className="bg-white border border-zinc-200 rounded-xl px-3 py-2 font-semibold capitalize shrink-0 cursor-pointer"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {/* 3. Video Reels CMS */}
      {subTab === 'videos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleCreateVideo}
            className="lg:col-span-4 admin-card rounded-2xl p-5 space-y-3 text-xs h-fit"
          >
            <h2 className="text-sm font-bold text-[#111113]">Add Homepage Video Reel</h2>
            <input
              required
              type="text"
              value={videoForm.tag}
              onChange={(e) => setVideoForm({ ...videoForm, tag: e.target.value })}
              placeholder="Tag (e.g. Unboxing)"
              className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
            />
            <input
              required
              type="text"
              value={videoForm.title}
              onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
              placeholder="Reel Title"
              className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
            />
            <input
              required
              type="text"
              value={videoForm.subtitle}
              onChange={(e) => setVideoForm({ ...videoForm, subtitle: e.target.value })}
              placeholder="Subtitle"
              className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
            />
            <div className="flex gap-2">
              <label className="px-3 py-2 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shrink-0">
                {uploadingReel ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                <span>{uploadingReel ? 'Uploading...' : 'ImageKit'}</span>
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  disabled={uploadingReel}
                  onChange={(e) => handleReelUpload(e.target.files?.[0])}
                />
              </label>
              <input
                required
                type="url"
                value={videoForm.videoUrl}
                onChange={(e) => setVideoForm({ ...videoForm, videoUrl: e.target.value })}
                placeholder="Or paste MP4 URL"
                className="flex-1 bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white font-bold uppercase tracking-wider cursor-pointer"
            >
              Publish Reel
            </button>
          </form>

          <div className="lg:col-span-8 admin-card rounded-2xl p-5 space-y-3">
            {videos.map((v) => (
              <div
                key={v.id}
                className="p-4 rounded-xl bg-[#f6f6f7] border border-zinc-200 flex items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-zinc-400">#{v.order}</span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-zinc-200 text-[10px] font-bold">
                      {v.tag}
                    </span>
                    <span className="font-bold text-[#111113]">{v.title}</span>
                  </div>
                  <p className="text-zinc-500 mt-0.5">{v.subtitle}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleVideo(v.id)}
                    className="p-2 rounded-lg bg-white border border-zinc-200 text-zinc-600 cursor-pointer"
                    title="Toggle visibility"
                  >
                    {v.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => removeVideo(v.id)}
                    className="p-2 rounded-lg bg-white border border-zinc-200 text-zinc-500 hover:text-[#e11d1d] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Newsletter */}
      {subTab === 'newsletter' && (
        <div className="admin-card rounded-2xl p-5">
          <div className="divide-y divide-zinc-100 text-xs">
            {subscribers.map((sub) => (
              <div key={sub.email} className="py-3 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-[#111113]">{sub.email}</span>
                  <span className="text-zinc-400 ml-3">Joined {sub.subscribedAt}</span>
                </div>
                <button
                  onClick={() => removeSubscriber(sub.email)}
                  className="p-1.5 rounded-lg border border-zinc-200 text-zinc-500 hover:text-[#e11d1d] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Audit Log */}
      {subTab === 'audit' && (
        <div className="admin-card rounded-2xl p-5">
          <div className="divide-y divide-zinc-100 text-xs">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <span className="font-bold text-[#111113]">{log.actor}</span>
                  <span className="text-zinc-600 mx-1.5">— {log.action}</span>
                  <span className="font-mono text-[#e11d1d] font-semibold">[{log.target}]</span>
                </div>
                <span className="text-[11px] text-zinc-400 font-mono shrink-0">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Store Settings */}
      {subTab === 'settings' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateSettings(settingsForm);
          }}
          className="admin-card rounded-2xl p-6 max-w-2xl space-y-4 text-xs"
        >
          <h2 className="text-base font-bold text-[#111113]">Global Storefront Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-zinc-600 mb-1">Brand Name</label>
              <input
                type="text"
                value={settingsForm.brandName}
                onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-zinc-600 mb-1">Support Phone</label>
              <input
                type="text"
                value={settingsForm.supportPhone}
                onChange={(e) => setSettingsForm({ ...settingsForm, supportPhone: e.target.value })}
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-zinc-600 mb-1">Support Email</label>
              <input
                type="email"
                value={settingsForm.supportEmail}
                onChange={(e) => setSettingsForm({ ...settingsForm, supportEmail: e.target.value })}
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-zinc-600 mb-1">Delivery Promise</label>
              <input
                type="text"
                value={settingsForm.deliveryPromise}
                onChange={(e) => setSettingsForm({ ...settingsForm, deliveryPromise: e.target.value })}
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-zinc-600 mb-1">Announcement Text</label>
            <input
              type="text"
              value={settingsForm.announcementText}
              onChange={(e) => setSettingsForm({ ...settingsForm, announcementText: e.target.value })}
              className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
            />
          </div>
          <label className="flex items-center gap-2.5 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={settingsForm.maintenanceMode}
              onChange={(e) => setSettingsForm({ ...settingsForm, maintenanceMode: e.target.checked })}
              className="accent-[#e11d1d]"
            />
            <span className="font-semibold text-[#111113]">Enable Maintenance Mode</span>
          </label>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white font-bold uppercase tracking-wider cursor-pointer"
          >
            Save Store Settings
          </button>
        </form>
      )}
    </div>
  );
};

export default OperationsTabs;
