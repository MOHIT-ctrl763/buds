import React, { useState } from 'react';
import { AdminProvider, useAdmin } from './context/AdminContext';
import OverviewTab from './components/OverviewTab';
import ProductsTab from './components/ProductsTab';
import OrdersTab from './components/OrdersTab';
import UsersTab from './components/UsersTab';
import OperationsTabs from './components/OperationsTabs';
import LoginView from './components/LoginView';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Sliders,
  LogOut,
  RotateCcw,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'users', label: 'Users & Roles', icon: Users },
  { id: 'operations', label: 'Operations & CMS', icon: Sliders },
];

const AdminShell = () => {
  const { isAuthenticated, adminUser, logout, resetDemoData } = useAdmin();
  const [activeTab, setActiveTab] = useState('overview');
  const [openAddProduct, setOpenAddProduct] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!isAuthenticated) {
    return <LoginView />;
  }

  const handleNavigate = (tab, opts = {}) => {
    setActiveTab(tab);
    setOpenAddProduct(Boolean(opts.openAdd));
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f6f6f7] text-[#111113] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-zinc-200 p-5 justify-between fixed inset-y-0 left-0 z-30">
        <div>
          <div className="flex items-center gap-2.5 pb-5 mb-5 border-b border-zinc-200">
            <div className="w-9 h-9 rounded-xl bg-[#111113] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#e11d1d]" />
            </div>
            <div>
              <span className="text-[10px] font-bold tracking-[0.2em] text-[#e11d1d] uppercase block">
                rocKo Atelier
              </span>
              <span className="text-sm font-bold text-[#111113]">Super Admin</span>
            </div>
          </div>

          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111113] text-white'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-[#111113]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-[#e11d1d]' : ''}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-zinc-200">
          <div className="px-2 py-1">
            <p className="text-xs font-bold text-[#111113]">{adminUser.name}</p>
            <p className="text-[11px] text-zinc-400 truncate">{adminUser.email}</p>
          </div>
          <button
            onClick={resetDemoData}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-zinc-600 hover:bg-zinc-100 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#e11d1d] hover:bg-red-50 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 bg-white border-b border-zinc-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#e11d1d]" />
          <span className="font-bold text-sm text-[#111113]">rocKo Super Admin</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg border border-zinc-200"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-30 bg-black/40 pt-14">
          <div className="bg-white p-4 space-y-1.5 border-b border-zinc-200">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold ${
                    activeTab === item.id ? 'bg-[#111113] text-white' : 'text-zinc-600'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0">
        <div className="max-w-[1320px] mx-auto p-5 sm:p-8">
          {activeTab === 'overview' && <OverviewTab onNavigate={handleNavigate} />}
          {activeTab === 'products' && <ProductsTab initialOpenAdd={openAddProduct} />}
          {activeTab === 'orders' && <OrdersTab />}
          {activeTab === 'users' && <UsersTab />}
          {activeTab === 'operations' && <OperationsTabs />}
        </div>
      </main>
    </div>
  );
};

function App() {
  return (
    <AdminProvider>
      <AdminShell />
    </AdminProvider>
  );
}

export default App;
