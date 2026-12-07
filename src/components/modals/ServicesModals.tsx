import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Film,
  HeartHandshake,
  PiggyBank,
  ReceiptText,
  Smartphone,
  Store,
  Ticket,
} from 'lucide-react';
import { useWallet } from '../../context/WalletContext';
import { MOVIES } from '../../data/initialData';
import { TransactionCategory } from '../../types';
import { formatVND } from '../../utils/format';

const CARRIERS = ['Viettel', 'Mobifone', 'Vinaphone', 'Vietnamobile'];
const PHONE_AMOUNTS = [20000, 50000, 100000, 200000, 300000, 500000];
const DATA_PACKS = [
  { id: 'd1', name: 'ST15K', detail: '3GB / 3 ngày', price: 15000 },
  { id: 'd2', name: 'ST30K', detail: '7GB / 7 ngày', price: 30000 },
  { id: 'd3', name: 'SD70', detail: '1GB / ngày · 30 ngày', price: 70000 },
  { id: 'd4', name: 'SD120', detail: '2GB / ngày · 30 ngày', price: 120000 },
];

export function MobileTopUpModal({
  initialTab = 'phone',
  initialVoucherId,
}: {
  initialTab?: 'phone' | 'data';
  initialVoucherId?: string;
}) {
  const { state, payMobile, openModal } = useWallet();
  const [tab, setTab] = useState<'phone' | 'data'>(initialTab);
  const [carrier, setCarrier] = useState('Viettel');
  const [phone, setPhone] = useState(state.phone);
  const [selectedAmount, setSelectedAmount] = useState(100000);
  const [selectedPack, setSelectedPack] = useState(DATA_PACKS[2]);

  const usableVouchers = state.vouchers.filter(
    (v) => v.collected && !v.used && v.category === 'mobile'
  );
  const [voucherId, setVoucherId] = useState(
    initialVoucherId || (usableVouchers[0]?.id ?? '')
  );

  const baseAmount = tab === 'phone' ? selectedAmount : selectedPack.price;
  const activeVoucher = usableVouchers.find(
    (v) => v.id === voucherId && baseAmount >= v.minSpend
  );
  const discount = activeVoucher ? activeVoucher.discountAmount : 0;
  const finalAmount = Math.max(0, baseAmount - discount);

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    const tx = payMobile({
      phone,
      carrier,
      label: tab === 'phone' ? `Nạp ĐT ${formatVND(selectedAmount)}` : `Gói Data ${selectedPack.name}`,
      amount: baseAmount,
      voucherId: activeVoucher?.id,
    });
    if (tx) openModal({ type: 'receipt', transactionId: tx.id });
  };

  return (
    <form onSubmit={handlePay} className="space-y-5">
      <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100">
        <button
          type="button"
          onClick={() => setTab('phone')}
          className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold cursor-pointer ${
            tab === 'phone' ? 'bg-white text-[#A50064] shadow-xs' : 'text-slate-600'
          }`}
        >
          Nạp tiền điện thoại
        </button>
        <button
          type="button"
          onClick={() => setTab('data')}
          className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold cursor-pointer ${
            tab === 'data' ? 'bg-white text-[#A50064] shadow-xs' : 'text-slate-600'
          }`}
        >
          Mua Data 4G/5G
        </button>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Số điện thoại nhận</label>
        <input
          type="text"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full h-11 px-3.5 rounded-xl border border-slate-200 font-mono text-sm tabular-nums"
        />
      </div>

      <div>
        <div className="text-xs font-semibold text-slate-700 mb-2">Nhà mạng</div>
        <div className="grid grid-cols-4 gap-2">
          {CARRIERS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCarrier(c)}
              className={`min-h-[38px] rounded-xl text-xs font-semibold border cursor-pointer ${
                carrier === c
                  ? 'border-[#A50064] bg-[#FDF4F8] text-[#A50064]'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {tab === 'phone' ? (
        <div className="grid grid-cols-3 gap-2.5">
          {PHONE_AMOUNTS.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => setSelectedAmount(amt)}
              className={`p-3 rounded-2xl border text-center cursor-pointer transition-colors ${
                selectedAmount === amt
                  ? 'border-[#A50064] bg-[#FDF4F8]'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                {formatVND(amt)}
              </div>
              <div className="mt-0.5 text-[11px] text-emerald-700">Miễn phí</div>
            </button>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          {DATA_PACKS.map((pack) => (
            <button
              key={pack.id}
              type="button"
              onClick={() => setSelectedPack(pack)}
              className={`p-3.5 rounded-2xl border text-left cursor-pointer ${
                selectedPack.id === pack.id
                  ? 'border-[#A50064] bg-[#FDF4F8]'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">{pack.name}</span>
                <span className="font-mono text-xs font-bold text-[#A50064] tabular-nums">
                  {formatVND(pack.price)}
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-500">{pack.detail}</div>
            </button>
          ))}
        </div>
      )}

      {usableVouchers.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-[#FDF4F8] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-[#A50064] font-semibold">
            <Ticket className="w-4 h-4 shrink-0" />
            <span>
              {activeVoucher
                ? `Áp dụng ${activeVoucher.code} (-${formatVND(activeVoucher.discountAmount)})`
                : 'Có thẻ quà viễn thông khả dụng'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setVoucherId(voucherId ? '' : usableVouchers[0].id)}
            className="text-xs font-semibold text-slate-700 underline cursor-pointer shrink-0"
          >
            {voucherId ? 'Bỏ chọn' : 'Áp dụng'}
          </button>
        </div>
      )}

      <button
        type="submit"
        className="w-full h-12 rounded-xl bg-[#A50064] hover:bg-[#8E0056] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
      >
        <Smartphone className="w-4 h-4" />
        <span>Thanh toán {formatVND(finalAmount)}</span>
      </button>
    </form>
  );
}

export function BillsModal({
  initialBillId,
  initialVoucherId,
}: {
  initialBillId?: string;
  initialVoucherId?: string;
}) {
  const { state, payBill, openModal } = useWallet();
  const unpaid = state.bills.filter((b) => !b.paid);
  const [selectedId, setSelectedId] = useState(
    initialBillId || unpaid[0]?.id || state.bills[0]?.id || ''
  );

  const usableVouchers = state.vouchers.filter(
    (v) => v.collected && !v.used && v.category === 'bill'
  );
  const [voucherId, setVoucherId] = useState(
    initialVoucherId || (usableVouchers[0]?.id ?? '')
  );

  const selectedBill = state.bills.find((b) => b.id === selectedId);
  const activeVoucher =
    selectedBill && !selectedBill.paid
      ? usableVouchers.find((v) => v.id === voucherId && selectedBill.amount >= v.minSpend)
      : undefined;
  const finalAmount = selectedBill
    ? Math.max(0, selectedBill.amount - (activeVoucher?.discountAmount || 0))
    : 0;

  const handlePay = () => {
    if (!selectedBill || selectedBill.paid) return;
    const tx = payBill(selectedBill.id, activeVoucher?.id);
    if (tx) openModal({ type: 'receipt', transactionId: tx.id });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        {state.bills.map((bill) => {
          const active = bill.id === selectedId;
          return (
            <button
              key={bill.id}
              type="button"
              onClick={() => setSelectedId(bill.id)}
              className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                active ? 'border-[#A50064] bg-[#FDF4F8]' : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">{bill.provider}</div>
                <div className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                  {bill.customerCode} · {bill.period}
                </div>
                <div className="mt-1 text-xs">
                  {bill.paid ? (
                    <span className="text-emerald-700 font-semibold">Đã thanh toán</span>
                  ) : (
                    <span className="text-amber-700 font-medium">Hạn thanh toán: {bill.dueDate}</span>
                  )}
                </div>
              </div>
              <div className="font-mono text-base font-bold text-slate-900 tabular-nums shrink-0">
                {formatVND(bill.amount)}
              </div>
            </button>
          );
        })}
      </div>

      {selectedBill && !selectedBill.paid && usableVouchers.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-[#FDF4F8] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#A50064]">
            <Ticket className="w-4 h-4 shrink-0" />
            <span>
              {activeVoucher
                ? `Thẻ quà ${activeVoucher.code} giảm ${formatVND(activeVoucher.discountAmount)}`
                : 'Chọn thẻ quà hóa đơn giảm 30.000đ'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setVoucherId(voucherId ? '' : usableVouchers[0].id)}
            className="text-xs font-semibold text-slate-700 underline cursor-pointer shrink-0"
          >
            {voucherId ? 'Bỏ chọn' : 'Áp dụng'}
          </button>
        </div>
      )}

      {selectedBill && (
        <button
          type="button"
          disabled={selectedBill.paid}
          onClick={handlePay}
          className="w-full h-12 rounded-xl bg-[#A50064] hover:bg-[#8E0056] disabled:bg-emerald-600 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          {selectedBill.paid ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Hóa đơn này đã được thanh toán</span>
            </>
          ) : (
            <>
              <ReceiptText className="w-4 h-4" />
              <span>Thanh toán ngay · {formatVND(finalAmount)}</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}

export function WealthModal({ initialTab = 'deposit' }: { initialTab?: 'deposit' | 'withdraw' }) {
  const { state, wealthDeposit, wealthWithdraw, openModal } = useWallet();
  const [tab, setTab] = useState<'deposit' | 'withdraw'>(initialTab);
  const [amountStr, setAmountStr] = useState('1000000');

  const amount = Number(amountStr.replace(/[^\d]/g, '')) || 0;
  const projectedBalance =
    tab === 'deposit' ? state.wealthBalance + amount : Math.max(0, state.wealthBalance - amount);
  const estimatedAnnualYield = Math.round((projectedBalance * state.wealthRate) / 100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tx = tab === 'deposit' ? wealthDeposit(amount) : wealthWithdraw(amount);
    if (tx) openModal({ type: 'receipt', transactionId: tx.id });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-700 text-white">
        <div className="flex items-center justify-between text-xs text-white/80">
          <span>Số dư Túi Thần Tài</span>
          <span className="font-semibold tabular-nums">Lợi suất {state.wealthRate}%/năm</span>
        </div>
        <div className="mt-1.5 font-mono text-3xl font-bold tabular-nums">
          {formatVND(state.wealthBalance)}
        </div>
        <div className="mt-2 text-xs text-emerald-100 tabular-nums">
          Tiền lời tháng này: +{formatVND(state.wealthMonthlyInterest)} · Nhận lời mỗi ngày
        </div>
      </div>

      <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100">
        <button
          type="button"
          onClick={() => setTab('deposit')}
          className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold cursor-pointer ${
            tab === 'deposit' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          Nạp vào Túi
        </button>
        <button
          type="button"
          onClick={() => setTab('withdraw')}
          className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold cursor-pointer ${
            tab === 'withdraw' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          Rút về Ví MoMo
        </button>
      </div>

      <div>
        <div className="flex justify-between text-xs mb-1">
          <span className="font-semibold text-slate-700">Số tiền (VNĐ)</span>
          <span className="text-slate-500 tabular-nums">
            Khả dụng: {formatVND(tab === 'deposit' ? state.balance : state.wealthBalance)}
          </span>
        </div>
        <input
          type="text"
          inputMode="numeric"
          required
          value={amount ? amount.toLocaleString('vi-VN') : ''}
          onChange={(e) => setAmountStr(e.target.value.replace(/[^\d]/g, ''))}
          className="w-full h-12 px-4 rounded-xl border border-slate-200 font-mono text-xl font-bold text-slate-900 tabular-nums"
        />
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {[500000, 1000000, 2000000].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setAmountStr(String(v))}
              className="min-h-[36px] rounded-xl bg-slate-100 hover:bg-slate-200/70 text-xs font-mono font-semibold text-slate-700 tabular-nums cursor-pointer"
            >
              {formatVND(v)}
            </button>
          ))}
        </div>
      </div>

      <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between text-xs">
        <span className="text-slate-600">Ước tính tiền lời 1 năm sau giao dịch</span>
        <span className="font-mono font-bold text-emerald-700 tabular-nums">
          +{formatVND(estimatedAnnualYield)}
        </span>
      </div>

      <button
        type="submit"
        disabled={amount < 10000}
        className="w-full h-12 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
      >
        <PiggyBank className="w-4 h-4" />
        <span>
          {tab === 'deposit' ? 'Nạp vào Túi Thần Tài' : 'Rút nhanh về Ví'} · {formatVND(amount)}
        </span>
      </button>
    </form>
  );
}

export function PayLaterModal() {
  const { state, payPayLaterBalance, openModal } = useWallet();
  const available = state.payLaterLimit - state.payLaterUsed;
  const usedPct = Math.round((state.payLaterUsed / state.payLaterLimit) * 100);

  const handlePayFull = () => {
    const tx = payPayLaterBalance(state.payLaterUsed);
    if (tx) openModal({ type: 'receipt', transactionId: tx.id });
  };

  return (
    <div className="space-y-5">
      <div className="p-5 rounded-2xl bg-slate-900 text-white">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span>Hạn mức Ví Trả Sau</span>
          <span className="font-mono tabular-nums">{formatVND(state.payLaterLimit)}</span>
        </div>
        <div className="mt-2 font-mono text-3xl font-bold tabular-nums">
          {formatVND(available)}
        </div>
        <div className="mt-1 text-xs text-slate-300">Hạn mức còn lại có thể chi tiêu</div>
        <div className="mt-4 h-2 w-full rounded-full bg-white/15 overflow-hidden">
          <div className="h-full bg-[#D82D8B] rounded-full" style={{ width: `${usedPct}%` }} />
        </div>
        <div className="mt-2 flex justify-between text-xs text-slate-300 tabular-nums">
          <span>Đã sử dụng: {formatVND(state.payLaterUsed)}</span>
          <span>Miễn lãi tối đa 45 ngày</span>
        </div>
      </div>

      <div className="p-4 rounded-2xl border border-slate-200 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-500">Dư nợ kỳ sao kê tháng 12</span>
          <span className="font-mono font-bold text-slate-900 tabular-nums">
            {formatVND(state.payLaterUsed)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Hạn thanh toán miễn lãi</span>
          <span className="font-medium text-slate-900">10/01/2027</span>
        </div>
      </div>

      <button
        type="button"
        disabled={state.payLaterUsed <= 0}
        onClick={handlePayFull}
        className="w-full h-12 rounded-xl bg-[#A50064] hover:bg-[#8E0056] disabled:bg-emerald-600 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
      >
        <CreditCard className="w-4 h-4" />
        <span>
          {state.payLaterUsed > 0
            ? `Thanh toán dư nợ ${formatVND(state.payLaterUsed)}`
            : 'Bạn không còn dư nợ Ví Trả Sau'}
        </span>
      </button>
    </div>
  );
}

const SEAT_ROWS = ['D', 'E', 'F'];
const SEAT_COLS = [1, 2, 3, 4, 5, 6];
const TAKEN_SEATS = new Set(['D3', 'D4', 'E2', 'F5']);

export function CinemaModal({ initialVoucherId }: { initialVoucherId?: string }) {
  const { state, bookCinema, openModal } = useWallet();
  const [movie, setMovie] = useState(MOVIES[0]);
  const [showtime, setShowtime] = useState(MOVIES[0].showtimes[1]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>(['E4', 'E5']);

  const usableVouchers = state.vouchers.filter(
    (v) => v.collected && !v.used && v.category === 'cinema'
  );
  const [voucherId, setVoucherId] = useState(
    initialVoucherId || (usableVouchers[0]?.id ?? '')
  );

  const toggleSeat = (seat: string) => {
    if (TAKEN_SEATS.has(seat)) return;
    setSelectedSeats((prev) =>
      prev.includes(seat) ? prev.filter((s) => s !== seat) : [...prev, seat]
    );
  };

  const subtotal = selectedSeats.length * movie.price;
  const activeVoucher = usableVouchers.find((v) => v.id === voucherId && subtotal >= v.minSpend);
  const finalTotal = Math.max(0, subtotal - (activeVoucher?.discountAmount || 0));

  const handleBook = () => {
    if (selectedSeats.length === 0) return;
    const tx = bookCinema({
      movieTitle: movie.title,
      cinema: movie.cinema,
      showtime,
      seats: selectedSeats,
      totalAmount: subtotal,
      voucherId: activeVoucher?.id,
    });
    if (tx) openModal({ type: 'receipt', transactionId: tx.id });
  };

  return (
    <div className="space-y-5">
      {/* Movie Picker */}
      <div className="space-y-2">
        {MOVIES.map((m) => {
          const active = m.id === movie.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMovie(m);
                setShowtime(m.showtimes[0]);
              }}
              className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 cursor-pointer ${
                active ? 'border-[#A50064] bg-[#FDF4F8]' : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">{m.title}</div>
                <div className="mt-0.5 text-xs text-slate-500">
                  {m.cinema} · {m.format} · {m.duration}
                </div>
              </div>
              <span className="font-mono text-xs font-bold text-[#A50064] tabular-nums shrink-0">
                {formatVND(m.price)}/vé
              </span>
            </button>
          );
        })}
      </div>

      {/* Showtime Picker */}
      <div>
        <div className="text-xs font-semibold text-slate-700 mb-2">Chọn suất chiếu hôm nay</div>
        <div className="flex gap-2">
          {movie.showtimes.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setShowtime(st)}
              className={`min-h-[38px] px-4 rounded-xl font-mono text-xs font-semibold border cursor-pointer ${
                showtime === st
                  ? 'border-[#A50064] bg-[#A50064] text-white'
                  : 'border-slate-200 text-slate-700'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Mini Seat Selector */}
      <div className="p-4 rounded-2xl bg-slate-50">
        <div className="text-center text-[11px] font-semibold text-slate-400 pb-2 mb-3 border-b-2 border-slate-300">
          Màn hình chiếu
        </div>
        <div className="space-y-2">
          {SEAT_ROWS.map((row) => (
            <div key={row} className="grid grid-cols-6 gap-2">
              {SEAT_COLS.map((col) => {
                const seat = `${row}${col}`;
                const taken = TAKEN_SEATS.has(seat);
                const selected = selectedSeats.includes(seat);
                return (
                  <button
                    key={seat}
                    type="button"
                    disabled={taken}
                    onClick={() => toggleSeat(seat)}
                    className={`h-9 rounded-lg font-mono text-xs font-semibold transition-colors ${
                      taken
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : selected
                        ? 'bg-[#A50064] text-white cursor-pointer'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-[#A50064] cursor-pointer'
                    }`}
                  >
                    {seat}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
          <span>Ghế đã chọn: {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'Chưa chọn'}</span>
          <span className="font-mono font-bold text-slate-900 tabular-nums">
            {formatVND(finalTotal)}
          </span>
        </div>
      </div>

      {usableVouchers.length > 0 && (
        <div className="p-3 rounded-xl bg-[#FDF4F8] flex items-center justify-between text-xs">
          <span className="text-[#A50064] font-semibold">
            {activeVoucher ? `Đã áp dụng ${activeVoucher.code} (-${formatVND(activeVoucher.discountAmount)})` : 'Áp dụng ưu đãi xem phim'}
          </span>
          <button
            type="button"
            onClick={() => setVoucherId(voucherId ? '' : usableVouchers[0].id)}
            className="font-semibold underline text-slate-700 cursor-pointer"
          >
            {voucherId ? 'Bỏ chọn' : 'Áp dụng'}
          </button>
        </div>
      )}

      <button
        type="button"
        disabled={selectedSeats.length === 0}
        onClick={handleBook}
        className="w-full h-12 rounded-xl bg-[#A50064] hover:bg-[#8E0056] disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
      >
        <Film className="w-4 h-4" />
        <span>Đặt {selectedSeats.length} vé · {formatVND(finalTotal)}</span>
      </button>
    </div>
  );
}

export function CharityModal() {
  const { state, feedPiggy, donateGoldPigs } = useWallet();

  return (
    <div className="space-y-5">
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[#A50064] to-orange-500 text-white flex items-center justify-between gap-4">
        <div>
          <div className="text-xs text-white/80">Kho Heo Đất MoMo của bạn</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums">
            {state.goldPigs} Heo Vàng
          </div>
          <div className="mt-1 text-xs text-white/85 tabular-nums">
            Thức ăn hiện có: {state.piggyFood}g (tích lũy tự động khi giao dịch)
          </div>
        </div>
        <button
          type="button"
          onClick={feedPiggy}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-white text-[#A50064] hover:bg-rose-50 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Cho Heo ăn (-50g)
        </button>
      </div>

      <div className="space-y-3">
        {state.campaigns.map((c) => {
          const pct = Math.min(100, Math.round((c.currentGoldPigs / c.targetGoldPigs) * 100));
          return (
            <div key={c.id} className="p-4 rounded-2xl border border-slate-200 space-y-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900">{c.title}</h4>
                <div className="mt-0.5 text-xs text-slate-500">{c.organization}</div>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{c.summary}</p>
              </div>
              <div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-[#A50064] rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-1.5 flex justify-between text-xs text-slate-500 tabular-nums">
                  <span>
                    <strong className="text-slate-900">{c.currentGoldPigs.toLocaleString('vi-VN')}</strong> /{' '}
                    {c.targetGoldPigs.toLocaleString('vi-VN')} Heo Vàng ({pct}%)
                  </span>
                  <span>{c.donorsCount.toLocaleString('vi-VN')} lượt góp</span>
                </div>
              </div>
              <div className="flex gap-2">
                {[1, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    disabled={state.goldPigs < num}
                    onClick={() => donateGoldPigs(c.id, num)}
                    className="flex-1 min-h-[40px] rounded-xl bg-[#FDF4F8] hover:bg-[#FBE9F2] disabled:opacity-40 text-[#A50064] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <HeartHandshake className="w-4 h-4" />
                    <span>Góp {num} Heo Vàng</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function QRPayModal({
  merchantName,
  amount,
  category,
  note,
  initialVoucherId,
}: {
  merchantName: string;
  amount: number;
  category: TransactionCategory;
  note: string;
  initialVoucherId?: string;
}) {
  const { state, payMerchantQR, openModal } = useWallet();
  const usableVouchers = state.vouchers.filter(
    (v) => v.collected && !v.used && (v.category === 'food' || v.category === 'shopping')
  );
  const [voucherId, setVoucherId] = useState(
    initialVoucherId || (usableVouchers[0]?.id ?? '')
  );

  const activeVoucher = usableVouchers.find((v) => v.id === voucherId && amount >= v.minSpend);
  const finalAmount = Math.max(0, amount - (activeVoucher?.discountAmount || 0));

  const handleConfirm = () => {
    const tx = payMerchantQR({
      merchantName,
      amount,
      category,
      note,
      voucherId: activeVoucher?.id,
    });
    if (tx) openModal({ type: 'receipt', transactionId: tx.id });
  };

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-slate-50 flex items-center gap-3.5">
        <span className="w-11 h-11 rounded-xl bg-[#FDF4F8] text-[#A50064] flex items-center justify-center shrink-0">
          <Store className="w-5 h-5" />
        </span>
        <div className="min-w-0">
          <div className="text-sm font-bold text-slate-900 truncate">{merchantName}</div>
          <div className="text-xs text-slate-500 truncate">{note}</div>
        </div>
      </div>

      <dl className="space-y-2.5 text-sm">
        <div className="flex justify-between">
          <dt className="text-slate-500">Tổng hóa đơn</dt>
          <dd className="font-mono font-semibold text-slate-900 tabular-nums">{formatVND(amount)}</dd>
        </div>
        {activeVoucher && (
          <div className="flex justify-between">
            <dt className="text-[#A50064]">Thẻ quà {activeVoucher.code}</dt>
            <dd className="font-mono font-semibold text-[#A50064] tabular-nums">
              -{formatVND(activeVoucher.discountAmount)}
            </dd>
          </div>
        )}
        <div className="flex justify-between pt-2.5 border-t border-slate-100">
          <dt className="font-semibold text-slate-900">Số tiền thanh toán</dt>
          <dd className="font-mono text-lg font-bold text-[#A50064] tabular-nums">
            {formatVND(finalAmount)}
          </dd>
        </div>
      </dl>

      {usableVouchers.length > 0 && (
        <div className="p-3 rounded-xl bg-[#FDF4F8] flex items-center justify-between text-xs">
          <span className="font-semibold text-[#A50064]">
            {activeVoucher ? `Đang dùng ưu đãi ${activeVoucher.code}` : 'Có thẻ quà ăn uống giảm 20.000đ'}
          </span>
          <button
            type="button"
            onClick={() => setVoucherId(voucherId ? '' : usableVouchers[0].id)}
            className="font-semibold underline text-slate-700 cursor-pointer"
          >
            {voucherId ? 'Bỏ chọn' : 'Áp dụng'}
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={handleConfirm}
        className="w-full h-12 rounded-xl bg-[#A50064] hover:bg-[#8E0056] text-white font-semibold text-sm cursor-pointer"
      >
        Xác nhận thanh toán · {formatVND(finalAmount)}
      </button>
    </div>
  );
}
