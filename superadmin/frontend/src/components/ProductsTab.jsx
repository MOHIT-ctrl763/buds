import React, { useState, useEffect } from 'react';
import { useAdmin } from '../context/AdminContext';
import { adminApi } from '../lib/adminApi';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Eye,
  EyeOff,
  Package,
  Upload,
  Film,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';

const DEFAULT_SPEC_ROWS = [
  { key: 'Driver Size', value: '' },
  { key: 'Battery / Playback', value: '' },
  { key: 'Bluetooth Version', value: '' },
  { key: 'Active Noise Cancellation', value: '' },
  { key: 'Latency', value: '' },
  { key: 'Water Resistance', value: '' },
];

const EMPTY_FORM = {
  id: '',
  name: '',
  edition: '',
  tagline: '',
  category: 'Master Series',
  price: '',
  originalPrice: '',
  stock: 50,
  color: '',
  driver: '',
  battery: '',
  anc: '',
  latency: '',
  badge: '',
  images: ['', '', ''],
  highlightImages: ['', '', '', ''],
  videoUrl: '',
  description: '',
  showInLineup: true,
  specRows: DEFAULT_SPEC_ROWS,
};

const ProductsTab = ({ initialOpenAdd = false }) => {
  const { products, addProduct, updateProduct, removeProduct } = useAdmin();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(initialOpenAdd);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [uploadingSlot, setUploadingSlot] = useState(null); // 'img-0' | 'img-1' | 'img-2' | 'video'
  const [mediaError, setMediaError] = useState('');

  useEffect(() => {
    if (initialOpenAdd) {
      setEditingId(null);
      setForm(EMPTY_FORM);
      setModalOpen(true);
    }
  }, [initialOpenAdd]);

  const categories = ['All', 'Master Series', 'Haute Luxe', 'Everyday', 'Esports Pro'];

  const filtered = products.filter((p) => {
    const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      (p.edition || '').toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    const existingImages = Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : product.image
      ? [product.image]
      : [];
    const paddedImages = [existingImages[0] || '', existingImages[1] || '', existingImages[2] || ''];
    const existingHighlights = Array.isArray(product.highlightImages) ? product.highlightImages : [];
    const paddedHighlights = [
      existingHighlights[0] || '',
      existingHighlights[1] || '',
      existingHighlights[2] || '',
      existingHighlights[3] || '',
    ];

    const existingSpecs = product.specs && typeof product.specs === 'object' ? Object.entries(product.specs) : [];
    const specRows =
      existingSpecs.length > 0
        ? existingSpecs.map(([key, value]) => ({ key, value: String(value ?? '') }))
        : [
            { key: 'Driver Size', value: product.driver || '' },
            { key: 'Battery / Playback', value: product.battery || '' },
            { key: 'Bluetooth Version', value: product.bluetooth || '' },
            { key: 'Active Noise Cancellation', value: product.anc || '' },
            { key: 'Latency', value: product.latency || '' },
            { key: 'Water Resistance', value: product.waterproof || '' },
          ];

    setForm({
      id: product.id,
      name: product.name || '',
      edition: product.edition || '',
      tagline: product.tagline || '',
      category: product.category || 'Master Series',
      price: product.price ?? '',
      originalPrice: product.originalPrice ?? '',
      stock: product.stock ?? 0,
      color: product.color || '',
      driver: product.driver || '',
      battery: product.battery || '',
      anc: product.anc || '',
      latency: product.latency || '',
      badge: product.badge || '',
      images: paddedImages,
      highlightImages: paddedHighlights,
      videoUrl: product.videoUrl || '',
      description: product.description || '',
      showInLineup: product.showInLineup !== false,
      specRows,
    });
    setMediaError('');
    setModalOpen(true);
  };

  const handleImageUpload = async (slotIndex, file) => {
    if (!file) return;
    setUploadingSlot(`img-${slotIndex}`);
    setMediaError('');
    try {
      const url = await adminApi.uploadToImageKit(file, '/rocko-products/images');
      setForm((prev) => {
        const nextImages = [...prev.images];
        nextImages[slotIndex] = url;
        return { ...prev, images: nextImages };
      });
    } catch (err) {
      setMediaError(err.message || 'Image upload failed');
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleHighlightUpload = async (slotIndex, file) => {
    if (!file) return;
    setUploadingSlot(`hl-${slotIndex}`);
    setMediaError('');
    try {
      const url = await adminApi.uploadToImageKit(file, '/rocko-products/highlights');
      setForm((prev) => {
        const next = [...prev.highlightImages];
        next[slotIndex] = url;
        return { ...prev, highlightImages: next };
      });
    } catch (err) {
      setMediaError(err.message || 'Highlight image upload failed');
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleVideoUpload = async (file) => {
    if (!file) return;
    setUploadingSlot('video');
    setMediaError('');
    try {
      const url = await adminApi.uploadToImageKit(file, '/rocko-products/videos');
      setForm((prev) => ({ ...prev, videoUrl: url }));
    } catch (err) {
      setMediaError(err.message || 'Video upload failed');
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMediaError('');
    const cleanedImages = form.images.map((u) => u.trim()).filter(Boolean).slice(0, 3);
    const cleanedHighlights = form.highlightImages.map((u) => u.trim()).filter(Boolean).slice(0, 4);
    const specsObj = {};
    for (const row of form.specRows || []) {
      const k = (row.key || '').trim();
      const v = (row.value || '').trim();
      if (k && v) specsObj[k] = v;
    }
    const { specRows: _omitSpecRows, ...restForm } = form;
    const payload = {
      ...restForm,
      color: (form.color || '').trim() || 'Signature Black',
      images: cleanedImages,
      highlightImages: cleanedHighlights,
      image: cleanedImages[0] || '',
      videoUrl: (form.videoUrl || '').trim(),
      specs: specsObj,
    };
    try {
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await addProduct(payload);
      }
      setModalOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setMediaError(err.message || 'Failed to save product');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold tracking-[0.22em] text-[#e11d1d] uppercase">
            Catalog Management
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111113] mt-0.5">
            Products & Inventory ({products.length})
          </h1>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="admin-card rounded-2xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#e11d1d] text-white'
                  : 'bg-[#f6f6f7] text-zinc-600 hover:text-[#111113] border border-zinc-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, slug, edition..."
            className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl pl-9 pr-3 py-2 text-xs text-[#111113] focus:outline-none focus:border-[#e11d1d]"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="admin-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#f6f6f7] border-b border-zinc-200 text-zinc-500 uppercase text-[10.5px] tracking-wider">
                <th className="py-3.5 px-4 font-semibold">Product</th>
                <th className="py-3.5 px-4 font-semibold">Category</th>
                <th className="py-3.5 px-4 font-semibold">Pricing</th>
                <th className="py-3.5 px-4 font-semibold">Stock</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500">
                    No products match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((product) => (
                  <tr key={product.id} className="hover:bg-zinc-50/70">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-[#f6f6f7] border border-zinc-200 flex items-center justify-center overflow-hidden shrink-0">
                          {(product.images?.[0] || product.image) ? (
                            <img
                              src={product.images?.[0] || product.image}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Package className="w-4 h-4 text-zinc-400" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#111113] text-sm">{product.name}</span>
                            {product.badge && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-[#e11d1d] border border-red-200">
                                {product.badge}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[11px] text-zinc-400 font-mono">{product.id}</span>
                            <span className="text-[10px] text-zinc-500 font-medium">
                              • {(product.images?.length || (product.image ? 1 : 0))}/3 imgs
                            </span>
                            {product.videoUrl && (
                              <span className="text-[10px] text-purple-700 bg-purple-50 border border-purple-200 px-1.5 rounded font-semibold">
                                Video
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-zinc-700 block">{product.category}</span>
                      <span className="text-[11px] text-zinc-400">{product.color}</span>
                    </td>
                    <td className="py-3.5 px-4 price-nums">
                      <span className="font-bold text-[#111113] text-sm">
                        ₹{Number(product.price).toLocaleString()}
                      </span>
                      {product.originalPrice > product.price && (
                        <span className="block text-[11px] text-zinc-400 line-through">
                          ₹{Number(product.originalPrice).toLocaleString()}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block font-mono font-bold px-2.5 py-0.5 rounded-full text-[11px] ${
                          product.stock <= 15
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-zinc-100 text-zinc-700'
                        }`}
                      >
                        {product.stock} units
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          onClick={() => updateProduct(product.id, { isActive: !product.isActive })}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase cursor-pointer border ${
                            product.isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-zinc-100 text-zinc-500 border-zinc-200'
                          }`}
                        >
                          {product.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          <span>{product.isActive ? 'Live' : 'Hidden'}</span>
                        </button>
                        <button
                          onClick={() =>
                            updateProduct(product.id, { showInLineup: product.showInLineup === false })
                          }
                          className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase cursor-pointer border ${
                            product.showInLineup !== false
                              ? 'bg-red-50 text-[#e11d1d] border-red-200'
                              : 'bg-zinc-100 text-zinc-400 border-zinc-200'
                          }`}
                          title="Toggle visibility in Explore rocKo Lineup section"
                        >
                          {product.showInLineup !== false ? 'In Lineup' : 'Off Lineup'}
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openEditModal(product)}
                          className="p-2 rounded-lg border border-zinc-200 hover:border-[#111113] text-zinc-600 hover:text-[#111113] transition-colors cursor-pointer"
                          title="Edit product"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(product)}
                          className="p-2 rounded-lg border border-zinc-200 hover:border-red-400 text-zinc-500 hover:text-[#e11d1d] transition-colors cursor-pointer"
                          title="Remove product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-200 mb-5">
              <h2 className="text-lg font-bold text-[#111113]">
                {editingId ? 'Edit Product' : 'Add New Product to rocKo Catalog'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-zinc-100 text-zinc-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-zinc-600 mb-1">Product Name *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. rocKo Studio Max"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-600 mb-1">Slug / ID</label>
                  <input
                    type="text"
                    disabled={Boolean(editingId)}
                    value={form.id}
                    onChange={(e) => setForm({ ...form, id: e.target.value })}
                    placeholder="auto-generated if blank"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 font-mono disabled:opacity-60 focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-zinc-600 mb-1">Edition</label>
                  <input
                    type="text"
                    value={form.edition}
                    onChange={(e) => setForm({ ...form, edition: e.target.value })}
                    placeholder="e.g. Master Studio Edition"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-600 mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#e11d1d]"
                  >
                    <option value="Master Series">Master Series</option>
                    <option value="Haute Luxe">Haute Luxe</option>
                    <option value="Everyday">Everyday</option>
                    <option value="Esports Pro">Esports Pro</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-600 mb-1">Sale Price (₹) *</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="1999"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-600 mb-1">Original MRP (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                    placeholder="3499"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-zinc-600 mb-1">Stock Units *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-600 mb-1">Primary Color / Finish</label>
                  <input
                    type="text"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    placeholder="e.g. Glacier White"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-zinc-600 mb-1">Tagline *</label>
                  <input
                    required
                    type="text"
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    placeholder="Deep Bass. Clear Calls."
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-600 mb-1">Badge (Optional)</label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="Best Seller / Premium / Gaming"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>
              </div>

              {/* 3 Product Images (ImageKit) */}
              <div className="p-4 rounded-2xl bg-[#f6f6f7] border border-zinc-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#111113] flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-[#e11d1d]" />
                    <span>Product Images (3 Slots via ImageKit)</span>
                  </span>
                  <span className="text-[10px] text-zinc-500">Slot 1 is Primary Thumbnail</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[0, 1, 2].map((idx) => {
                    const url = form.images[idx] || '';
                    const isUploading = uploadingSlot === `img-${idx}`;
                    return (
                      <div key={idx} className="bg-white border border-zinc-200 rounded-xl p-2.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase text-zinc-500">
                            Image {idx + 1} {idx === 0 ? '(Main)' : ''}
                          </span>
                          {url && (
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => {
                                  const next = [...prev.images];
                                  next[idx] = '';
                                  return { ...prev, images: next };
                                })
                              }
                              className="text-[10px] text-[#e11d1d] font-semibold hover:underline cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>

                        <div className="aspect-square rounded-lg bg-[#f6f6f7] border border-zinc-200 flex items-center justify-center overflow-hidden">
                          {url ? (
                            <img src={url} alt={`Slot ${idx + 1}`} className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="w-5 h-5 text-zinc-300" />
                          )}
                        </div>

                        <label className="w-full py-1.5 px-2 rounded-lg bg-[#111113] hover:bg-[#e11d1d] text-white text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition-colors">
                          {isUploading ? (
                            <>
                              <Loader2 className="w-3 h-3 animate-spin" />
                              <span>Uploading...</span>
                            </>
                          ) : (
                            <>
                              <Upload className="w-3 h-3" />
                              <span>Upload</span>
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={Boolean(uploadingSlot)}
                            onChange={(e) => handleImageUpload(idx, e.target.files?.[0])}
                          />
                        </label>

                        <input
                          type="url"
                          value={url}
                          onChange={(e) =>
                            setForm((prev) => {
                              const next = [...prev.images];
                              next[idx] = e.target.value;
                              return { ...prev, images: next };
                            })
                          }
                          placeholder="Or paste Image URL"
                          className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-lg px-2 py-1 text-[10px] focus:outline-none focus:border-[#e11d1d]"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4 Quick Product Highlights (ImageKit) */}
              <div className="p-4 rounded-2xl bg-[#f6f6f7] border border-zinc-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#111113] flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-[#e11d1d]" />
                    <span>Quick Product Highlights (Up to 4 Banners via ImageKit)</span>
                  </span>
                  <span className="text-[10px] text-zinc-500">Shown below product details</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[0, 1, 2, 3].map((idx) => {
                    const url = form.highlightImages[idx] || '';
                    const isUploading = uploadingSlot === `hl-${idx}`;
                    return (
                      <div key={idx} className="bg-white border border-zinc-200 rounded-xl p-2 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase text-zinc-500">
                            Banner {idx + 1}
                          </span>
                          {url && (
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => {
                                  const next = [...prev.highlightImages];
                                  next[idx] = '';
                                  return { ...prev, highlightImages: next };
                                })
                              }
                              className="text-[10px] text-[#e11d1d] font-semibold hover:underline cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>

                        <div className="aspect-[4/3] rounded-lg bg-[#f6f6f7] border border-zinc-200 flex items-center justify-center overflow-hidden">
                          {url ? (
                            <img src={url} alt={`Highlight ${idx + 1}`} className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-zinc-300" />
                          )}
                        </div>

                        <label className="w-full py-1.5 px-2 rounded-lg bg-[#111113] hover:bg-[#e11d1d] text-white text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition-colors">
                          {isUploading ? (
                            <>
                              <Loader2 className="w-3 h-3 animate-spin" />
                              <span>Uploading...</span>
                            </>
                          ) : (
                            <>
                              <Upload className="w-3 h-3" />
                              <span>Upload</span>
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={Boolean(uploadingSlot)}
                            onChange={(e) => handleHighlightUpload(idx, e.target.files?.[0])}
                          />
                        </label>

                        <input
                          type="url"
                          value={url}
                          onChange={(e) =>
                            setForm((prev) => {
                              const next = [...prev.highlightImages];
                              next[idx] = e.target.value;
                              return { ...prev, highlightImages: next };
                            })
                          }
                          placeholder="Or paste URL"
                          className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-lg px-2 py-1 text-[10px] focus:outline-none focus:border-[#e11d1d]"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 1 Product Video (ImageKit) */}
              <div className="p-4 rounded-2xl bg-[#f6f6f7] border border-zinc-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#111113] flex items-center gap-1.5">
                    <Film className="w-4 h-4 text-[#e11d1d]" />
                    <span>Product Showcase Video (1 Video via ImageKit)</span>
                  </span>
                  {form.videoUrl && (
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, videoUrl: '' }))}
                      className="text-[10px] text-[#e11d1d] font-semibold hover:underline cursor-pointer"
                    >
                      Remove Video
                    </button>
                  )}
                </div>

                {form.videoUrl && (
                  <video
                    src={form.videoUrl}
                    controls
                    className="w-full max-h-44 rounded-xl bg-black border border-zinc-200"
                  />
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="px-4 py-2 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-colors">
                    {uploadingSlot === 'video' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Uploading Video...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Video</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      disabled={Boolean(uploadingSlot)}
                      onChange={(e) => handleVideoUpload(e.target.files?.[0])}
                    />
                  </label>
                  <input
                    type="url"
                    value={form.videoUrl}
                    onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                    placeholder="Or paste ImageKit / MP4 Video URL"
                    className="flex-1 bg-white border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>
              </div>

              {mediaError && (
                <p className="text-xs text-[#e11d1d] font-semibold">{mediaError}</p>
              )}

              {/* Dynamic Specifications Builder */}
              <div className="p-4 rounded-2xl bg-[#f6f6f7] border border-zinc-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#111113] block">
                      Laboratory Specifications (Key → Value)
                    </span>
                    <span className="text-[10px] text-zinc-500">
                      Shown in the Specifications table on the product page
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        specRows: [...(prev.specRows || []), { key: '', value: '' }],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#111113] hover:bg-[#e11d1d] text-white text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Spec</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {(form.specRows || []).map((row, idx) => (
                    <div key={idx} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center">
                      <input
                        type="text"
                        value={row.key}
                        onChange={(e) =>
                          setForm((prev) => {
                            const next = [...(prev.specRows || [])];
                            next[idx] = { ...next[idx], key: e.target.value };
                            return { ...prev, specRows: next };
                          })
                        }
                        placeholder="Spec name (e.g. Driver Size)"
                        className="bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#e11d1d]"
                      />
                      <input
                        type="text"
                        value={row.value}
                        onChange={(e) =>
                          setForm((prev) => {
                            const next = [...(prev.specRows || [])];
                            next[idx] = { ...next[idx], value: e.target.value };
                            return { ...prev, specRows: next };
                          })
                        }
                        placeholder="Value (e.g. 13mm Dynamic)"
                        className="bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#e11d1d]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            specRows: (prev.specRows || []).filter((_, i) => i !== idx),
                          }))
                        }
                        className="p-2 rounded-lg text-zinc-400 hover:text-[#e11d1d] hover:bg-red-50 cursor-pointer transition-colors"
                        title="Remove row"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-zinc-600 mb-1">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Acoustic engineering details..."
                  className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl p-3 focus:outline-none focus:border-[#e11d1d]"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={form.showInLineup !== false}
                  onChange={(e) => setForm({ ...form, showInLineup: e.target.checked })}
                  className="accent-[#e11d1d]"
                />
                <span className="font-semibold text-[#111113]">
                  Show in Homepage "Explore rocKo Lineup" Deck
                </span>
              </label>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 text-zinc-600 font-semibold hover:bg-zinc-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 max-w-sm w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-[#111113] mb-2">Remove Product?</h3>
            <p className="text-xs text-zinc-500 mb-5">
              Are you sure you want to permanently remove{' '}
              <span className="font-bold text-[#111113]">{deleteTarget.name}</span> from the
              catalog?
            </p>
            <div className="flex items-center justify-end gap-2.5 text-xs">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-zinc-200 font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  removeProduct(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#e11d1d] text-white font-bold hover:bg-red-700 cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsTab;
