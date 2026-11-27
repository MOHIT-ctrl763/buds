import React from 'react';
import { useAdmin } from '../context/AdminContext';
import {
  IndianRupee,
  ShoppingBag,
  Package,
  Users,
  AlertTriangle,
  ArrowUpRight,
  MessageSquare,
  Plus,
  Clock,
} from 'lucide-react';

const STATUS_BADGE = {
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  calibrating: 'bg-amber-50 text-amber-700 border-amber-200',
  shipped: 'bg-purple-50 text-purple-700 border-purple-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const OverviewTab = ({ onNavigate }) => {
  const { products, orders, users, inquiries, subscribers, auditLogs } = useAdmin();

  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const activeProducts = products.filter((p) => p.isActive).length;
  const lowStockProducts = products.filter((p) => p.stock <= 15);
  const openInquiries = inquiries.filter((i) => i.status !== 'resolved').length;

  const statusCounts = ['confirmed', 'calibrating', 'shipped', 'delivered', 'cancelled'].map(
    (status) => ({
      status,
      count: orders.filter((o) => o.status === status).length,
    })
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold tracking-[0.22em] text-[#e11d1d] uppercase">
            rocKo Atelier Command
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111113] mt-0.5">
            Executive Overview
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('products', { openAdd: true })}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Product</span>
          </button>
          <button
            onClick={() => onNavigate('orders')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-zinc-200 hover:border-zinc-400 text-[#111113] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <span>View Orders</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="admin-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-zinc-500">Gross Revenue</span>
            <div className="w-9 h-9 rounded-xl bg-red-50 text-[#e11d1d] flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#111113] price-nums">
            ₹{totalRevenue.toLocaleString()}
          </p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">
            Across {orders.length} active acquisitions
          </p>
        </div>

        <div className="admin-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-zinc-500">Total Orders</span>
            <div className="w-9 h-9 rounded-xl bg-zinc-100 text-[#111113] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#111113] price-nums">{orders.length}</p>
          <p className="text-[11px] text-zinc-500 mt-1">
            {orders.filter((o) => o.status === 'confirmed' || o.status === 'calibrating').length}{' '}
            awaiting dispatch
          </p>
        </div>

        <div className="admin-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-zinc-500">Catalog Products</span>
            <div className="w-9 h-9 rounded-xl bg-zinc-100 text-[#111113] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#111113] price-nums">{products.length}</p>
          <p className="text-[11px] text-zinc-500 mt-1">
            {activeProducts} live • {lowStockProducts.length} low stock
          </p>
        </div>

        <div className="admin-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-zinc-500">Users & VIPs</span>
            <div className="w-9 h-9 rounded-xl bg-zinc-100 text-[#111113] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#111113] price-nums">{users.length}</p>
          <p className="text-[11px] text-zinc-500 mt-1">
            {subscribers.length} newsletter • {openInquiries} open tickets
          </p>
        </div>
      </div>

      {/* Middle Row: Order Pipeline & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Orders */}
        <div className="lg:col-span-8 admin-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#111113]">Recent Acquisitions</h2>
            <button
              onClick={() => onNavigate('orders')}
              className="text-xs font-semibold text-[#e11d1d] hover:underline cursor-pointer"
            >
              Manage all
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 text-zinc-500 uppercase text-[10.5px] tracking-wider">
                  <th className="pb-2.5 font-semibold">Order ID</th>
                  <th className="pb-2.5 font-semibold">Customer</th>
                  <th className="pb-2.5 font-semibold">Items</th>
                  <th className="pb-2.5 font-semibold">Total</th>
                  <th className="pb-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.orderId} className="hover:bg-zinc-50/70">
                    <td className="py-3 font-mono font-bold text-[#111113]">{order.orderId}</td>
                    <td className="py-3">
                      <span className="font-semibold text-[#111113] block">
                        {order.customer.firstName} {order.customer.lastName}
                      </span>
                      <span className="text-[11px] text-zinc-400">{order.shippingAddress.city}</span>
                    </td>
                    <td className="py-3 text-zinc-600">
                      {order.items.reduce((s, i) => s + i.quantity, 0)} unit(s)
                    </td>
                    <td className="py-3 font-bold text-[#111113] price-nums">
                      ₹{order.totalAmount.toLocaleString()}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          STATUS_BADGE[order.status] || 'bg-zinc-100 text-zinc-700'
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Pipeline + Low Stock + Audit */}
        <div className="lg:col-span-4 space-y-5">
          <div className="admin-card rounded-2xl p-5">
            <h2 className="text-base font-bold text-[#111113] mb-3">Fulfillment Pipeline</h2>
            <div className="space-y-2.5">
              {statusCounts.map(({ status, count }) => {
                const pct = orders.length ? Math.round((count / orders.length) * 100) : 0;
                return (
                  <div key={status}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="capitalize font-medium text-zinc-700">{status}</span>
                      <span className="font-bold text-[#111113] price-nums">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#e11d1d] rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="admin-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-[#111113] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Low Stock Alerts</span>
              </h2>
              <span className="text-[11px] font-semibold text-zinc-400">≤ 15 units</span>
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-zinc-500">All products are well-stocked.</p>
            ) : (
              <div className="space-y-2">
                {lowStockProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs"
                  >
                    <span className="font-semibold text-[#111113]">{p.name}</span>
                    <span className="font-mono font-bold text-amber-700">{p.stock} left</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Open Inquiries & Recent Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="admin-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-[#111113] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#e11d1d]" />
              <span>Concierge Desk Queue</span>
            </h2>
            <button
              onClick={() => onNavigate('operations')}
              className="text-xs font-semibold text-[#e11d1d] hover:underline cursor-pointer"
            >
              Open queue
            </button>
          </div>
          <div className="space-y-2.5">
            {inquiries.slice(0, 3).map((inq) => (
              <div key={inq.id} className="p-3 rounded-xl bg-[#f6f6f7] border border-zinc-200 text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-[#111113]">{inq.name}</span>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-white border border-zinc-200 text-zinc-700">
                    {inq.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-zinc-500 line-clamp-1">{inq.message}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-[#111113] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#e11d1d]" />
              <span>Recent Super Admin Activity</span>
            </h2>
          </div>
          <div className="space-y-2.5">
            {auditLogs.slice(0, 4).map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between p-3 rounded-xl bg-[#f6f6f7] border border-zinc-200 text-xs"
              >
                <div>
                  <span className="font-semibold text-[#111113]">{log.action}</span>
                  <span className="text-zinc-500 ml-1.5">({log.target})</span>
                </div>
                <span className="text-[10px] text-zinc-400 font-mono">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverviewTab;
