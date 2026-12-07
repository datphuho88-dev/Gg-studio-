import React from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Eye,
  Fingerprint,
  Plus,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useWallet } from '../context/WalletContext';
import { formatVND } from '../utils/format';
import { SafeImage } from './MoMoLogo';

export function ProfileView() {
  const {
    state,
    openModal,
    setDefaultBank,
    toggleHideBalance,
    toggleBiometric,
    resetDemoData,
  } = useWallet();

  const nextTierPoints = 2000;
  const tierProgress = Math.min(100, Math.round((state.rewardPoints / nextTierPoints) * 100));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Account Card & Loyalty Progress */}
      <div className="lg:col-span-5 space-y-6">
        <section className="bg-white rounded-3xl border border-slate-200/80 p-6">
          <div className="flex items-center gap-4">
            <SafeImage
              src={state.avatar}
              alt={state.userName}
              className="w-16 h-16 rounded-full object-cover border border-slate-200 shrink-0"
            />
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-900 truncate">{state.userName}</h2>
              <div className="mt-0.5 font-mono text-sm text-slate-600 tabular-nums">
                {state.phone}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Đã xác thực sinh trắc học & CCCD</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900">{state.memberTier}</span>
              <span className="font-mono text-slate-500 tabular-nums">
                {state.rewardPoints.toLocaleString('vi-VN')} / {nextTierPoints.toLocaleString('vi-VN')} điểm
              </span>
            </div>
            <div className="mt-2 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#A50064] to-[#D82D8B] rounded-full transition-all"
                style={{ width: `${tierProgress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Tích thêm {Math.max(0, nextTierPoints - state.rewardPoints).toLocaleString('vi-VN')} điểm để nâng hạng Thành viên Kim Cương.
            </p>
          </div>
        </section>

        {/* Financial Products Snapshot */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900">Tài sản & Hạn mức</h3>
          <div className="divide-y divide-slate-100">
            <div className="py-3 first:pt-0 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-900">Ví MoMo</div>
                <div className="text-xs text-slate-500">Nguồn tiền thanh toán chính</div>
              </div>
              <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                {state.hideBalance ? '••••••••đ' : formatVND(state.balance)}
              </div>
            </div>
            <div className="py-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-900">Túi Thần Tài</div>
                <div className="text-xs text-emerald-700">Lãi suất {state.wealthRate}%/năm</div>
              </div>
              <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                {state.hideBalance ? '••••••••đ' : formatVND(state.wealthBalance)}
              </div>
            </div>
            <div className="py-3 last:pb-0 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-900">Ví Trả Sau</div>
                <div className="text-xs text-slate-500">
                  Khả dụng {formatVND(state.payLaterLimit - state.payLaterUsed)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => openModal({ type: 'paylater' })}
                className="text-xs font-semibold text-[#A50064] hover:underline cursor-pointer"
              >
                Quản lý
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Right Column: Linked Banks & Security Settings */}
      <div className="lg:col-span-7 space-y-6">
        <section className="bg-white rounded-3xl border border-slate-200/80 p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Ngân hàng liên kết</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Nạp tiền tức thì và rút tiền miễn phí 24/7
              </p>
            </div>
            <button
              type="button"
              onClick={() => openModal({ type: 'link-bank' })}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FDF4F8] hover:bg-[#FBE9F2] text-[#A50064] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Liên kết mới</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {state.banks.map((bank) => (
              <div
                key={bank.id}
                className="py-4 first:pt-1 last:pb-1 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className="w-11 h-11 rounded-xl text-white font-display font-extrabold text-xs flex items-center justify-center shrink-0"
                    style={{ backgroundColor: bank.brandColor }}
                  >
                    {bank.shortCode}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                      <span>{bank.name}</span>
                      {bank.isDefault && (
                        <span className="text-xs font-medium text-emerald-700 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mặc định
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                      {bank.accountMask} · Số dư khả dụng {formatVND(bank.balanceDemo)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!bank.isDefault && (
                    <button
                      type="button"
                      onClick={() => setDefaultBank(bank.id)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Đặt mặc định
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openModal({ type: 'topup-withdraw', initialTab: 'topup' })}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Nạp tiền
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Security & Preferences */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-6">
          <h3 className="text-base font-bold text-slate-900 mb-4">Cài đặt & Bảo mật</h3>
          <div className="divide-y divide-slate-100">
            <div className="py-3.5 first:pt-0 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Fingerprint className="w-5 h-5 text-slate-500 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Xác thực vân tay / Face ID
                  </div>
                  <div className="text-xs text-slate-500">
                    Bảo vệ giao dịch chuyển tiền và thanh toán trên 100.000đ
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={state.biometricConfirm}
                onClick={toggleBiometric}
                className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                  state.biometricConfirm ? 'bg-[#A50064]' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    state.biometricConfirm ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-slate-500 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">Ẩn số dư mặc định</div>
                  <div className="text-xs text-slate-500">
                    Che số dư Ví MoMo và Túi Thần Tài khi mở ứng dụng nơi công cộng
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={state.hideBalance}
                onClick={toggleHideBalance}
                className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                  state.hideBalance ? 'bg-[#A50064]' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    state.hideBalance ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="py-3.5 last:pb-0 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <RotateCcw className="w-5 h-5 text-slate-500 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">Khôi phục dữ liệu mẫu</div>
                  <div className="text-xs text-slate-500">
                    Đặt lại số dư, hóa đơn, thẻ quà và lịch sử giao dịch về trạng thái ban đầu
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={resetDemoData}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Đặt lại
              </button>
            </div>
          </div>
        </section>

        <div className="flex items-center justify-between text-xs text-slate-400 px-1">
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5" />
            Tiêu chuẩn bảo mật PCI DSS Level 1
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CreditCard className="w-3.5 h-3.5" />
            Hỗ trợ Napas 247 & VietQR
          </span>
        </div>
      </div>
    </div>
  );
}
