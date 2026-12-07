import React from 'react';
import {
  ArrowLeftRight,
  Clock,
  Gift,
  Home,
  QrCode,
  Search,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { useWallet } from '../context/WalletContext';
import { TabId } from '../types';
import { formatVND } from '../utils/format';
import { MoMoBrandMark, SafeImage } from './MoMoLogo';

const NAV_ITEMS: { id: TabId; label: string; mobileLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Trang chủ', mobileLabel: 'MoMo', icon: Home },
  { id: 'offers', label: 'Ưu đãi', mobileLabel: 'Ưu đãi', icon: Gift },
  { id: 'qr', label: 'Quét mã QR', mobileLabel: 'Quét QR', icon: QrCode },
  { id: 'history', label: 'Lịch sử GD', mobileLabel: 'Lịch sử', icon: Clock },
  { id: 'profile', label: 'Tài khoản', mobileLabel: 'Của tôi', icon: User },
];

const PAGE_TITLES: Record<TabId, string> = {
  home: 'Ví MoMo',
  offers: 'Ưu đãi của bạn',
  qr: 'Quét mã & Thanh toán QR',
  history: 'Lịch sử giao dịch',
  profile: 'Tài khoản & Cài đặt',
};

export function NavigationShell({ children }: { children: React.ReactNode }) {
  const { state, activeTab, setActiveTab, openModal, searchQuery, setSearchQuery, toast } =
    useWallet();

  const availableVoucherCount = state.vouchers.filter((v) => v.collected && !v.used).length;

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[252px] lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-slate-200/80 z-30">
        <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-100">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 rounded-xl"
          >
            <MoMoBrandMark size="md" />
            <span className="font-display text-lg font-extrabold tracking-tight text-[#A50064] whitespace-nowrap">
              MoMo
            </span>
          </button>
        </div>

        <div className="p-4">
          <button
            type="button"
            onClick={() => openModal({ type: 'transfer', mode: 'momo' })}
            className="w-full h-11 px-4 rounded-xl bg-[#A50064] hover:bg-[#8E0056] active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
          >
            <ArrowLeftRight className="w-4 h-4 shrink-0" />
            <span>Chuyển tiền ngay</span>
          </button>
        </div>

        <nav className="flex-1 px-3 py-1 space-y-1" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#FDF4F8] text-[#A50064] font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#A50064]' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </span>
                {item.id === 'offers' && availableVoucherCount > 0 && (
                  <span className="text-xs font-mono tabular-nums text-[#A50064] font-semibold">
                    {availableVoucherCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Wallet Quick Summary */}
        <div className="p-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => openModal({ type: 'wealth', initialTab: 'deposit' })}
            className="w-full text-left p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Túi Thần Tài</span>
              <span className="text-emerald-700 font-semibold tabular-nums">{state.wealthRate}%/năm</span>
            </div>
            <div className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {state.hideBalance ? '••••••••' : formatVND(state.wealthBalance)}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="mt-3 w-full flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer text-left"
          >
            <SafeImage
              src={state.avatar}
              alt={state.userName}
              className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-200"
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 truncate">{state.userName}</div>
              <div className="text-xs text-slate-500 tabular-nums truncate">{state.phone}</div>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-[252px] flex flex-col min-h-screen">
        {/* Top Bar: 3 clean zones on desktop, compact 52px bar on mobile */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 h-14 lg:h-16">
          <div className="max-w-7xl mx-auto h-full px-4 lg:px-8 flex items-center justify-between gap-4 lg:gap-8">
            {/* Zone 1: Mobile Brand / Desktop Page Title */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="lg:hidden flex items-center gap-2"
                aria-label="Trang chủ MoMo"
              >
                <MoMoBrandMark size="sm" />
              </button>
              <h1 className="text-base lg:text-lg font-bold text-slate-900 tracking-tight whitespace-nowrap">
                {PAGE_TITLES[activeTab]}
              </h1>
            </div>

            {/* Zone 2: Live Search Input (Filters Services / History / Offers) */}
            <div className="flex-1 max-w-md hidden sm:block">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm dịch vụ, hóa đơn, giao dịch, ưu đãi..."
                  className="w-full h-10 pl-10 pr-9 rounded-xl bg-slate-100/90 hover:bg-slate-100 focus:bg-white border border-transparent focus:border-[#A50064]/40 text-sm text-slate-900 placeholder:text-slate-400 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Xóa tìm kiếm"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Zone 3: Single Primary Action */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openModal({ type: 'topup-withdraw', initialTab: 'topup' })}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FDF4F8] hover:bg-[#FBE9F2] text-[#A50064] font-semibold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Wallet className="w-4 h-4 shrink-0" />
                <span>Nạp tiền</span>
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 lg:px-8 py-5 lg:py-7 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation (Authentic MoMo 5-slot thumb bar) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 pb-safe"
        aria-label="Điều hướng di động"
      >
        <div className="grid grid-cols-5 items-end h-[60px] max-w-lg mx-auto px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isQR = item.id === 'qr';

            if (isQR) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab('qr')}
                  className="flex flex-col items-center justify-center -mt-4 pb-1.5 min-h-[48px] cursor-pointer"
                  aria-label="Quét mã QR"
                >
                  <span
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-md transition-transform active:scale-95 ${
                      isActive
                        ? 'bg-[#8E0056] text-white'
                        : 'bg-gradient-to-br from-[#A50064] to-[#D82D8B] text-white'
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </span>
                  <span className="text-[10px] font-semibold text-[#A50064] mt-1 whitespace-nowrap">
                    {item.mobileLabel}
                  </span>
                </button>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center h-full min-h-[44px] py-1.5 transition-colors cursor-pointer ${
                  isActive ? 'text-[#A50064]' : 'text-slate-500'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className={`text-[10px] mt-1 whitespace-nowrap ${isActive ? 'font-semibold' : 'font-medium'}`}>
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Non-intrusive Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 lg:bottom-6 right-4 lg:right-8 z-50 max-w-sm px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-2.5 transition-all ${
            toast.tone === 'error'
              ? 'bg-red-600 text-white border-red-700'
              : toast.tone === 'info'
              ? 'bg-slate-900 text-white border-slate-800'
              : 'bg-emerald-700 text-white border-emerald-800'
          }`}
        >
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
