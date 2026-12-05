import React, { useState, useEffect } from 'react';
import { useAdmin } from '../context/AdminContext';
import { Search, Eye, X, MapPin, CreditCard, Sparkles, Trash2, Printer, Truck, FastForward } from 'lucide-react';
import { printOrderInvoice } from '../lib/printInvoice';

const STATUS_OPTIONS = ['confirmed', 'calibrating', 'shipped', 'delivered', 'cancelled'];
const COURIER_OPTIONS = ['Delhivery Express', 'BlueDart Air', 'Xpressbees', 'DTDC Prime'];
const CHECKPOINT_OPTIONS = [
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'calibrating', label: 'Packed & QA' },
  { value: 'shipped', label: 'Shipped (Generate Test AWB)' },
  { value: 'in_transit', label: 'In Transit' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
];

const STATUS_BADGE = {
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  calibrating: 'bg-amber-50 text-amber-700 border-amber-200',
  shipped: 'bg-purple-50 text-purple-700 border-purple-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const OrdersTab = () => {
  const {
    orders,
    settings,
    updateOrderStatus,
    updateOrderShipping,
    updatePaymentStatus,
    updateReturnStatus,
    deleteOrder,
  } = useAdmin();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [shipCourier, setShipCourier] = useState('Delhivery Express');
  const [shipAwb, setShipAwb] = useState('');
  const [shipCheckpoint, setShipCheckpoint] = useState('shipped');
  const [shipLocation, setShipLocation] = useState('');
  const [shipNote, setShipNote] = useState('');
  const [shipBusy, setShipBusy] = useState(false);

  const activeOrder = selectedOrder
    ? orders.find((o) => o.orderId === selectedOrder.orderId) || selectedOrder
    : null;

  useEffect(() => {
    if (!activeOrder) return;
    setShipCourier(activeOrder.shipping?.courier || 'Delhivery Express');
    setShipAwb(activeOrder.shipping?.awb || '');
    setShipCheckpoint(
      activeOrder.status === 'confirmed'
        ? 'calibrating'
        : activeOrder.status === 'calibrating'
        ? 'shipped'
        : activeOrder.status === 'shipped'
        ? 'in_transit'
        : activeOrder.status || 'shipped'
    );
    setShipLocation('');
    setShipNote('');
  }, [activeOrder?.orderId, activeOrder?.status, activeOrder?.shipping?.awb]);

  const filtered = orders.filter((order) => {
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      order.orderId.toLowerCase().includes(q) ||
      (order.shipping?.awb || '').toLowerCase().includes(q) ||
      `${order.customer.firstName} ${order.customer.lastName}`.toLowerCase().includes(q) ||
      order.customer.email.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold tracking-[0.22em] text-[#e11d1d] uppercase">
          Fulfillment & Dispatch
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#111113] mt-0.5">
          All Orders ({orders.length})
        </h1>
      </div>

      {/* Filters */}
      <div className="admin-card rounded-2xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {['All', ...STATUS_OPTIONS].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#e11d1d] text-white'
                  : 'bg-[#f6f6f7] text-zinc-600 hover:text-[#111113] border border-zinc-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order ID, customer, email..."
            className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl pl-9 pr-3 py-2 text-xs text-[#111113] focus:outline-none focus:border-[#e11d1d]"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="admin-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#f6f6f7] border-b border-zinc-200 text-zinc-500 uppercase text-[10.5px] tracking-wider">
                <th className="py-3.5 px-4 font-semibold">Order ID</th>
                <th className="py-3.5 px-4 font-semibold">Customer</th>
                <th className="py-3.5 px-4 font-semibold">Items</th>
                <th className="py-3.5 px-4 font-semibold">Payment</th>
                <th className="py-3.5 px-4 font-semibold">Total</th>
                <th className="py-3.5 px-4 font-semibold">Order Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-500">
                    No orders match your criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.orderId} className="hover:bg-zinc-50/70">
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-[#111113] block">
                        {order.orderId}
                      </span>
                      {order.shipping?.awb && (
                        <span className="text-[10px] font-mono text-purple-700 font-semibold block">
                          AWB: {order.shipping.awb}
                        </span>
                      )}
                      <span className="text-[11px] text-zinc-400">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-[#111113] block">
                        {order.customer.firstName} {order.customer.lastName}
                      </span>
                      <span className="text-[11px] text-zinc-400">{order.customer.email}</span>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-600">
                      {order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="uppercase font-bold text-[11px] text-[#111113] block">
                        {order.paymentMethod}
                      </span>
                      <span
                        className={`text-[10px] font-semibold uppercase ${
                          order.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#111113] price-nums">
                      ₹{order.totalAmount.toLocaleString()}
                      {order.promoCode && (
                        <span className="block text-[10px] text-emerald-600 font-mono">
                          {order.promoCode}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.orderId, e.target.value)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize border cursor-pointer focus:outline-none ${
                          STATUS_BADGE[order.status] || 'bg-zinc-100 text-zinc-700'
                        }`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {order.returnRequest?.status && order.returnRequest.status !== 'none' && (
                        <span className="mt-1 inline-block px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold uppercase">
                          Return: {order.returnRequest.status}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => printOrderInvoice(order, settings || {})}
                          className="p-1.5 rounded-lg border border-zinc-200 hover:border-[#111113] text-zinc-600 hover:text-[#111113] cursor-pointer"
                          title="Print Invoice"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-200 hover:border-[#111113] text-xs font-semibold text-[#111113] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete order ${order.orderId}?`)) {
                              deleteOrder(order.orderId);
                            }
                          }}
                          className="p-1.5 rounded-lg border border-zinc-200 hover:border-red-400 text-zinc-500 hover:text-[#e11d1d] cursor-pointer"
                          title="Delete order"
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

      {/* Order Detail Modal */}
      {activeOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl text-xs">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-200 mb-5">
              <div>
                <span className="text-[10px] font-mono uppercase text-[#e11d1d] font-bold">
                  Acquisition Record
                </span>
                <h2 className="text-lg font-bold text-[#111113] font-mono">
                  {activeOrder.orderId}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => printOrderInvoice(activeOrder, settings || {})}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111113] hover:bg-[#e11d1d] text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Invoice</span>
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-1.5 rounded-lg hover:bg-zinc-100 text-zinc-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div className="p-3.5 rounded-xl bg-[#f6f6f7] border border-zinc-200">
                <span className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-1 mb-1.5">
                  <MapPin className="w-3 h-3 text-[#e11d1d]" />
                  Recipient & Shipping
                </span>
                <p className="font-bold text-[#111113]">
                  {activeOrder.customer.firstName} {activeOrder.customer.lastName}
                </p>
                <p className="text-zinc-600">{activeOrder.customer.email}</p>
                <p className="text-zinc-600 mb-1.5">{activeOrder.customer.phone}</p>
                <p className="text-zinc-500">
                  {activeOrder.shippingAddress.address}, {activeOrder.shippingAddress.city},{' '}
                  {activeOrder.shippingAddress.state} - {activeOrder.shippingAddress.pincode}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#f6f6f7] border border-zinc-200 space-y-2.5">
                <span className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-1">
                  <CreditCard className="w-3 h-3 text-[#e11d1d]" />
                  Settlement & Status
                </span>
                <div>
                  <label className="block text-[10px] text-zinc-500 mb-1">Order Status</label>
                  <select
                    value={activeOrder.status}
                    onChange={(e) => updateOrderStatus(activeOrder.orderId, e.target.value)}
                    className="w-full bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 font-semibold capitalize"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-500 mb-1">Payment Status</label>
                  <select
                    value={activeOrder.paymentStatus}
                    onChange={(e) => updatePaymentStatus(activeOrder.orderId, e.target.value)}
                    className="w-full bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 font-semibold capitalize"
                  >
                    <option value="pending">pending</option>
                    <option value="paid">paid</option>
                    <option value="failed">failed</option>
                    <option value="refunded">refunded</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Shipping & Test AWB Simulator */}
            <div className="mb-5 p-4 rounded-xl bg-[#f6f6f7] border border-zinc-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-[#e11d1d]" />
                    Built-In Test Shipping & Tracking
                  </span>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    {activeOrder.shipping?.awb ? (
                      <>
                        Active AWB:{' '}
                        <span className="font-mono font-bold text-[#111113]">
                          {activeOrder.shipping.awb}
                        </span>{' '}
                        ({activeOrder.shipping.courier || 'Delhivery Express'})
                      </>
                    ) : (
                      'AWB auto-generates automatically when shipped'
                    )}
                  </p>
                </div>

                {activeOrder.status !== 'cancelled' && activeOrder.status !== 'delivered' && (
                  <button
                    type="button"
                    disabled={shipBusy}
                    onClick={async () => {
                      setShipBusy(true);
                      await updateOrderShipping(activeOrder.orderId, {
                        simulateNext: true,
                        courier: shipCourier,
                      });
                      setShipBusy(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111113] hover:bg-[#e11d1d] text-white text-[11px] font-bold cursor-pointer transition-colors disabled:opacity-60"
                  >
                    <FastForward className="w-3.5 h-3.5" />
                    <span>{shipBusy ? 'Updating...' : 'Simulate Next Step'}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] text-zinc-500 mb-1">Courier Partner</label>
                  <select
                    value={shipCourier}
                    onChange={(e) => setShipCourier(e.target.value)}
                    className="w-full bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 font-semibold"
                  >
                    {COURIER_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-500 mb-1">
                    Test AWB Number (blank = auto)
                  </label>
                  <input
                    type="text"
                    value={shipAwb}
                    onChange={(e) => setShipAwb(e.target.value.toUpperCase())}
                    placeholder="Auto-generate AUD-TRK-XXXXXX"
                    className="w-full bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-500 mb-1">Tracking Milestone</label>
                  <select
                    value={shipCheckpoint}
                    onChange={(e) => setShipCheckpoint(e.target.value)}
                    className="w-full bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 font-semibold"
                  >
                    {CHECKPOINT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-500 mb-1">
                    Hub Location (optional)
                  </label>
                  <input
                    type="text"
                    value={shipLocation}
                    onChange={(e) => setShipLocation(e.target.value)}
                    placeholder={`e.g. ${activeOrder.shippingAddress?.city || 'Mumbai'} Hub`}
                    className="w-full bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={shipNote}
                  onChange={(e) => setShipNote(e.target.value)}
                  placeholder="Optional tracking scan note..."
                  className="flex-1 bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5"
                />
                <button
                  type="button"
                  disabled={shipBusy}
                  onClick={async () => {
                    setShipBusy(true);
                    await updateOrderShipping(activeOrder.orderId, {
                      courier: shipCourier,
                      awb: shipAwb,
                      checkpointStatus: shipCheckpoint,
                      location: shipLocation,
                      note: shipNote,
                    });
                    setShipBusy(false);
                  }}
                  className="px-4 py-1.5 rounded-lg bg-[#e11d1d] hover:bg-[#b91c1c] text-white font-bold cursor-pointer transition-colors disabled:opacity-60"
                >
                  Push Tracking Update
                </button>
              </div>

              {Array.isArray(activeOrder.shipping?.events) && activeOrder.shipping.events.length > 0 && (
                <div className="pt-2 border-t border-zinc-200 space-y-1.5 max-h-36 overflow-y-auto">
                  {[...activeOrder.shipping.events].reverse().map((ev, idx) => (
                    <div key={idx} className="flex items-start justify-between gap-2 text-[11px]">
                      <div>
                        <span className="font-bold text-[#111113]">{ev.title || ev.status}</span>
                        {ev.location && <span className="text-zinc-500"> • {ev.location}</span>}
                      </div>
                      {ev.timestamp && (
                        <span className="text-[10px] text-zinc-400 font-mono shrink-0">
                          {new Date(ev.timestamp).toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Return / Cancel Request Management */}
            {(activeOrder.cancelReason ||
              (activeOrder.returnRequest?.status && activeOrder.returnRequest.status !== 'none')) && (
              <div className="mb-5 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    {activeOrder.cancelReason ? 'Cancellation Details' : 'Return & Refund Request'}
                  </span>
                  {activeOrder.returnRequest?.status && activeOrder.returnRequest.status !== 'none' && (
                    <span className="px-2 py-0.5 rounded-full bg-white border border-amber-300 text-amber-800 text-[10px] font-bold uppercase">
                      {activeOrder.returnRequest.status}
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-700">
                  <span className="font-semibold">Reason:</span>{' '}
                  {activeOrder.cancelReason || activeOrder.returnRequest?.reason}
                </p>
                {activeOrder.returnRequest?.refundUpi && (
                  <p className="text-xs text-zinc-700">
                    <span className="font-semibold">Customer Refund UPI:</span>{' '}
                    <span className="font-mono font-bold">{activeOrder.returnRequest.refundUpi}</span>
                  </p>
                )}
                {activeOrder.returnRequest?.status && activeOrder.returnRequest.status !== 'none' && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => updateReturnStatus(activeOrder.orderId, 'approved')}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold cursor-pointer"
                    >
                      Approve Return
                    </button>
                    <button
                      type="button"
                      onClick={() => updateReturnStatus(activeOrder.orderId, 'refunded')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                    >
                      Mark Refunded
                    </button>
                    <button
                      type="button"
                      onClick={() => updateReturnStatus(activeOrder.orderId, 'rejected')}
                      className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Line Items */}
            <div className="border border-zinc-200 rounded-xl overflow-hidden mb-5">
              <div className="bg-[#f6f6f7] px-4 py-2 font-bold text-zinc-600 uppercase text-[10px] tracking-wider">
                Line Items
              </div>
              <div className="divide-y divide-zinc-100">
                {activeOrder.items.map((item, idx) => (
                  <div key={idx} className="p-3.5 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-[#111113]">
                        {item.name} × {item.quantity}
                      </p>
                      <p className="text-[11px] text-zinc-500">Finish: {item.selectedColor}</p>
                      {item.engravingText && (
                        <p className="text-[11px] text-[#e11d1d] font-medium flex items-center gap-1 mt-0.5">
                          <Sparkles className="w-3 h-3" />
                          Engraving: "{item.engravingText}"
                        </p>
                      )}
                    </div>
                    <span className="font-bold text-[#111113] price-nums">
                      ₹{(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="space-y-1.5 border-t border-zinc-200 pt-3">
              <div className="flex justify-between text-zinc-500">
                <span>Subtotal</span>
                <span>₹{activeOrder.subtotal.toLocaleString()}</span>
              </div>
              {activeOrder.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Promo ({activeOrder.promoCode})</span>
                  <span>-₹{activeOrder.discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-[#111113] pt-1">
                <span>Total Amount</span>
                <span>₹{activeOrder.totalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersTab;
