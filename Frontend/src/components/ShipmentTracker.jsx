import React, { useState } from 'react';
import {
  CheckCircle2,
  Package,
  Truck,
  MapPin,
  Clock,
  Copy,
  Check,
  XCircle,
} from 'lucide-react';

const STEPS = [
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'calibrating', label: 'Packed & QA' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'in_transit', label: 'In Transit' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

const STEP_RANK = {
  confirmed: 0,
  calibrating: 1,
  shipped: 2,
  in_transit: 3,
  out_for_delivery: 4,
  delivered: 5,
};

function getCurrentRank(order) {
  const events = order?.shipping?.events || [];
  let maxRank = STEP_RANK[order?.status] ?? 0;
  for (const ev of events) {
    const r = STEP_RANK[ev.status];
    if (typeof r === 'number' && r > maxRank) {
      maxRank = r;
    }
  }
  return maxRank;
}

const ShipmentTracker = ({ order }) => {
  const [copiedAwb, setCopiedAwb] = useState(false);
  if (!order) return null;

  const shipping = order.shipping || {};
  const isCancelled = order.status === 'cancelled';
  const activeRank = getCurrentRank(order);
  const events = Array.isArray(shipping.events) && shipping.events.length > 0
    ? [...shipping.events].reverse()
    : [
        {
          status: order.status || 'confirmed',
          title: `Order ${order.status || 'confirmed'}`,
          location: order.shippingAddress?.city || 'Aud Atelier, Mumbai',
          note: 'Standard fulfillment tracking active',
          timestamp: order.updatedAt || order.createdAt,
        },
      ];

  const copyAwb = () => {
    if (!shipping.awb) return;
    navigator.clipboard?.writeText(shipping.awb);
    setCopiedAwb(true);
    setTimeout(() => setCopiedAwb(false), 1800);
  };

  const etaLabel = shipping.deliveredAt
    ? `Delivered on ${new Date(shipping.deliveredAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })}`
    : shipping.estimatedDelivery
    ? `Est. Delivery: ${new Date(shipping.estimatedDelivery).toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      })}`
    : 'Complimentary Express Delivery';

  return (
    <div className="rounded-2xl bg-white border border-zinc-200 p-4 sm:p-5 space-y-4 text-xs text-left">
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-200">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#f6f6f7] border border-zinc-200 font-bold text-[#111113]">
            <Truck className="w-3.5 h-3.5 text-[#e11d1d]" />
            <span>{shipping.courier || 'Aud Express Logistics'}</span>
          </span>

          {shipping.awb ? (
            <button
              type="button"
              onClick={copyAwb}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 text-white font-mono text-[11px] font-semibold cursor-pointer hover:bg-[#e11d1d] transition-colors"
              title="Copy Test AWB"
            >
              <span>AWB: {shipping.awb}</span>
              {copiedAwb ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            </button>
          ) : (
            <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[10.5px] font-semibold">
              AWB will generate upon dispatch
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-[11px]">
          <span className="font-semibold text-emerald-700">{etaLabel}</span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#f6f6f7] border border-zinc-200 font-bold uppercase text-[10px] text-[#111113]">
            {order.paymentMethod?.toUpperCase()} • {order.paymentStatus}
          </span>
        </div>
      </div>

      {/* Progress Stepper OR Cancelled Banner */}
      {isCancelled ? (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700">
          <XCircle className="w-4 h-4 shrink-0" />
          <div>
            <span className="font-bold block">Shipment Cancelled</span>
            {order.cancelReason && <span className="text-[11px]">{order.cancelReason}</span>}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 py-1">
          {STEPS.map((step, idx) => {
            const done = idx <= activeRank;
            const current = idx === activeRank;
            return (
              <div key={step.key} className="flex flex-col items-center text-center gap-1.5">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center border transition-colors ${
                    done
                      ? current
                        ? 'bg-[#e11d1d] border-[#e11d1d] text-white shadow-sm'
                        : 'bg-[#111113] border-[#111113] text-white'
                      : 'bg-[#f6f6f7] border-zinc-200 text-zinc-400'
                  }`}
                >
                  {idx === STEPS.length - 1 ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : idx >= 2 ? (
                    <Truck className="w-3.5 h-3.5" />
                  ) : (
                    <Package className="w-3.5 h-3.5" />
                  )}
                </div>
                <span
                  className={`text-[10px] leading-tight font-semibold ${
                    done ? 'text-[#111113]' : 'text-zinc-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Current Hub & Destination */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#f6f6f7] border border-zinc-200/80 text-[11px] text-zinc-600">
        <span className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#e11d1d]" />
          <span>
            <strong className="text-[#111113]">Latest Hub:</strong>{' '}
            {shipping.currentLocation || 'Aud Atelier Hub, Mumbai'}
          </span>
        </span>
        {order.shippingAddress && (
          <span>
            <strong className="text-[#111113]">To:</strong> {order.shippingAddress.city} —{' '}
            {order.shippingAddress.pincode}
          </span>
        )}
      </div>

      {/* Milestone Activity Timeline */}
      <div className="space-y-2.5 pt-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
          Tracking Activity Log
        </span>
        <div className="space-y-2 border-l-2 border-zinc-200 pl-3.5 ml-1.5">
          {events.map((ev, idx) => (
            <div key={idx} className="relative">
              <span
                className={`w-2.5 h-2.5 rounded-full absolute -left-[20px] top-1 border-2 border-white ${
                  idx === 0 ? 'bg-[#e11d1d]' : 'bg-zinc-400'
                }`}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#111113]">{ev.title || ev.status}</span>
                {ev.timestamp && (
                  <span className="text-[10px] text-zinc-400 flex items-center gap-1 font-mono">
                    <Clock className="w-2.5 h-2.5" />
                    {new Date(ev.timestamp).toLocaleString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                )}
              </div>
              {(ev.location || ev.note) && (
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  {ev.location}
                  {ev.location && ev.note ? ' — ' : ''}
                  {ev.note}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShipmentTracker;
