import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_WALLET_STATE } from '../data/initialData';
import {
  LinkedBank,
  ModalWorkflow,
  TabId,
  Transaction,
  TransactionCategory,
  WalletState,
} from '../types';
import { formatVND, generateTxId } from '../utils/format';

const STORAGE_KEY = 'momo_superapp_state_v1';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface WalletContextValue {
  state: WalletState;
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  modal: ModalWorkflow;
  openModal: (modal: ModalWorkflow) => void;
  closeModal: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
  toggleHideBalance: () => void;
  toggleBiometric: () => void;
  transferMoney: (params: {
    recipientName: string;
    recipientPhone: string;
    amount: number;
    note: string;
    mode: 'momo' | 'bank';
    bankName?: string;
    source: 'Ví MoMo' | 'Túi Thần Tài';
  }) => Transaction | null;
  simulateReceiveMoney: (params: { senderName: string; amount: number; note: string }) => Transaction;
  topUpFromBank: (bankId: string, amount: number) => Transaction | null;
  withdrawToBank: (bankId: string, amount: number) => Transaction | null;
  payMobile: (params: {
    phone: string;
    carrier: string;
    label: string;
    amount: number;
    voucherId?: string;
  }) => Transaction | null;
  payBill: (billId: string, voucherId?: string) => Transaction | null;
  wealthDeposit: (amount: number) => Transaction | null;
  wealthWithdraw: (amount: number) => Transaction | null;
  payPayLaterBalance: (amount: number) => Transaction | null;
  bookCinema: (params: {
    movieTitle: string;
    cinema: string;
    showtime: string;
    seats: string[];
    totalAmount: number;
    voucherId?: string;
  }) => Transaction | null;
  payMerchantQR: (params: {
    merchantName: string;
    amount: number;
    category: TransactionCategory;
    note: string;
    voucherId?: string;
  }) => Transaction | null;
  collectVoucher: (voucherId: string) => void;
  feedPiggy: () => void;
  donateGoldPigs: (campaignId: string, pigs: number) => boolean;
  linkNewBank: (bank: Omit<LinkedBank, 'id' | 'isDefault'>) => void;
  setDefaultBank: (bankId: string) => void;
  resetDemoData: () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

function loadState(): WalletState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_WALLET_STATE;
    const parsed = JSON.parse(raw) as WalletState;
    if (typeof parsed.balance !== 'number' || !Array.isArray(parsed.transactions)) {
      return INITIAL_WALLET_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_WALLET_STATE;
  }
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WalletState>(() => loadState());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [modal, setModal] = useState<ModalWorkflow>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (text: string, tone: 'success' | 'info' | 'error' = 'success') => {
    const id = String(Date.now());
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  };

  const openModal = (next: ModalWorkflow) => setModal(next);
  const closeModal = () => setModal(null);

  const toggleHideBalance = () =>
    setState((s) => ({ ...s, hideBalance: !s.hideBalance }));

  const toggleBiometric = () => {
    setState((s) => ({ ...s, biometricConfirm: !s.biometricConfirm }));
    showToast('Đã cập nhật cài đặt xác thực giao dịch', 'info');
  };

  const computeDiscount = (amount: number, voucherId?: string): number => {
    if (!voucherId) return 0;
    const v = state.vouchers.find((item) => item.id === voucherId && item.collected && !item.used);
    if (!v || amount < v.minSpend) return 0;
    return Math.min(v.discountAmount, amount);
  };

  const markVoucherUsed = (vouchers: WalletState['vouchers'], voucherId?: string) => {
    if (!voucherId) return vouchers;
    return vouchers.map((v) => (v.id === voucherId ? { ...v, used: true } : v));
  };

  const transferMoney: WalletContextValue['transferMoney'] = ({
    recipientName,
    recipientPhone,
    amount,
    note,
    mode,
    bankName,
    source,
  }) => {
    if (amount <= 0) {
      showToast('Vui lòng nhập số tiền hợp lệ', 'error');
      return null;
    }
    const available = source === 'Ví MoMo' ? state.balance : state.wealthBalance;
    if (amount > available) {
      showToast(`Số dư ${source} không đủ để thực hiện giao dịch`, 'error');
      return null;
    }

    const tx: Transaction = {
      id: generateTxId(),
      title:
        mode === 'bank'
          ? `Chuyển tiền ${bankName || 'Ngân hàng'} — ${recipientName}`
          : `Chuyển tiền đến ${recipientName}`,
      counterparty: recipientName,
      category: 'transfer',
      amount: -amount,
      fee: 0,
      source,
      timestamp: new Date().toISOString(),
      status: 'success',
      note: note.trim() || 'Chuyển tiền miễn phí qua MoMo',
      recipientPhone,
    };

    setState((s) => ({
      ...s,
      balance: source === 'Ví MoMo' ? s.balance - amount : s.balance,
      wealthBalance: source === 'Túi Thần Tài' ? s.wealthBalance - amount : s.wealthBalance,
      rewardPoints: s.rewardPoints + Math.max(5, Math.floor(amount / 50000)),
      piggyFood: s.piggyFood + 20,
      transactions: [tx, ...s.transactions],
    }));

    showToast(`Đã chuyển ${formatVND(amount)} đến ${recipientName}`);
    return tx;
  };

  const simulateReceiveMoney: WalletContextValue['simulateReceiveMoney'] = ({
    senderName,
    amount,
    note,
  }) => {
    const tx: Transaction = {
      id: generateTxId(),
      title: `Nhận tiền từ ${senderName}`,
      counterparty: senderName,
      category: 'receive',
      amount,
      fee: 0,
      source: 'Ví MoMo',
      timestamp: new Date().toISOString(),
      status: 'success',
      note: note || 'Chuyển tiền qua mã VietQR MoMo',
    };
    setState((s) => ({
      ...s,
      balance: s.balance + amount,
      transactions: [tx, ...s.transactions],
    }));
    showToast(`Bạn vừa nhận ${formatVND(amount)} từ ${senderName}`);
    return tx;
  };

  const topUpFromBank: WalletContextValue['topUpFromBank'] = (bankId, amount) => {
    const bank = state.banks.find((b) => b.id === bankId);
    if (!bank) return null;
    if (amount < 10000) {
      showToast('Số tiền nạp tối thiểu là 10.000đ', 'error');
      return null;
    }
    if (amount > bank.balanceDemo) {
      showToast(`Số dư tài khoản ${bank.name} không đủ`, 'error');
      return null;
    }

    const tx: Transaction = {
      id: generateTxId(),
      title: `Nạp tiền từ ${bank.name}`,
      counterparty: `${bank.name} ${bank.accountMask}`,
      category: 'topup',
      amount,
      fee: 0,
      source: bank.name,
      timestamp: new Date().toISOString(),
      status: 'success',
      note: 'Nạp tiền vào Ví MoMo tức thì',
    };

    setState((s) => ({
      ...s,
      balance: s.balance + amount,
      banks: s.banks.map((b) =>
        b.id === bankId ? { ...b, balanceDemo: b.balanceDemo - amount } : b
      ),
      transactions: [tx, ...s.transactions],
    }));
    showToast(`Đã nạp ${formatVND(amount)} từ ${bank.name}`);
    return tx;
  };

  const withdrawToBank: WalletContextValue['withdrawToBank'] = (bankId, amount) => {
    const bank = state.banks.find((b) => b.id === bankId);
    if (!bank) return null;
    if (amount < 10000) {
      showToast('Số tiền rút tối thiểu là 10.000đ', 'error');
      return null;
    }
    if (amount > state.balance) {
      showToast('Số dư Ví MoMo không đủ để rút', 'error');
      return null;
    }

    const tx: Transaction = {
      id: generateTxId(),
      title: `Rút tiền về ${bank.name}`,
      counterparty: `${bank.name} ${bank.accountMask}`,
      category: 'withdraw',
      amount: -amount,
      fee: 0,
      source: 'Ví MoMo',
      timestamp: new Date().toISOString(),
      status: 'success',
      note: 'Rút tiền miễn phí về ngân hàng liên kết',
    };

    setState((s) => ({
      ...s,
      balance: s.balance - amount,
      banks: s.banks.map((b) =>
        b.id === bankId ? { ...b, balanceDemo: b.balanceDemo + amount } : b
      ),
      transactions: [tx, ...s.transactions],
    }));
    showToast(`Đã rút ${formatVND(amount)} về ${bank.name}`);
    return tx;
  };

  const payMobile: WalletContextValue['payMobile'] = ({
    phone,
    carrier,
    label,
    amount,
    voucherId,
  }) => {
    const discount = computeDiscount(amount, voucherId);
    const finalPay = Math.max(0, amount - discount);
    if (finalPay > state.balance) {
      showToast('Số dư Ví MoMo không đủ', 'error');
      return null;
    }

    const tx: Transaction = {
      id: generateTxId(),
      title: `${label} — ${phone}`,
      counterparty: carrier,
      category: 'mobile',
      amount: -finalPay,
      fee: 0,
      discount,
      source: 'Ví MoMo',
      timestamp: new Date().toISOString(),
      status: 'success',
      note: `${carrier} · Giá gốc ${formatVND(amount)}`,
      recipientPhone: phone,
    };

    setState((s) => ({
      ...s,
      balance: s.balance - finalPay,
      rewardPoints: s.rewardPoints + 15,
      piggyFood: s.piggyFood + 25,
      vouchers: markVoucherUsed(s.vouchers, discount > 0 ? voucherId : undefined),
      transactions: [tx, ...s.transactions],
    }));

    showToast(`Thanh toán thành công ${formatVND(finalPay)} cho ${phone}`);
    return tx;
  };

  const payBill: WalletContextValue['payBill'] = (billId, voucherId) => {
    const bill = state.bills.find((b) => b.id === billId && !b.paid);
    if (!bill) return null;
    const discount = computeDiscount(bill.amount, voucherId);
    const finalPay = Math.max(0, bill.amount - discount);
    if (finalPay > state.balance) {
      showToast('Số dư Ví MoMo không đủ để thanh toán hóa đơn', 'error');
      return null;
    }

    const tx: Transaction = {
      id: generateTxId(),
      title: `Thanh toán ${bill.provider}`,
      counterparty: bill.provider,
      category: 'bill',
      amount: -finalPay,
      fee: 0,
      discount,
      source: 'Ví MoMo',
      timestamp: new Date().toISOString(),
      status: 'success',
      note: `Mã KH: ${bill.customerCode} · ${bill.period}`,
    };

    setState((s) => ({
      ...s,
      balance: s.balance - finalPay,
      rewardPoints: s.rewardPoints + 30,
      piggyFood: s.piggyFood + 40,
      bills: s.bills.map((b) => (b.id === billId ? { ...b, paid: true } : b)),
      vouchers: markVoucherUsed(s.vouchers, discount > 0 ? voucherId : undefined),
      transactions: [tx, ...s.transactions],
    }));

    showToast(`Đã thanh toán hóa đơn ${bill.provider}`);
    return tx;
  };

  const wealthDeposit: WalletContextValue['wealthDeposit'] = (amount) => {
    if (amount < 10000) {
      showToast('Số tiền nạp vào Túi tối thiểu 10.000đ', 'error');
      return null;
    }
    if (amount > state.balance) {
      showToast('Số dư Ví MoMo không đủ', 'error');
      return null;
    }

    const tx: Transaction = {
      id: generateTxId(),
      title: 'Nạp tiền vào Túi Thần Tài',
      counterparty: 'Túi Thần Tài',
      category: 'wealth',
      amount: -amount,
      fee: 0,
      source: 'Ví MoMo',
      timestamp: new Date().toISOString(),
      status: 'success',
      note: `Sinh lời tự động ${state.wealthRate}%/năm`,
    };

    setState((s) => ({
      ...s,
      balance: s.balance - amount,
      wealthBalance: s.wealthBalance + amount,
      rewardPoints: s.rewardPoints + 20,
      transactions: [tx, ...s.transactions],
    }));

    showToast(`Đã nạp ${formatVND(amount)} vào Túi Thần Tài`);
    return tx;
  };

  const wealthWithdraw: WalletContextValue['wealthWithdraw'] = (amount) => {
    if (amount < 10000) {
      showToast('Số tiền rút tối thiểu 10.000đ', 'error');
      return null;
    }
    if (amount > state.wealthBalance) {
      showToast('Số dư Túi Thần Tài không đủ', 'error');
      return null;
    }

    const tx: Transaction = {
      id: generateTxId(),
      title: 'Rút tiền từ Túi Thần Tài về Ví',
      counterparty: 'Túi Thần Tài',
      category: 'wealth',
      amount,
      fee: 0,
      source: 'Túi Thần Tài',
      timestamp: new Date().toISOString(),
      status: 'success',
      note: 'Rút linh hoạt 24/7 miễn phí',
    };

    setState((s) => ({
      ...s,
      balance: s.balance + amount,
      wealthBalance: s.wealthBalance - amount,
      transactions: [tx, ...s.transactions],
    }));

    showToast(`Đã rút ${formatVND(amount)} về Ví MoMo`);
    return tx;
  };

  const payPayLaterBalance: WalletContextValue['payPayLaterBalance'] = (amount) => {
    if (amount <= 0 || amount > state.payLaterUsed) {
      showToast('Số tiền thanh toán không hợp lệ', 'error');
      return null;
    }
    if (amount > state.balance) {
      showToast('Số dư Ví MoMo không đủ', 'error');
      return null;
    }

    const tx: Transaction = {
      id: generateTxId(),
      title: 'Thanh toán dư nợ Ví Trả Sau',
      counterparty: 'Ví Trả Sau MoMo',
      category: 'paylater',
      amount: -amount,
      fee: 0,
      source: 'Ví MoMo',
      timestamp: new Date().toISOString(),
      status: 'success',
      note: 'Thanh toán đúng hạn, không phát sinh lãi suất',
    };

    setState((s) => ({
      ...s,
      balance: s.balance - amount,
      payLaterUsed: s.payLaterUsed - amount,
      rewardPoints: s.rewardPoints + 25,
      transactions: [tx, ...s.transactions],
    }));

    showToast(`Đã thanh toán ${formatVND(amount)} dư nợ Ví Trả Sau`);
    return tx;
  };

  const bookCinema: WalletContextValue['bookCinema'] = ({
    movieTitle,
    cinema,
    showtime,
    seats,
    totalAmount,
    voucherId,
  }) => {
    const discount = computeDiscount(totalAmount, voucherId);
    const finalPay = Math.max(0, totalAmount - discount);
    if (finalPay > state.balance) {
      showToast('Số dư Ví MoMo không đủ để đặt vé', 'error');
      return null;
    }

    const tx: Transaction = {
      id: generateTxId(),
      title: `Vé xem phim: ${movieTitle}`,
      counterparty: cinema,
      category: 'cinema',
      amount: -finalPay,
      fee: 0,
      discount,
      source: 'Ví MoMo',
      timestamp: new Date().toISOString(),
      status: 'success',
      note: `Suất ${showtime} · Ghế ${seats.join(', ')}`,
    };

    setState((s) => ({
      ...s,
      balance: s.balance - finalPay,
      rewardPoints: s.rewardPoints + 35,
      piggyFood: s.piggyFood + 30,
      vouchers: markVoucherUsed(s.vouchers, discount > 0 ? voucherId : undefined),
      transactions: [tx, ...s.transactions],
    }));

    showToast(`Đặt vé thành công — Ghế ${seats.join(', ')}`);
    return tx;
  };

  const payMerchantQR: WalletContextValue['payMerchantQR'] = ({
    merchantName,
    amount,
    category,
    note,
    voucherId,
  }) => {
    const discount = computeDiscount(amount, voucherId);
    const finalPay = Math.max(0, amount - discount);
    if (finalPay > state.balance) {
      showToast('Số dư Ví MoMo không đủ để thanh toán', 'error');
      return null;
    }

    const tx: Transaction = {
      id: generateTxId(),
      title: `Thanh toán ${merchantName}`,
      counterparty: merchantName,
      category,
      amount: -finalPay,
      fee: 0,
      discount,
      source: 'Ví MoMo',
      timestamp: new Date().toISOString(),
      status: 'success',
      note: note || 'Thanh toán mã QR MoMo',
    };

    setState((s) => ({
      ...s,
      balance: s.balance - finalPay,
      rewardPoints: s.rewardPoints + 15,
      piggyFood: s.piggyFood + 20,
      vouchers: markVoucherUsed(s.vouchers, discount > 0 ? voucherId : undefined),
      transactions: [tx, ...s.transactions],
    }));

    showToast(`Đã thanh toán ${formatVND(finalPay)} tại ${merchantName}`);
    return tx;
  };

  const collectVoucher = (voucherId: string) => {
    setState((s) => ({
      ...s,
      vouchers: s.vouchers.map((v) => (v.id === voucherId ? { ...v, collected: true } : v)),
    }));
    showToast('Đã lưu thẻ quà vào ví Ưu đãi của bạn');
  };

  const feedPiggy = () => {
    if (state.piggyFood < 50) {
      showToast('Cần tối thiểu 50g thức ăn để cho Heo ăn', 'info');
      return;
    }
    setState((s) => ({
      ...s,
      piggyFood: s.piggyFood - 50,
      goldPigs: s.goldPigs + 2,
    }));
    showToast('Heo Đất vừa tạo thêm +2 Heo Vàng!');
  };

  const donateGoldPigs = (campaignId: string, pigs: number) => {
    if (pigs <= 0 || pigs > state.goldPigs) {
      showToast('Số Heo Vàng hiện tại chưa đủ', 'error');
      return false;
    }
    setState((s) => ({
      ...s,
      goldPigs: s.goldPigs - pigs,
      rewardPoints: s.rewardPoints + pigs * 10,
      campaigns: s.campaigns.map((c) =>
        c.id === campaignId
          ? {
              ...c,
              currentGoldPigs: c.currentGoldPigs + pigs,
              donorsCount: c.donorsCount + 1,
            }
          : c
      ),
    }));
    showToast(`Cảm ơn bạn đã quyên góp ${pigs} Heo Vàng!`);
    return true;
  };

  const linkNewBank: WalletContextValue['linkNewBank'] = (bank) => {
    const newBank: LinkedBank = {
      ...bank,
      id: `b-${Date.now()}`,
      isDefault: false,
    };
    setState((s) => ({
      ...s,
      banks: [...s.banks, newBank],
    }));
    showToast(`Đã liên kết ngân hàng ${bank.name} thành công`);
  };

  const setDefaultBank = (bankId: string) => {
    setState((s) => ({
      ...s,
      banks: s.banks.map((b) => ({ ...b, isDefault: b.id === bankId })),
    }));
    showToast('Đã thay đổi nguồn tiền ngân hàng mặc định', 'info');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_WALLET_STATE);
    showToast('Đã khôi phục dữ liệu mẫu Ví MoMo', 'info');
  };

  return (
    <WalletContext.Provider
      value={{
        state,
        activeTab,
        setActiveTab,
        modal,
        openModal,
        closeModal,
        searchQuery,
        setSearchQuery,
        toast,
        showToast,
        toggleHideBalance,
        toggleBiometric,
        transferMoney,
        simulateReceiveMoney,
        topUpFromBank,
        withdrawToBank,
        payMobile,
        payBill,
        wealthDeposit,
        wealthWithdraw,
        payPayLaterBalance,
        bookCinema,
        payMerchantQR,
        collectVoucher,
        feedPiggy,
        donateGoldPigs,
        linkNewBank,
        setDefaultBank,
        resetDemoData,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used inside WalletProvider');
  return ctx;
}
