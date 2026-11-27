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
    ctaText: 'SHOP NOW',
    ctaLink: '/products',
    badge: '',
    bgClass: 'bg-gradient-to-r from-[#b91c1c] via-[#dc2626] to-[#991b1b]',
    watermark: 'rocKo',
    image: '',
  });

  const handleSlideImageUpload = async (file) => {
    if (!file) return;
    setUploadingSlideImg(true);
    try {
      const url = await adminApi.uploadToImageKit(file, '/rocko-carousel');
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
      ctaText: 'SHOP NOW',
      ctaLink: '/products',
      badge: '',
      bgClass: 'bg-gradient-to-r from-[#b91c1c] via-[#dc2626] to-[#991b1b]',
      watermark: 'rocKo',
      image: '',
    });
  };
  const [settingsForm, setSettingsForm] = useState({
    brandName: 'rocKo Atelier',
    announcementText: '',
    supportPhone: '',
    supportEmail: '',
    deliveryPromise: '',
    maintenanceMode: false,
  });

  useEffect(() => {
    if (settings) {
      setSettingsForm({
        brandName: settings.brandName || 'rocKo Atelier',
        announcementText: settings.announcementText || '',
        supportPhone: settings.supportPhone || '',
        supportEmail: settings.supportEmail || '',
        deliveryPromise: settings.deliveryPromise || '',
        maintenanceMode: Boolean(settings.maintenanceMode),
      });
    }
  }, [settings]);

  const handleReelUpload = async (file) => {
    if (!file) return;
    setUploadingReel(true);
    try {
      const url = await adminApi.uploadToImageKit(file, '/rocko-reels');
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
                      ctaText: 'SHOP NOW',
                      ctaLink: '/products',
                      badge: '',
                      bgClass: 'bg-gradient-to-r from-[#b91c1c] via-[#dc2626] to-[#991b1b]',
                      watermark: 'rocKo',
                      image: '',
                    });
                  }}
                  className="text-[11px] text-[#e11d1d] font-semibold cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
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
              <select
                value={slideForm.bgClass}
                onChange={(e) => setSlideForm({ ...slideForm, bgClass: e.target.value })}
                className="bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              >
                <option value="bg-gradient-to-r from-[#b91c1c] via-[#dc2626] to-[#991b1b]">Crimson Red (boAt)</option>
                <option value="bg-gradient-to-r from-[#111113] via-[#1f1f24] to-[#111113]">Obsidian Black</option>
                <option value="bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0f172a]">Midnight Slate</option>
                <option value="bg-gradient-to-r from-[#052e16] via-[#14532d] to-[#052e16]">Esports Emerald</option>
                <option value="bg-gradient-to-r from-[#27272a] via-[#3f3f46] to-[#18181b]">Graphite Pearl</option>
              </select>
            </div>

            <input
              type="text"
              value={slideForm.eyebrow}
              onChange={(e) => setSlideForm({ ...slideForm, eyebrow: e.target.value })}
              placeholder="Eyebrow (e.g. MASTER STUDIO EDITION)"
              className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
            />
            <input
              required
              type="text"
              value={slideForm.title}
              onChange={(e) => setSlideForm({ ...slideForm, title: e.target.value })}
              placeholder="Headline * (e.g. UP TO 45% OFF)"
              className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
            />
            <input
              type="text"
              value={slideForm.subtitle}
              onChange={(e) => setSlideForm({ ...slideForm, subtitle: e.target.value })}
              placeholder="Subtitle (e.g. 12.5mm Titanium • 38dB ANC)"
              className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
            />

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={slideForm.ctaText}
                onChange={(e) => setSlideForm({ ...slideForm, ctaText: e.target.value })}
                placeholder="CTA Text (SHOP NOW)"
                className="bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
              <input
                type="text"
                value={slideForm.ctaLink}
                onChange={(e) => setSlideForm({ ...slideForm, ctaLink: e.target.value })}
                placeholder="Link (/products)"
                className="bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={slideForm.badge}
                onChange={(e) => setSlideForm({ ...slideForm, badge: e.target.value })}
                placeholder="Top Badge (Optional)"
                className="bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
              <input
                type="text"
                value={slideForm.watermark}
                onChange={(e) => setSlideForm({ ...slideForm, watermark: e.target.value })}
                placeholder="Watermark (rocKo)"
                className="bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
            </div>

            <div className="flex gap-2">
              <label className="px-3 py-2 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shrink-0">
                {uploadingSlideImg ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                <span>{uploadingSlideImg ? 'Uploading...' : 'ImageKit'}</span>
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
                placeholder="Slide Image URL *"
                className="flex-1 bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white font-bold uppercase tracking-wider cursor-pointer"
            >
              {editingSlideId ? 'Update Slide' : 'Publish Slide'}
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
                        <span className="font-bold text-[#111113] truncate">{slide.title}</span>
                      </div>
                      <p className="text-zinc-500 truncate">{slide.subtitle}</p>
                      <span className="text-[10px] font-mono text-[#e11d1d]">{slide.ctaLink}</span>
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
                          ctaText: slide.ctaText || 'SHOP NOW',
                          ctaLink: slide.ctaLink || '/products',
                          badge: slide.badge || '',
                          bgClass: slide.bgClass || 'bg-gradient-to-r from-[#b91c1c] via-[#dc2626] to-[#991b1b]',
                          watermark: slide.watermark || 'rocKo',
                          image: slide.image || '',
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
