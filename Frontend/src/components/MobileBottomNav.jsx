import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Grid, ShoppingBag, MessageSquare, User } from 'lucide-react';
import { useCart } from '../context/CartContext';

const MobileBottomNav = () => {
  const location = useLocation();
  const { cartCount } = useCart();

  const leftItems = [
    { label: 'HOME', to: '/', icon: Home },
    { label: 'SHOP', to: '/products', icon: Grid },
  ];

  const rightItems = [
    { label: 'SUPPORT', to: '/contact', icon: MessageSquare },
    { label: 'PROFILE', to: '/account', icon: User },
  ];

  const renderTab = (item) => {
    const Icon = item.icon;
    const active = location.pathname === item.to;
    return (
      <Link
        key={item.to}
        to={item.to}
        className={`flex flex-col items-center justify-center gap-1 py-1.5 min-w-[54px] transition-colors ${
          active ? 'text-[#e11d1d]' : 'text-zinc-600 hover:text-[#111113]'
        }`}
      >
        <Icon className="w-[18px] h-[18px]" />
        <span className="text-[9px] font-bold tracking-wider uppercase">{item.label}</span>
      </Link>
    );
  };

  return (
    <div className="lg:hidden fixed bottom-3 inset-x-3 z-50 pointer-events-none">
      <nav className="pointer-events-auto mx-auto max-w-md rounded-2xl bg-white/60 backdrop-blur-2xl backdrop-saturate-150 border border-white/75 ring-1 ring-black/5 px-3 py-1.5 flex items-center justify-around shadow-[0_12px_36px_rgba(17,17,19,0.16),inset_0_1px_1px_rgba(255,255,255,0.9)]">
        {leftItems.map(renderTab)}

        {/* Center Elevated Circular Action Button */}
        <Link
          to="/cart"
          className="relative -mt-6 flex flex-col items-center justify-center gap-1 group"
          aria-label="Shopping Bag"
        >
          <div className="relative w-12 h-12 rounded-full bg-[#e11d1d]/95 backdrop-blur-md group-hover:bg-[#dc2626] text-white flex items-center justify-center shadow-lg shadow-red-900/30 ring-4 ring-white/80 transition-transform active:scale-95">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#111113] text-white text-[10px] font-black rounded-full flex items-center justify-center shadow">
                {cartCount}
              </span>
            )}
          </div>
          <span
            className={`text-[9px] font-bold tracking-wider uppercase ${
              location.pathname === '/cart' ? 'text-[#e11d1d]' : 'text-zinc-700'
            }`}
          >
            BAG
          </span>
        </Link>

        {rightItems.map(renderTab)}
      </nav>
    </div>
  );
};

export default MobileBottomNav;
