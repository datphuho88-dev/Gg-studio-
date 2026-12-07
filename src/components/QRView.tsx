import React, { useEffect, useState } from 'react';
import { Copy, Flashlight, QrCode, RefreshCw, ScanLine, Store } from 'lucide-react';
import { useWallet } from '../context/WalletContext';
import { QR_MERCHANTS } from '../data/initialData';
import { formatVND } from '../utils/format';
import { VietQRGraphic } from './MoMoLogo';

export function QRView() {
  const { state, openModal, showToast } = useWallet();
  const [mode, setMode] = useState<'scan' | 'paycode'>('scan');
  const [flashOn, setFlashOn] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [seedNonce, setSeedNonce] = useState(1);

  useEffect(() => {
    if (mode !== 'paycode') return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setSeedNonce((n) => n + 1);
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode]);

  const handleCopyCode = () => {
    const code = `MOMO-${state.phone.replace(/\s+/g, '')}-${seedNonce}`;
    navigator.clipboard?.writeText(code).catch(() => {});
    showToast('Đã sao chép mã nhận tiền MoMo');
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="inline-flex p-1 rounded-2xl bg-slate-200/70">
        <button
          type="button"
          onClick={() => setMode('scan')}
          className={`min-h-[42px] px-5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
            mode === 'scan' ? 'bg-white text-[#A50064] shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ScanLine className="w-4 h-4" />
          <span>Quét mã QR</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('paycode')}
          className={`min-h-[42px] px-5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
            mode === 'paycode' ? 'bg-white text-[#A50064] shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>Mã thanh toán của tôi</span>
        </button>
      </div>

      {mode === 'scan' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Simulated Camera Viewfinder */}
          <section className="lg:col-span-6 bg-slate-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-between min-h-[420px] relative overflow-hidden">
            <div className="w-full flex items-center justify-between text-xs text-white/75 z-10">
              <span>Hỗ trợ VietQR · MoMo QR · VNPAY</span>
              <button
                type="button"
                onClick={() => setFlashOn((f) => !f)}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  flashOn ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Flashlight className="w-3.5 h-3.5" />
                <span>{flashOn ? 'Đèn bật' : 'Đèn pin'}</span>
              </button>
            </div>

            {/* Scanner Frame */}
            <div className="my-8 relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center">
              <div
                className={`absolute inset-0 rounded-2xl transition-colors ${
                  flashOn ? 'bg-amber-200/10' : 'bg-white/[0.03]'
                }`}
              />
              {/* 4 Corner Brackets */}
              <span className="absolute top-0 left-0 w-9 h-9 border-t-4 border-l-4 border-[#D82D8B] rounded-tl-2xl" />
              <span className="absolute top-0 right-0 w-9 h-9 border-t-4 border-r-4 border-[#D82D8B] rounded-tr-2xl" />
              <span className="absolute bottom-0 left-0 w-9 h-9 border-b-4 border-l-4 border-[#D82D8B] rounded-bl-2xl" />
              <span className="absolute bottom-0 right-0 w-9 h-9 border-b-4 border-r-4 border-[#D82D8B] rounded-br-2xl" />

              {/* Animated Scanline */}
              <div className="absolute top-4 inset-x-4 h-0.5 bg-gradient-to-r from-transparent via-[#D82D8B] to-transparent animate-scanline" />

              <div className="text-center px-6">
                <QrCode className="w-10 h-10 text-white/40 mx-auto mb-2.5" />
                <p className="text-xs text-white/75 leading-relaxed">
                  Di chuyển camera vào vùng mã QR hoặc chọn nhanh một mã cửa hàng mẫu bên cạnh
                </p>
              </div>
            </div>

            <div className="w-full flex items-center justify-between gap-3 pt-4 border-t border-white/10 text-xs text-white/70">
              <span>Số dư khả dụng</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {state.hideBalance ? '••••••••đ' : formatVND(state.balance)}
              </span>
            </div>
          </section>

          {/* Interactive Sample Merchant QRs to Test Real Payment Immediately */}
          <section className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 p-6">
            <h2 className="text-base font-bold text-slate-900">Chọn mã QR mẫu để quét thử</h2>
            <p className="mt-1 text-xs text-slate-500">
              Chạm vào một điểm thanh toán bất kỳ để mô phỏng quét mã và thanh toán tức thì bằng Ví MoMo.
            </p>

            <div className="mt-5 divide-y divide-slate-100">
              {QR_MERCHANTS.map((m) => (
                <div
                  key={m.id}
                  className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#FDF4F8] text-[#A50064] flex items-center justify-center shrink-0">
                      <Store className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {m.merchantName}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 truncate">{m.note}</div>
                      <div className="mt-1 font-mono text-[11px] text-slate-400">{m.code}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                      {formatVND(m.amount)}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openModal({
                          type: 'qr-pay',
                          merchantName: m.merchantName,
                          amount: m.amount,
                          category: m.category,
                          note: m.note,
                        })
                      }
                      className="mt-1.5 min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#A50064] hover:bg-[#8E0056] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Quét & Trả
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <section className="max-w-xl bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 mx-auto text-center">
          <div className="text-xs font-medium text-slate-500">
            Đưa mã này cho thu ngân để thanh toán nhanh
          </div>
          <h2 className="mt-1 text-lg font-bold text-slate-900">{state.userName}</h2>
          <div className="mt-0.5 text-xs font-mono text-slate-500 tabular-nums">{state.phone}</div>

          <div className="mt-6 p-5 rounded-2xl bg-slate-50 inline-block">
            <VietQRGraphic seed={`${state.phone}-${seedNonce}`} size={210} />
          </div>

          <div className="mt-4 flex items-center justify-center gap-3 text-xs text-slate-500 tabular-nums">
            <span>Tự động làm mới sau {countdown} giây</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => {
                setSeedNonce((n) => n + 1);
                setCountdown(60);
              }}
              className="text-[#A50064] font-semibold inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Làm mới
            </button>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleCopyCode}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>Sao chép mã</span>
            </button>
            <button
              type="button"
              onClick={() => openModal({ type: 'receive' })}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#A50064] hover:bg-[#8E0056] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Tạo mã QR nhận tiền
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
