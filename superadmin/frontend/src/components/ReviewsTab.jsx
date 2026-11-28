import React, { useState, useMemo } from 'react';
import { useAdmin } from '../context/AdminContext';
import {
  Star,
  Plus,
  CheckCircle2,
  XCircle,
  Trash2,
  ShieldCheck,
  MessageSquareText,
  X,
} from 'lucide-react';

const ReviewsTab = () => {
  const { reviews, products, addReview, updateReviewStatus, removeReview } = useAdmin();

  const [statusFilter, setStatusFilter] = useState('all');
  const [productFilter, setProductFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    productId: '',
    userName: '',
    userEmail: '',
    rating: 5,
    title: '',
    comment: '',
    verifiedPurchase: true,
  });

  const filteredReviews = useMemo(() => {
    return (reviews || []).filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (productFilter !== 'all' && r.productId !== productFilter) return false;
      return true;
    });
  }, [reviews, statusFilter, productFilter]);

  const stats = useMemo(() => {
    const list = reviews || [];
    const approved = list.filter((r) => r.status === 'approved');
    const avg =
      approved.length > 0
        ? (approved.reduce((acc, r) => acc + Number(r.rating || 0), 0) / approved.length).toFixed(1)
        : '0.0';
    return {
      total: list.length,
      approved: approved.length,
      hidden: list.filter((r) => r.status !== 'approved').length,
      avg,
    };
  }, [reviews]);

  const handleOpenAdd = () => {
    setForm({
      productId: products?.[0]?.id || '',
      userName: '',
      userEmail: '',
      rating: 5,
      title: '',
      comment: '',
      verifiedPurchase: true,
    });
    setShowAddModal(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.productId || !form.userName.trim() || !form.comment.trim()) return;
    setSubmitting(true);
    try {
      await addReview(form);
      setShowAddModal(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111113] tracking-tight">Product Reviews</h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Moderate customer reviews or add manual launch reviews. Product ratings auto-sync.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#111113] hover:bg-[#27272a] text-white text-xs font-bold shadow-sm cursor-pointer transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Review</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-4">
          <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">Total Reviews</p>
          <p className="text-2xl font-bold text-[#111113] mt-1">{stats.total}</p>
        </div>
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-4">
          <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">Published</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.approved}</p>
        </div>
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-4">
          <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">Hidden / Rejected</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{stats.hidden}</p>
        </div>
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-4">
          <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">Avg Rating</p>
          <p className="text-2xl font-bold text-[#111113] mt-1 inline-flex items-center gap-1.5">
            {stats.avg}
            <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-zinc-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {['all', 'approved', 'pending', 'rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-colors ${
                statusFilter === st
                  ? 'bg-[#111113] text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <select
          value={productFilter}
          onChange={(e) => setProductFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-medium text-[#111113] bg-white focus:outline-none focus:border-[#111113]"
        >
          <option value="all">All Products</option>
          {(products || []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Reviews List */}
      <div className="space-y-3">
        {filteredReviews.length === 0 ? (
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-10 text-center">
            <MessageSquareText className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-zinc-600">No reviews match this filter.</p>
            <p className="text-xs text-zinc-400 mt-1">
              Customer reviews submitted on product pages will appear here automatically.
            </p>
          </div>
        ) : (
          filteredReviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white rounded-2xl border border-zinc-200/80 p-4 sm:p-5 flex flex-col md:flex-row md:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#111113]">
                    {rev.productName || rev.productId}
                  </span>
                  <span className="text-zinc-300">•</span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      rev.status === 'approved'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : rev.status === 'rejected'
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {rev.status}
                  </span>
                  {rev.verifiedPurchase && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                      <ShieldCheck className="w-3 h-3" />
                      Verified Buyer
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[10px] font-semibold">
                    {rev.source === 'admin' ? 'Admin Added' : 'Customer'}
                  </span>
                </div>

                {rev.title && <p className="text-sm font-bold text-[#111113]">{rev.title}</p>}
                <p className="text-xs text-zinc-600 leading-relaxed">{rev.comment}</p>
                <p className="text-[11px] text-zinc-400">
                  By <span className="font-semibold text-zinc-600">{rev.userName}</span>
                  {rev.userEmail ? ` (${rev.userEmail})` : ''} •{' '}
                  {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString('en-IN') : ''}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {rev.status !== 'approved' && (
                  <button
                    onClick={() => updateReviewStatus(rev.id, 'approved')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold cursor-pointer transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Approve
                  </button>
                )}
                {rev.status === 'approved' && (
                  <button
                    onClick={() => updateReviewStatus(rev.id, 'rejected')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold cursor-pointer transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Hide
                  </button>
                )}
                <button
                  onClick={() => removeReview(rev.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Manual Review Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#111113]">Add Product Review</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg hover:bg-zinc-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                  Product
                </label>
                <select
                  value={form.productId}
                  onChange={(e) => setForm({ ...form, productId: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs font-medium bg-white"
                >
                  {(products || []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                    Reviewer Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aarav Sharma"
                    value={form.userName}
                    onChange={(e) => setForm({ ...form, userName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                    Rating (1-5)
                  </label>
                  <select
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs bg-white"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} ★
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                  Headline (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Insane bass & ANC!"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                  Review Comment
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Write customer feedback..."
                  value={form.comment}
                  onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs resize-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.verifiedPurchase}
                  onChange={(e) => setForm({ ...form, verifiedPurchase: e.target.checked })}
                  className="rounded border-zinc-300"
                />
                <span>Mark as Verified Buyer</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#111113] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Publish Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewsTab;
