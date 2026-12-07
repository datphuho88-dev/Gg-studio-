import React, { useState } from 'react';
import { Check, Gift, Ticket } from 'lucide-react';
import { useWallet } from '../context/WalletContext';
import { PROMO_BANNERS } from '../data/initialData';
import { Voucher } from '../types';
import { formatVND } from '../utils/format';
import { SafeImage } from './MoMoLogo';

const CATEGORY_TABS: { id: string; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'mine', label: 'Quà của tôi' },
  { id: 'food', label: 'Ăn uống' },
  { id: 'bill', label: 'Hóa đơn' },
  { id: 'cinema', label: 'Xem phim' },
  { id: 'mobile', label: 'Điện thoại' },
];

export function OffersView() {
  const { state, collectVoucher, openModal, setActiveTab, searchQuery } = useWallet();
  const [filter, setFilter] = useState('all');

  const query = searchQuery.trim().toLowerCase();

  const filteredVouchers = state.vouchers.filter((v) => {
    const matchesTab =
      filter === 'all'
        ? true
        : filter === 'mine'
        ? v.collected && !v.used
        : v.category === filter;
    const matchesSearch =
      !query ||
      v.title.toLowerCase().includes(query) ||
      v.merchant.toLowerCase().includes(query) ||
      v.code.toLowerCase().includes(query);
    return matchesTab && matchesSearch;
  });

  const handleUseVoucher = (v: Voucher) => {
    if (v.category === 'bill') {
      openModal({ type: 'bills', voucherId: v.id });
    } else if (v.category === 'mobile') {
      openModal({ type: 'mobile-topup', initialTab: 'phone', voucherId: v.id });
    } else if (v.category === 'cinema') {
      openModal({ type: 'cinema', voucherId: v.id });
    } else if (v.category === 'food') {
      openModal({
        type: 'qr-pay',
        merchantName: 'Highlands Coffee — Nguyễn Huệ',
        amount: 65000,
        category: 'food',
        note: 'Phin Sữa Đá & Bánh Mì Que',
        voucherId: v.id,
      });
    } else {
      setActiveTab('qr');
    }
  };

  const myUnusedCount = state.vouchers.filter((v) => v.collected && !v.used).length;

  return (
    <div className="space-y-6">
      {/* Summary & Highlight Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 relative rounded-3xl overflow-hidden bg-slate-900 min-h-[210px] border border-slate-200/80">
          <SafeImage
            src={PROMO_BANNERS[2].image}
            alt={PROMO_BANNERS[2].title}
            fallbackLabel={PROMO_BANNERS[2].title}
            className="w-full h-full object-cover absolute inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20" />
          <div className="relative z-10 p-6 sm:p-7 h-full flex flex-col justify-end text-white max-w-xl">
            <div className="text-xs text-white/80 font-medium">{PROMO_BANNERS[2].kicker}</div>
            <h2 className="mt-1.5 text-xl sm:text-2xl font-bold leading-snug">
              {PROMO_BANNERS[2].title}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-white/80">{PROMO_BANNERS[2].subtitle}</p>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => openModal({ type: 'bills', voucherId: 'v2' })}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white text-[#A50064] hover:bg-rose-50 font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Áp dụng thanh toán hóa đơn
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Gift className="w-4 h-4 text-[#A50064]" />
              <span>Kho quà MoMo Rewards</span>
            </div>
            <div className="mt-3 font-mono text-3xl font-bold text-slate-900 tabular-nums">
              {myUnusedCount} <span className="text-base font-sans font-semibold text-slate-500">thẻ quà</span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Điểm tích lũy hiện tại: <strong className="text-slate-900 tabular-nums">{state.rewardPoints.toLocaleString('vi-VN')} điểm</strong> · {state.memberTier}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFilter('mine')}
            className="mt-5 w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#FDF4F8] hover:bg-[#FBE9F2] text-[#A50064] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Xem thẻ quà có thể dùng ngay
          </button>
        </div>
      </section>

      {/* Interactive Segmented Category Filters */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORY_TABS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#A50064] text-white'
                  : 'bg-white border border-slate-200/80 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Voucher Grid */}
      {filteredVouchers.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center">
          <Ticket className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="mt-3 text-sm font-semibold text-slate-900">Không tìm thấy ưu đãi phù hợp</p>
          <p className="mt-1 text-xs text-slate-500">Thử chọn danh mục khác hoặc xóa từ khóa tìm kiếm.</p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="mt-4 min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
          >
            Xem tất cả ưu đãi
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVouchers.map((voucher) => (
            <article
              key={voucher.id}
              className={`bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between transition-opacity ${
                voucher.used ? 'opacity-60' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-[#A50064]">{voucher.code}</span>
                  <span className="tabular-nums">HSD {voucher.expiry}</span>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900 leading-snug">
                  {voucher.title}
                </h3>
                <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                  {voucher.description}
                </p>
                <div className="mt-3 text-xs text-slate-600 tabular-nums">
                  {voucher.merchant} · Đơn tối thiểu {formatVND(voucher.minSpend)}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="font-mono text-base font-bold text-[#A50064] tabular-nums">
                  -{formatVND(voucher.discountAmount)}
                </div>
                {voucher.used ? (
                  <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                    <Check className="w-4 h-4 text-emerald-600" />
                    Đã sử dụng
                  </span>
                ) : voucher.collected ? (
                  <button
                    type="button"
                    onClick={() => handleUseVoucher(voucher)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#A50064] hover:bg-[#8E0056] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Dùng ngay
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => collectVoucher(voucher.id)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FDF4F8] hover:bg-[#FBE9F2] text-[#A50064] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Thu thập
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
