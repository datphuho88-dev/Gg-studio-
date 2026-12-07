import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useWallet } from '../context/WalletContext';
import { ModalWorkflow } from '../types';
import {
  LinkBankModal,
  ReceiptModal,
  ReceiveModal,
  TopUpWithdrawModal,
  TransferModal,
} from './modals/CoreWalletModals';
import {
  BillsModal,
  CharityModal,
  CinemaModal,
  MobileTopUpModal,
  PayLaterModal,
  QRPayModal,
  WealthModal,
} from './modals/ServicesModals';

function getModalTitle(modal: Exclude<ModalWorkflow, null>): string {
  switch (modal.type) {
    case 'transfer':
      return 'Chuyển tiền miễn phí';
    case 'receive':
      return 'Nhận tiền qua VietQR';
    case 'topup-withdraw':
      return 'Nạp / Rút tiền Ví MoMo';
    case 'mobile-topup':
      return 'Nạp điện thoại & Data 4G/5G';
    case 'bills':
      return 'Thanh toán hóa đơn';
    case 'wealth':
      return 'Túi Thần Tài';
    case 'paylater':
      return 'Ví Trả Sau MoMo';
    case 'cinema':
      return 'Đặt vé xem phim';
    case 'charity':
      return 'Heo Đất MoMo';
    case 'qr-pay':
      return 'Xác nhận thanh toán QR';
    case 'receipt':
      return 'Biên lai giao dịch';
    case 'link-bank':
      return 'Liên kết ngân hàng';
  }
}

export function WorkflowModalHost() {
  const { modal, closeModal } = useWallet();

  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal, closeModal]);

  if (!modal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={getModalTitle(modal)}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Mobile Drag Handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-slate-300" />
        </div>

        {/* Sheet Header */}
        <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate">
            {getModalTitle(modal)}
          </h3>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Đóng"
            className="min-w-[40px] min-h-[40px] rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Sheet Body */}
        <div className="p-5 sm:p-6 overflow-y-auto">
          {modal.type === 'transfer' && (
            <TransferModal
              presetName={modal.presetName}
              presetPhone={modal.presetPhone}
              presetAmount={modal.presetAmount}
              initialMode={modal.mode}
            />
          )}
          {modal.type === 'receive' && <ReceiveModal />}
          {modal.type === 'topup-withdraw' && (
            <TopUpWithdrawModal initialTab={modal.initialTab} />
          )}
          {modal.type === 'mobile-topup' && (
            <MobileTopUpModal
              initialTab={modal.initialTab}
              initialVoucherId={modal.voucherId}
            />
          )}
          {modal.type === 'bills' && (
            <BillsModal initialBillId={modal.billId} initialVoucherId={modal.voucherId} />
          )}
          {modal.type === 'wealth' && <WealthModal initialTab={modal.initialTab} />}
          {modal.type === 'paylater' && <PayLaterModal />}
          {modal.type === 'cinema' && <CinemaModal initialVoucherId={modal.voucherId} />}
          {modal.type === 'charity' && <CharityModal />}
          {modal.type === 'qr-pay' && (
            <QRPayModal
              merchantName={modal.merchantName}
              amount={modal.amount}
              category={modal.category}
              note={modal.note}
              initialVoucherId={modal.voucherId}
            />
          )}
          {modal.type === 'receipt' && <ReceiptModal transactionId={modal.transactionId} />}
          {modal.type === 'link-bank' && <LinkBankModal />}
        </div>
      </div>
    </div>
  );
}
