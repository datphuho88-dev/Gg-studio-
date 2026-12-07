import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Building2,
  CheckCircle2,
  Copy,
  Repeat,
  Send,
  Wallet,
} from 'lucide-react';
import { useWallet } from '../../context/WalletContext';
import { CONTACTS } from '../../data/initialData';
import { formatDateTime, formatVND, getCategoryLabel } from '../../utils/format';
import { SafeImage, VietQRGraphic } from '../MoMoLogo';

const AMOUNT_PRESETS = [50000, 100000, 200000, 500000, 1000000, 2000000];
const VIETNAM_BANKS = ['Vietcombank', 'Techcombank', 'MB Bank', 'BIDV', 'ACB', 'TPBank', 'VPBank'];

export function TransferModal({
  presetName,
  presetPhone,
  presetAmount,
  initialMode = 'momo',
}: {
  presetName?: string;
  presetPhone?: string;
  presetAmount?: number;
  initialMode?: 'momo' | 'bank';
}) {
  const { state, transferMoney, openModal } = useWallet();
  const [mode, setMode] = useState<'momo' | 'bank'>(initialMode);
  const [recipientName, setRecipientName] = useState(presetName || '');
  const [recipientPhone, setRecipientPhone] = useState(presetPhone || '');
  const [bankName, setBankName] = useState('Vietcombank');
  const [amountStr, setAmountStr] = useState(presetAmount ? String(presetAmount) : '200000');
  const [note, setNote] = useState('');
  const [source, setSource] = useState<'Ví MoMo' | 'Túi Thần Tài'>('Ví MoMo');

  const amount = Number(amountStr.replace(/[^\d]/g, '')) || 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientPhone.trim()) return;
    const finalName = recipientName.trim() || (mode === 'bank' ? `TK ${recipientPhone}` : recipientPhone);
    const tx = transferMoney({
      recipientName: finalName,
      recipientPhone: recipientPhone.trim(),
      amount,
      note,
      mode,
      bankName: mode === 'bank' ? bankName : undefined,
      source,
    });
    if (tx) {
      openModal({ type: 'receipt', transactionId: tx.id });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Mode Switch */}
      <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100">
        <button
          type="button"
          onClick={() => setMode('momo')}
          className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            mode === 'momo' ? 'bg-white text-[#A50064] shadow-xs' : 'text-slate-600'
          }`}
        >
          Đến Ví MoMo
        </button>
        <button
          type="button"
          onClick={() => setMode('bank')}
          className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            mode === 'bank' ? 'bg-white text-[#A50064] shadow-xs' : 'text-slate-600'
          }`}
        >
          Đến Ngân hàng 247
        </button>
      </div>

      {/* Quick Contacts */}
      <div>
        <div className="text-xs font-semibold text-slate-600 mb-2">Người nhận gần đây</div>
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {CONTACTS.map((c) => {
            const selected = recipientPhone === (mode === 'bank' ? c.bankAccount : c.phone);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setRecipientName(c.name);
                  if (mode === 'bank' && c.bankAccount) {
                    setRecipientPhone(c.bankAccount);
                    if (c.bankName) setBankName(c.bankName);
                  } else {
                    setRecipientPhone(c.phone);
                  }
                }}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer shrink-0 ${
                  selected
                    ? 'border-[#A50064] bg-[#FDF4F8]'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                {c.avatar ? (
                  <SafeImage src={c.avatar} alt={c.name} className="w-7 h-7 rounded-full object-cover" />
                ) : (
                  <span className={`w-7 h-7 rounded-full ${c.accentBg} text-[10px] font-bold flex items-center justify-center`}>
                    {c.initials}
                  </span>
                )}
                <span className="text-xs font-semibold text-slate-800 whitespace-nowrap">
                  {c.name.split(' ').slice(-2).join(' ')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recipient Inputs */}
      <div className="space-y-3">
        {mode === 'bank' && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Ngân hàng thụ hưởng
            </label>
            <select
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900"
            >
              {VIETNAM_BANKS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {mode === 'bank' ? 'Số tài khoản' : 'Số điện thoại MoMo'}
            </label>
            <input
              type="text"
              required
              value={recipientPhone}
              onChange={(e) => setRecipientPhone(e.target.value)}
              placeholder={mode === 'bank' ? 'VD: 0071 0012 9842 1' : 'VD: 0908 321 654'}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tên người nhận
            </label>
            <input
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Tự động điền hoặc nhập tên"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Amount */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Số tiền chuyển (VNĐ)</label>
        <input
          type="text"
          inputMode="numeric"
          required
          value={amount ? amount.toLocaleString('vi-VN') : ''}
          onChange={(e) => setAmountStr(e.target.value.replace(/[^\d]/g, ''))}
          placeholder="0"
          className="w-full h-12 px-4 rounded-xl border border-slate-200 font-mono text-xl font-bold text-[#A50064] tabular-nums"
        />
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {AMOUNT_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setAmountStr(String(preset))}
              className={`min-h-[36px] rounded-xl text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer ${
                amount === preset
                  ? 'bg-[#FDF4F8] text-[#A50064] border border-[#A50064]/40'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              {formatVND(preset)}
            </button>
          ))}
        </div>
      </div>

      {/* Note & Funding Source */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Lời nhắn</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="VD: Gửi tiền ăn trưa"
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Nguồn tiền</label>
          <select
            value={source}
            onChange={(e) => setSource(e.target.value as 'Ví MoMo' | 'Túi Thần Tài')}
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="Ví MoMo">Ví MoMo ({formatVND(state.balance)})</option>
            <option value="Túi Thần Tài">Túi Thần Tài ({formatVND(state.wealthBalance)})</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={amount <= 0 || !recipientPhone.trim()}
        className="w-full h-12 rounded-xl bg-[#A50064] hover:bg-[#8E0056] disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <Send className="w-4 h-4" />
        <span>Chuyển {amount > 0 ? formatVND(amount) : 'tiền'} · Miễn phí</span>
      </button>
    </form>
  );
}

export function ReceiveModal() {
  const { state, simulateReceiveMoney, showToast, openModal } = useWallet();
  const [reqAmountStr, setReqAmountStr] = useState('');
  const reqAmount = Number(reqAmountStr.replace(/[^\d]/g, '')) || 0;

  const handleCopy = () => {
    navigator.clipboard?.writeText(state.phone.replace(/\s+/g, '')).catch(() => {});
    showToast(`Đã sao chép SĐT MoMo ${state.phone}`);
  };

  const handleSimulateIncoming = () => {
    const amount = reqAmount > 0 ? reqAmount : 250000;
    const tx = simulateReceiveMoney({
      senderName: 'Phạm Quỳnh Anh',
      amount,
      note: reqAmount > 0 ? 'Thanh toán theo mã VietQR yêu cầu' : 'Chuyển tiền chia bill cà phê',
    });
    openModal({ type: 'receipt', transactionId: tx.id });
  };

  return (
    <div className="space-y-5 text-center">
      <div>
        <div className="text-sm font-bold text-slate-900">{state.userName}</div>
        <div className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
          VietQR MoMo · {state.phone}
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 inline-block">
        <VietQRGraphic seed={`RECEIVE-${state.phone}-${reqAmount}`} size={196} />
        {reqAmount > 0 && (
          <div className="mt-2 font-mono text-sm font-bold text-[#A50064] tabular-nums">
            Số tiền yêu cầu: {formatVND(reqAmount)}
          </div>
        )}
      </div>

      <div className="text-left">
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Nhập số tiền muốn nhận (không bắt buộc)
        </label>
        <input
          type="text"
          inputMode="numeric"
          value={reqAmount ? reqAmount.toLocaleString('vi-VN') : ''}
          onChange={(e) => setReqAmountStr(e.target.value.replace(/[^\d]/g, ''))}
          placeholder="Để trống nếu người gửi tự nhập"
          className="w-full h-11 px-3.5 rounded-xl border border-slate-200 font-mono text-sm tabular-nums"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className="h-11 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Copy className="w-4 h-4" />
          <span>Sao chép SĐT</span>
        </button>
        <button
          type="button"
          onClick={handleSimulateIncoming}
          className="h-11 rounded-xl bg-[#A50064] hover:bg-[#8E0056] text-white text-xs font-semibold cursor-pointer"
        >
          Thử nhận {reqAmount > 0 ? formatVND(reqAmount) : '250.000đ'}
        </button>
      </div>
    </div>
  );
}

export function TopUpWithdrawModal({ initialTab = 'topup' }: { initialTab?: 'topup' | 'withdraw' }) {
  const { state, topUpFromBank, withdrawToBank, openModal } = useWallet();
  const [tab, setTab] = useState<'topup' | 'withdraw'>(initialTab);
  const defaultBank = state.banks.find((b) => b.isDefault) || state.banks[0];
  const [bankId, setBankId] = useState(defaultBank?.id || '');
  const [amountStr, setAmountStr] = useState('500000');

  const amount = Number(amountStr.replace(/[^\d]/g, '')) || 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tx = tab === 'topup' ? topUpFromBank(bankId, amount) : withdrawToBank(bankId, amount);
    if (tx) {
      openModal({ type: 'receipt', transactionId: tx.id });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100">
        <button
          type="button"
          onClick={() => setTab('topup')}
          className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            tab === 'topup' ? 'bg-white text-[#A50064] shadow-xs' : 'text-slate-600'
          }`}
        >
          Nạp tiền vào Ví
        </button>
        <button
          type="button"
          onClick={() => setTab('withdraw')}
          className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            tab === 'withdraw' ? 'bg-white text-[#A50064] shadow-xs' : 'text-slate-600'
          }`}
        >
          Rút về Ngân hàng
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 flex items-center justify-between">
        <span className="text-xs text-slate-500">Số dư Ví MoMo hiện tại</span>
        <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
          {formatVND(state.balance)}
        </span>
      </div>

      <div>
        <div className="text-xs font-semibold text-slate-700 mb-2">
          {tab === 'topup' ? 'Chọn ngân hàng nguồn' : 'Chọn ngân hàng nhận tiền'}
        </div>
        <div className="space-y-2">
          {state.banks.map((bank) => {
            const active = bank.id === bankId;
            return (
              <button
                key={bank.id}
                type="button"
                onClick={() => setBankId(bank.id)}
                className={`w-full p-3.5 rounded-2xl border flex items-center justify-between text-left transition-colors cursor-pointer ${
                  active ? 'border-[#A50064] bg-[#FDF4F8]' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="w-9 h-9 rounded-xl text-white text-[11px] font-extrabold flex items-center justify-center"
                    style={{ backgroundColor: bank.brandColor }}
                  >
                    {bank.shortCode}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{bank.name}</div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      {bank.accountMask} · Số dư {formatVND(bank.balanceDemo)}
                    </div>
                  </div>
                </div>
                {active && <CheckCircle2 className="w-5 h-5 text-[#A50064] shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Số tiền (VNĐ)</label>
        <input
          type="text"
          inputMode="numeric"
          required
          value={amount ? amount.toLocaleString('vi-VN') : ''}
          onChange={(e) => setAmountStr(e.target.value.replace(/[^\d]/g, ''))}
          className="w-full h-12 px-4 rounded-xl border border-slate-200 font-mono text-xl font-bold text-[#A50064] tabular-nums"
        />
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {[100000, 200000, 500000, 1000000, 2000000, 5000000].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setAmountStr(String(val))}
              className={`min-h-[36px] rounded-xl text-xs font-mono font-semibold tabular-nums cursor-pointer ${
                amount === val
                  ? 'bg-[#FDF4F8] text-[#A50064] border border-[#A50064]/40'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              {formatVND(val)}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={amount < 10000}
        className="w-full h-12 rounded-xl bg-[#A50064] hover:bg-[#8E0056] disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <Wallet className="w-4 h-4" />
        <span>
          {tab === 'topup' ? 'Xác nhận nạp' : 'Xác nhận rút'} {formatVND(amount)}
        </span>
      </button>
    </form>
  );
}

export function ReceiptModal({ transactionId }: { transactionId: string }) {
  const { state, closeModal, openModal } = useWallet();
  const tx = state.transactions.find((t) => t.id === transactionId);

  if (!tx) {
    return <div className="text-sm text-slate-500 py-6 text-center">Không tìm thấy giao dịch.</div>;
  }

  const isIncoming = tx.amount > 0;

  return (
    <div className="space-y-5">
      <div className="text-center pb-4 border-b border-slate-100">
        <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <div className="mt-2.5 text-xs font-semibold text-emerald-700">Giao dịch thành công</div>
        <div
          className={`mt-1 font-mono text-3xl font-bold tabular-nums ${
            isIncoming ? 'text-emerald-700' : 'text-slate-900'
          }`}
        >
          {formatVND(tx.amount, true)}
        </div>
        <div className="mt-1 text-sm font-medium text-slate-700">{tx.title}</div>
      </div>

      <dl className="space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Mã giao dịch</dt>
          <dd className="font-mono font-semibold text-slate-900 tabular-nums">{tx.id}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Thời gian</dt>
          <dd className="text-slate-900 tabular-nums">{formatDateTime(tx.timestamp)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Đối tác / Người nhận</dt>
          <dd className="font-medium text-slate-900 text-right">{tx.counterparty}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Danh mục</dt>
          <dd className="text-slate-900">{getCategoryLabel(tx.category)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Nguồn tiền</dt>
          <dd className="text-slate-900">{tx.source}</dd>
        </div>
        {tx.discount && tx.discount > 0 ? (
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Ưu đãi thẻ quà</dt>
            <dd className="font-mono font-semibold text-[#A50064] tabular-nums">
              -{formatVND(tx.discount)}
            </dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Phí giao dịch</dt>
          <dd className="font-semibold text-emerald-700">Miễn phí</dd>
        </div>
        {tx.note && (
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500 shrink-0">Nội dung</dt>
            <dd className="text-slate-800 text-right">{tx.note}</dd>
          </div>
        )}
      </dl>

      <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3">
        {tx.category === 'transfer' && tx.recipientPhone ? (
          <button
            type="button"
            onClick={() =>
              openModal({
                type: 'transfer',
                mode: 'momo',
                presetName: tx.counterparty,
                presetPhone: tx.recipientPhone,
                presetAmount: Math.abs(tx.amount),
              })
            }
            className="h-11 rounded-xl bg-[#FDF4F8] hover:bg-[#FBE9F2] text-[#A50064] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Repeat className="w-4 h-4" />
            <span>Chuyển lại</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => openModal({ type: 'transfer', mode: 'momo' })}
            className="h-11 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>Giao dịch mới</span>
          </button>
        )}
        <button
          type="button"
          onClick={closeModal}
          className="h-11 rounded-xl bg-[#A50064] hover:bg-[#8E0056] text-white text-xs font-semibold cursor-pointer"
        >
          Hoàn tất
        </button>
      </div>
    </div>
  );
}

const BANK_OPTIONS = [
  { name: 'MB Bank', shortCode: 'MB', brandColor: '#1428A0' },
  { name: 'BIDV', shortCode: 'BIDV', brandColor: '#006B68' },
  { name: 'ACB', shortCode: 'ACB', brandColor: '#0055A5' },
  { name: 'TPBank', shortCode: 'TPB', brandColor: '#5B2D90' },
  { name: 'VPBank', shortCode: 'VPB', brandColor: '#008446' },
];

export function LinkBankModal() {
  const { linkNewBank, closeModal } = useWallet();
  const [selected, setSelected] = useState(BANK_OPTIONS[0]);
  const [last4, setLast4] = useState('6824');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = last4.replace(/[^\d]/g, '').slice(-4) || '6824';
    linkNewBank({
      name: selected.name,
      shortCode: selected.shortCode,
      brandColor: selected.brandColor,
      accountMask: `•••• ${digits}`,
      balanceDemo: 15000000,
    });
    closeModal();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <div className="text-xs font-semibold text-slate-700 mb-2">Chọn ngân hàng liên kết</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {BANK_OPTIONS.map((b) => {
            const active = selected.shortCode === b.shortCode;
            return (
              <button
                key={b.shortCode}
                type="button"
                onClick={() => setSelected(b)}
                className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                  active ? 'border-[#A50064] bg-[#FDF4F8]' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span
                  className="inline-flex w-9 h-7 rounded-lg text-white text-[10px] font-extrabold items-center justify-center"
                  style={{ backgroundColor: b.brandColor }}
                >
                  {b.shortCode}
                </span>
                <div className="mt-2 text-xs font-semibold text-slate-900">{b.name}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          4 số cuối tài khoản / thẻ nội địa
        </label>
        <input
          type="text"
          maxLength={4}
          required
          value={last4}
          onChange={(e) => setLast4(e.target.value.replace(/[^\d]/g, ''))}
          className="w-full h-11 px-3.5 rounded-xl border border-slate-200 font-mono text-sm tabular-nums"
        />
      </div>

      <button
        type="submit"
        className="w-full h-12 rounded-xl bg-[#A50064] hover:bg-[#8E0056] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
      >
        <Building2 className="w-4 h-4" />
        <span>Liên kết {selected.name} ngay</span>
      </button>
    </form>
  );
}
