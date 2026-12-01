import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { ShieldAlert } from 'lucide-react';
import ScrollToTop from './components/ScrollToTop';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MobileBottomNav from './components/MobileBottomNav';
import { api } from './lib/api';

// Code-split Pages
const HomePage = lazy(() => import('./pages/HomePage'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const PolicyPage = lazy(() => import('./pages/PolicyPage'));

const PageLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center pt-28 pb-20">
    <div className="w-7 h-7 rounded-full border-2 border-zinc-300 border-t-[#e11d1d] animate-spin" />
  </div>
);

function AppContent() {
  const settings = useSettings();

  useEffect(() => {
    api.bootstrap().catch(() => {
      api.getCarousel().catch(() => {});
      api.getProducts().catch(() => {});
    });
  }, []);

  if (settings.maintenanceMode) {
    return (
      <div className="min-h-screen bg-[#111113] text-white flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#e11d1d]/20 border border-[#e11d1d]/40 text-[#e11d1d] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <span className="text-[11px] font-bold tracking-[0.25em] text-[#e11d1d] uppercase block">
            {settings.brandName}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-display">
            Atelier Under Scheduled Maintenance
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            We are calibrating our storefront experience and will be back online shortly. For urgent assistance, contact{' '}
            <span className="text-white font-semibold">{settings.supportEmail}</span> or{' '}
            <span className="text-white font-semibold">{settings.supportPhone}</span>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <CartProvider>
      <Router>
        <Preloader variant="curtain" />
        <ScrollToTop />
        <div className="min-h-screen bg-[#f6f6f7] text-[#111113] flex flex-col font-sans selection:bg-[#e11d1d]/15 selection:text-[#111113]">
          <Navbar />
          <main className="flex-1">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="/privacy-policy" element={<PolicyPage type="privacy" />} />
                <Route path="/terms" element={<PolicyPage type="terms" />} />
                <Route path="/refund-policy" element={<PolicyPage type="refund" />} />
                <Route path="/shipping-policy" element={<PolicyPage type="shipping" />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <MobileBottomNav />
        </div>
      </Router>
    </CartProvider>
  );
}

function App() {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
}

export default App;
