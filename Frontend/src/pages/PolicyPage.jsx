import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, RotateCcw, Truck, ArrowLeft } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

const POLICY_CONFIG = {
  privacy: {
    icon: ShieldCheck,
    eyebrow: 'Legal & Data Protection',
    title: 'Privacy Policy',
    updated: 'November 2026',
    sections: (s) => [
      {
        heading: '1. Information We Collect',
        body: `When you visit or make a purchase from ${s.brandName}, we collect necessary personal information including your name, email address, phone number, shipping address, and order details to process and deliver your order.`,
      },
      {
        heading: '2. Payment Security',
        body: 'All online payments (UPI, Credit/Debit Cards, Netbanking) are processed securely through encrypted PCI-DSS compliant payment gateways. We never store your full card number, CVV, or UPI PIN on our servers.',
      },
      {
        heading: '3. How We Use Your Data',
        body: 'Your information is used strictly to fulfill orders, send OTPs and order status updates, provide warranty/customer support, and improve our storefront experience. We never sell or rent your personal data to third parties.',
      },
      {
        heading: '4. Cookies & Local Storage',
        body: 'We use browser storage to keep your shopping bag, login session, and preferences active across visits.',
      },
      {
        heading: '5. Contact for Privacy Requests',
        body: `For data access, correction, or deletion requests, please email ${s.supportEmail} or call ${s.supportPhone}.`,
      },
    ],
  },
  terms: {
    icon: FileText,
    eyebrow: 'Storefront Agreement',
    title: 'Terms & Conditions',
    updated: 'November 2026',
    sections: (s) => [
      {
        heading: '1. Acceptance of Terms',
        body: `By accessing or purchasing from ${s.brandName}, you agree to be bound by these Terms & Conditions and all applicable laws in India.`,
      },
      {
        heading: '2. Products & Pricing',
        body: 'All prices are listed in Indian Rupees (INR) inclusive of applicable taxes unless stated otherwise. We reserve the right to update product pricing, specifications, or availability without prior notice.',
      },
      {
        heading: '3. Orders & Payments',
        body: 'Orders are confirmed only after successful payment authorization (or Cash on Delivery verification). We reserve the right to cancel orders in case of suspected fraud, pricing errors, or stock unavailability, with a full refund issued for prepaid orders.',
      },
      {
        heading: '4. Warranty & Authenticity',
        body: 'All rocKo hardware carries our standard manufacturer warranty against manufacturing defects. Physical damage, liquid damage beyond IPX rating, or unauthorized repairs are not covered.',
      },
      {
        heading: '5. Governing Law',
        body: `These terms are governed by the laws of India. Any disputes are subject to local jurisdiction. Support contact: ${s.supportEmail}.`,
      },
    ],
  },
  refund: {
    icon: RotateCcw,
    eyebrow: 'Returns & Refunds',
    title: 'Refund & Cancellation Policy',
    updated: 'November 2026',
    sections: (s) => [
      {
        heading: '1. Order Cancellation',
        body: 'You can cancel your order before it has been dispatched by contacting our support team with your Order ID. Once dispatched, orders cannot be cancelled directly and will follow the return process after delivery.',
      },
      {
        heading: '2. 7-Day Easy Return & Replacement',
        body: 'If you receive a defective, damaged, or wrong item, please raise a return/replacement request within 7 days of delivery. Products must be unused, in original packaging, with all accessories and serial tags intact.',
      },
      {
        heading: '3. Refund Processing Timeline',
        body: 'Once the returned item passes quality inspection, prepaid refunds are initiated within 2–3 business days and credited back to your original payment method (UPI/Card/Bank) within 5–7 business days.',
      },
      {
        heading: '4. Cash on Delivery (COD) Refunds',
        body: 'For eligible COD returns, refunds are processed via UPI or bank transfer after verifying your bank details.',
      },
      {
        heading: '5. How to Request a Return or Refund',
        body: `Reach out to ${s.supportEmail} or ${s.supportPhone} with your Order ID and unboxing photo/video for quick resolution.`,
      },
    ],
  },
  shipping: {
    icon: Truck,
    eyebrow: 'Delivery & Logistics',
    title: 'Shipping Policy',
    updated: 'November 2026',
    sections: (s) => [
      {
        heading: '1. Dispatch Timeline',
        body: 'All confirmed orders are processed and dispatched within 24–48 business hours from our fulfillment center (excluding Sundays and public holidays).',
      },
      {
        heading: '2. Estimated Delivery Time',
        body: 'Metro cities typically receive delivery within 2–4 business days. Rest of India deliveries take 4–7 business days depending on your pin code.',
      },
      {
        heading: '3. Shipping Charges',
        body: `Standard shipping is complimentary above ₹${s.freeShippingThreshold || 999}. Orders below that threshold may carry a nominal shipping fee displayed clearly at checkout before payment.`,
      },
      {
        heading: '4. Order Tracking',
        body: 'Once your order is shipped, you can track its real-time status anytime on our Track Order / Contact page using your Order ID.',
      },
      {
        heading: '5. Delivery Support',
        body: `If your shipment is delayed or damaged in transit, contact ${s.supportEmail} or ${s.supportPhone} immediately.`,
      },
    ],
  },
};

const PolicyPage = ({ type = 'privacy' }) => {
  const settings = useSettings();
  const config = POLICY_CONFIG[type] || POLICY_CONFIG.privacy;
  const Icon = config.icon;
  const sections = config.sections(settings);

  return (
    <div className="bg-[#f6f6f7] text-[#111113] min-h-screen pt-28 pb-24">
      <div className="max-w-3xl mx-auto px-5 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-[#e11d1d] mb-6 transition-colors uppercase tracking-wider font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>

        <div className="bg-white rounded-3xl border border-zinc-200/80 p-6 sm:p-10 shadow-sm space-y-8">
          <div className="border-b border-zinc-200 pb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-[#e11d1d] text-[10px] font-bold uppercase tracking-wider mb-3">
              <Icon className="w-3.5 h-3.5" />
              <span>{config.eyebrow}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#111113] font-display tracking-tight">
              {config.title}
            </h1>
            <p className="text-xs text-zinc-500 mt-1.5">
              Last updated: {config.updated} • {settings.brandName}
            </p>
          </div>

          <div className="space-y-6">
            {sections.map((sec) => (
              <div key={sec.heading} className="space-y-1.5">
                <h2 className="text-sm sm:text-base font-bold text-[#111113]">{sec.heading}</h2>
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">{sec.body}</p>
              </div>
            ))}
          </div>

          <div className="pt-6 border-t border-zinc-200 flex flex-wrap items-center gap-4 text-xs font-semibold text-zinc-500">
            <Link to="/privacy-policy" className="hover:text-[#111113]">Privacy Policy</Link>
            <span>•</span>
            <Link to="/terms" className="hover:text-[#111113]">Terms & Conditions</Link>
            <span>•</span>
            <Link to="/refund-policy" className="hover:text-[#111113]">Refund Policy</Link>
            <span>•</span>
            <Link to="/shipping-policy" className="hover:text-[#111113]">Shipping Policy</Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-[#e11d1d]">Contact Us</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolicyPage;
