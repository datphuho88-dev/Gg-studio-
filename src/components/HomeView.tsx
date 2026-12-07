import React from 'react';
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpRight,
  Building2,
  ChevronRight,
  CreditCard,
  Eye,
  EyeOff,
  Film,
  HeartHandshake,
  PiggyBank,
  QrCode,
  ReceiptText,
  Smartphone,
  Wallet,
  Wifi,
  Zap,
} from 'lucide-react';
import { useWallet } from '../context/WalletContext';
import { CONTACTS, PROMO_BANNERS } from '../data/initialData';
import { ModalWorkflow } from '../types';
import { formatDateTime, formatVND, getCategoryLabel } from '../utils/format';
import { SafeImage } from './MoMoLogo';

interface ServiceTile {
  id: string;
  label: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  workflow: ModalWorkflow;
  keywords: string;
}

const SERVICES: ServiceTile[] = [
  {
    id: 'mobile',
    label: 'Nạp tiền ĐT',
    sub: 'Hoàn tiền nhanh',
    icon: Smartphone,
    iconBg: 'bg-rose-50',
    iconColor: 'text-[#A50064]',
    workflow: { type: 'mobile-topup', initialTab: 'phone' },
    keywords: 'nạp tiền điện thoại viettel mobifone vinaphone thẻ cào',
  },
  {
    id: 'data',
    label: 'Data 4G/5G',
    sub: 'Gói ngày & tháng',
    icon: Wifi,
    iconBg: 'bg-sky-50',
    iconColor: 'text-sky-600',
    workflow: { type: 'mobile-topup', initialTab: 'data' },
    keywords: 'data 4g 5g dung lượng mạng di động',
  },
  {
    id: 'bills',
    label: 'Hóa đơn',
    sub: 'Điện · Nước · Net',
    icon: ReceiptText,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    workflow: { type: 'bills' },
    keywords: 'hóa đơn điện nước internet evn fpt sawaco',
  },
  {
    id: 'wealth',
    label: 'Túi Thần Tài',
    sub: 'Lời 4.5%/năm',
    icon: PiggyBank,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    workflow: { type: 'wealth', initialTab: 'deposit' },
    keywords: 'túi thần tài tiết kiệm sinh lời lãi suất đầu tư',
  },
  {
    id: 'paylater',
    label: 'Ví Trả Sau',
    sub: 'Hạn mức 10tr',
    icon: CreditCard,
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
    workflow: { type: 'paylater' },
    keywords: 'ví trả sau tín dụng hạn mức mua trước trả sau',
  },
  {
    id: 'cinema',
    label: 'Mua vé phim',
    sub: 'CGV · Galaxy',
    icon: Film,
    iconBg: 'bg-pink-50',
    iconColor: 'text-pink-600',
    workflow: { type: 'cinema' },
    keywords: 'vé xem phim rạp cgv galaxy lotte giải trí',
  },
  {
    id: 'charity',
    label: 'Heo Đất MoMo',
    sub: 'Góp Heo Vàng',
    icon: HeartHandshake,
    iconBg: 'bg-orange-50',
    iconColor: 'text-orange-600',
    workflow: { type: 'charity' },
    keywords: 'heo đất từ thiện quyên góp cộng đồng heo vàng',
  },
  {
    id: 'bank',
    label: 'Chuyển NH',
    sub: 'Napas 247 miễn phí',
    icon: Building2,
    iconBg: 'bg-teal-50',
    iconColor: 'text-teal-600',
    workflow: { type: 'transfer', mode: 'bank' },
    keywords: 'chuyển tiền ngân hàng napas 247 vietcombank techcombank',
  },
];

export function HomeView() {
  const { state, openModal, setActiveTab, toggleHideBalance, searchQuery } = useWallet();

  const unpaidBills = state.bills.filter((b) => !b.paid);
  const recentTxs = state.transactions.slice(0, 5);
  const query = searchQuery.trim().toLowerCase();

  const filteredServices = query
    ? SERVICES.filter(
        (s) =>
          s.label.toLowerCase().includes(query) ||
          s.sub.toLowerCase().includes(query) ||
          s.keywords.includes(query)
      )
    : SERVICES;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Left Column (8 cols on desktop) */}
      <div className="lg:col-span-8 space-y-6">
        {/* Dominant Focal Anchor: MoMo Wallet Hero Balance + 4 Core Actions */}
        <section
          aria-label="Số dư Ví MoMo"
          className="rounded-3xl bg-gradient-to-br from-[#94005A] via-[#A50064] to-[#D82D8B] text-white p-5 sm:p-7 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-white/80 font-medium">
                <span>Số dư Ví MoMo</span>
                <span aria-hidden="true">·</span>
                <span>{state.memberTier}</span>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <span className="font-mono text-2xl sm:text-4xl font-semibold tracking-tight tabular-nums">
                  {state.hideBalance ? '••••••••đ' : formatVND(state.balance)}
                </span>
                <button
                  type="button"
                  onClick={toggleHideBalance}
                  aria-label={state.hideBalance ? 'Hiện số dư' : 'Ẩn số dư'}
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
                >
                  {state.hideBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <div className="text-xs text-white/75">Điểm tin cậy & thưởng</div>
              <div className="mt-1 text-sm font-semibold tabular-nums">
                {state.rewardPoints.toLocaleString('vi-VN')} điểm · {state.goldPigs} Heo Vàng
              </div>
            </div>
          </div>

          {/* 4 Iconic MoMo Primary Actions */}
          <div className="mt-6 grid grid-cols-4 gap-2 sm:gap-3">
            {[
              {
                label: 'Nạp / Rút',
                icon: Wallet,
                onClick: () => openModal({ type: 'topup-withdraw', initialTab: 'topup' }),
              },
              {
                label: 'Chuyển tiền',
                icon: ArrowLeftRight,
                onClick: () => openModal({ type: 'transfer', mode: 'momo' }),
              },
              {
                label: 'Nhận tiền',
                icon: ArrowDownToLine,
                onClick: () => openModal({ type: 'receive' }),
              },
              {
                label: 'Quét mã',
                icon: QrCode,
                onClick: () => setActiveTab('qr'),
              },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={action.onClick}
                  className="min-h-[68px] sm:min-h-[76px] rounded-2xl bg-white/14 hover:bg-white/22 active:scale-[0.98] px-2 py-3 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  <span className="text-[11px] sm:text-xs font-semibold text-white whitespace-nowrap">
                    {action.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Service Ecosystem Grid */}
        <section
          aria-label="Dịch vụ MoMo"
          className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">Dịch vụ nổi bật</h2>
            <span className="text-xs text-slate-500">Miễn phí giao dịch</span>
          </div>

          {filteredServices.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Không tìm thấy dịch vụ phù hợp với “{searchQuery}”.
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-y-5 gap-x-2 sm:gap-x-4">
              {filteredServices.map((service) => {
                const Icon = service.icon;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => openModal(service.workflow)}
                    className="group flex flex-col items-center text-center p-2 rounded-2xl hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer min-h-[84px]"
                  >
                    <span
                      className={`w-12 h-12 rounded-2xl ${service.iconBg} ${service.iconColor} flex items-center justify-center transition-transform group-hover:scale-105`}
                    >
                      <Icon className="w-6 h-6" />
                    </span>
                    <span className="mt-2 text-xs sm:text-[13px] font-semibold text-slate-900 leading-tight">
                      {service.label}
                    </span>
                    <span className="hidden sm:block mt-0.5 text-[11px] text-slate-500 leading-tight">
                      {service.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Quick Transfer Contacts Strip */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-600">Chuyển tiền nhanh đến</span>
              <button
                type="button"
                onClick={() => openModal({ type: 'transfer', mode: 'momo' })}
                className="text-xs font-semibold text-[#A50064] hover:underline cursor-pointer whitespace-nowrap"
              >
                Chọn người nhận khác
              </button>
            </div>
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {CONTACTS.map((contact) => (
                <button
                  key={contact.id}
                  type="button"
                  onClick={() =>
                    openModal({
                      type: 'transfer',
                      mode: 'momo',
                      presetName: contact.name,
                      presetPhone: contact.phone,
                    })
                  }
                  className="flex flex-col items-center gap-1.5 min-w-[68px] py-1.5 px-1 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
                >
                  {contact.avatar ? (
                    <SafeImage
                      src={contact.avatar}
                      alt={contact.name}
                      className="w-11 h-11 rounded-full object-cover border border-slate-200"
                    />
                  ) : (
                    <span
                      className={`w-11 h-11 rounded-full ${contact.accentBg} text-xs font-bold flex items-center justify-center`}
                    >
                      {contact.initials}
                    </span>
                  )}
                  <span className="text-[11px] font-medium text-slate-700 max-w-[72px] truncate">
                    {contact.name.split(' ').slice(-2).join(' ')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Editorial Promos (Generated Photography with Measured Contrast Scrim) */}
        <section aria-label="Ưu đãi nổi bật" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">Khám phá ưu đãi</h2>
            <button
              type="button"
              onClick={() => setActiveTab('offers')}
              className="text-xs sm:text-sm font-semibold text-[#A50064] hover:underline flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
            >
              <span>Tất cả ưu đãi</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PROMO_BANNERS.slice(0, 2).map((banner) => (
              <article
                key={banner.id}
                onClick={() => {
                  if (banner.action === 'offers') setActiveTab('offers');
                  else if (banner.action === 'cinema') openModal({ type: 'cinema' });
                  else openModal({ type: 'bills' });
                }}
                className="group relative rounded-2xl overflow-hidden bg-slate-900 aspect-[16/9] cursor-pointer border border-slate-200/80"
              >
                <SafeImage
                  src={banner.image}
                  alt={banner.title}
                  fallbackLabel={banner.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white">
                  <div className="text-[11px] text-white/80 font-medium">{banner.kicker}</div>
                  <h3 className="mt-1 text-sm sm:text-base font-bold leading-snug">
                    {banner.title}
                  </h3>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs text-white/75 line-clamp-1">{banner.subtitle}</span>
                    <span className="text-xs font-semibold text-white underline underline-offset-4 whitespace-nowrap shrink-0">
                      {banner.cta}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Right Column (4 cols on desktop) */}
      <div className="lg:col-span-4 space-y-6">
        {/* Túi Thần Tài Yield Widget */}
        <section
          aria-label="Túi Thần Tài"
          className="bg-white rounded-3xl border border-slate-200/80 p-5"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">Túi Thần Tài</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Sinh lời mỗi ngày · {state.wealthRate}%/năm
              </p>
            </div>
            <button
              type="button"
              onClick={() => openModal({ type: 'wealth', initialTab: 'deposit' })}
              className="text-xs font-semibold text-[#A50064] hover:underline cursor-pointer whitespace-nowrap"
            >
              Chi tiết
            </button>
          </div>

          <div className="mt-4 pb-4 border-b border-slate-100">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {state.hideBalance ? '••••••••đ' : formatVND(state.wealthBalance)}
            </div>
            <div className="mt-1 text-xs text-emerald-700 font-medium tabular-nums">
              Tiền lời tháng này: +{formatVND(state.wealthMonthlyInterest)}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => openModal({ type: 'wealth', initialTab: 'deposit' })}
              className="min-h-[42px] px-3 py-2 rounded-xl bg-[#A50064] hover:bg-[#8E0056] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Nạp vào Túi
            </button>
            <button
              type="button"
              onClick={() => openModal({ type: 'wealth', initialTab: 'withdraw' })}
              className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Rút về Ví
            </button>
          </div>
        </section>

        {/* Upcoming Bills Reminder */}
        <section
          aria-label="Hóa đơn sắp đến hạn"
          className="bg-white rounded-3xl border border-slate-200/80 p-5"
        >
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-base font-bold text-slate-900">Hóa đơn cần thanh toán</h2>
            <button
              type="button"
              onClick={() => openModal({ type: 'bills' })}
              className="text-xs font-semibold text-[#A50064] hover:underline cursor-pointer whitespace-nowrap"
            >
              Quản lý
            </button>
          </div>

          {unpaidBills.length === 0 ? (
            <div className="py-4 text-sm text-emerald-700 font-medium">
              Tuyệt vời — bạn đã thanh toán đầy đủ tất cả hóa đơn kỳ này.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {unpaidBills.map((bill) => (
                <div key={bill.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 truncate">
                      {bill.category === 'electric' ? (
                        <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                      ) : (
                        <Wifi className="w-4 h-4 text-sky-500 shrink-0" />
                      )}
                      <span className="truncate">{bill.provider}</span>
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                      Hạn {bill.dueDate} · {formatVND(bill.amount)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openModal({ type: 'bills', billId: bill.id })}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#FDF4F8] hover:bg-[#FBE9F2] text-[#A50064] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Thanh toán
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Transactions Preview */}
        <section
          aria-label="Giao dịch gần đây"
          className="bg-white rounded-3xl border border-slate-200/80 p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900">Giao dịch gần đây</h2>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className="text-xs font-semibold text-[#A50064] hover:underline cursor-pointer whitespace-nowrap"
            >
              Xem tất cả
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentTxs.map((tx) => {
              const isIncoming = tx.amount > 0;
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => openModal({ type: 'receipt', transactionId: tx.id })}
                  className="w-full py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 -mx-2 px-2 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">{tx.title}</div>
                    <div className="mt-0.5 text-xs text-slate-500 truncate">
                      {getCategoryLabel(tx.category)} · {formatDateTime(tx.timestamp)}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`font-mono text-sm font-semibold tabular-nums ${
                        isIncoming ? 'text-emerald-700' : 'text-slate-900'
                      }`}
                    >
                      {formatVND(tx.amount, true)}
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center justify-end gap-0.5">
                      <span>Chi tiết</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
