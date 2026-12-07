import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Search } from 'lucide-react';
import { useWallet } from '../context/WalletContext';
import { formatDateTime, formatVND, getCategoryLabel } from '../utils/format';

const FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'in', label: 'Tiền vào' },
  { id: 'out', label: 'Tiền ra' },
  { id: 'bill', label: 'Hóa đơn & ĐT' },
  { id: 'wealth', label: 'Túi Thần Tài' },
];

export function HistoryView() {
  const { state, openModal, searchQuery, setSearchQuery } = useWallet();
  const [filter, setFilter] = useState('all');

  const query = searchQuery.trim().toLowerCase();

  const stats = useMemo(() => {
    let totalIn = 0;
    let totalOut = 0;
    for (const tx of state.transactions) {
      if (tx.amount > 0) totalIn += tx.amount;
      else totalOut += Math.abs(tx.amount);
    }
    const net = totalIn - totalOut;
    const totalVolume = totalIn + totalOut || 1;
    const inPct = Math.round((totalIn / totalVolume) * 100);
    return { totalIn, totalOut, net, inPct };
  }, [state.transactions]);

  const filtered = useMemo(() => {
    return state.transactions.filter((tx) => {
      const matchesFilter =
        filter === 'all'
          ? true
          : filter === 'in'
          ? tx.amount > 0
          : filter === 'out'
          ? tx.amount < 0
          : filter === 'bill'
          ? tx.category === 'bill' || tx.category === 'mobile'
          : tx.category === 'wealth';

      const matchesSearch =
        !query ||
        tx.title.toLowerCase().includes(query) ||
        tx.counterparty.toLowerCase().includes(query) ||
        (tx.note || '').toLowerCase().includes(query) ||
        tx.id.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [state.transactions, filter, query]);

  return (
    <div className="space-y-6">
      {/* Cashflow Summary Header */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="text-xs font-medium text-slate-500">Tổng tiền vào</div>
          <div className="mt-2 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            +{formatVND(stats.totalIn)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Nhận tiền, nạp ví và tiền lời Túi Thần Tài
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="text-xs font-medium text-slate-500">Tổng tiền chi tiêu</div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            -{formatVND(stats.totalOut)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Chuyển tiền, hóa đơn, ăn uống và dịch vụ
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Tỷ trọng dòng tiền</div>
            <div className="mt-2 font-mono text-lg font-bold text-slate-900 tabular-nums">
              Chênh lệch: {formatVND(stats.net, true)}
            </div>
          </div>
          <div className="mt-3">
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
              <div
                className="h-full bg-emerald-600 transition-all"
                style={{ width: `${stats.inPct}%` }}
              />
              <div
                className="h-full bg-[#A50064] transition-all"
                style={{ width: `${100 - stats.inPct}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] text-slate-500 tabular-nums">
              <span>Tiền vào {stats.inPct}%</span>
              <span>Chi tiêu {100 - stats.inPct}%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar + Mobile Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#A50064] text-white'
                    : 'bg-white border border-slate-200/80 text-slate-600 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="relative sm:hidden">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm mã GD, người nhận..."
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-slate-200 text-sm"
          />
        </div>
      </div>

      {/* Transaction Ledger */}
      <section className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Hiển thị {filtered.length} giao dịch</span>
          <span>Nhấn vào từng dòng để xem biên lai</span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-slate-900">Không có giao dịch nào khớp bộ lọc</p>
            <p className="mt-1 text-xs text-slate-500">
              Thử đổi bộ lọc hoặc thực hiện một giao dịch mới từ Trang chủ.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
              }}
              className="mt-4 min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
            >
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((tx) => {
              const isIncoming = tx.amount > 0;
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => openModal({ type: 'receipt', transactionId: tx.id })}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/90 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        isIncoming
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-[#FDF4F8] text-[#A50064]'
                      }`}
                    >
                      {isIncoming ? (
                        <ArrowDownLeft className="w-5 h-5" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">{tx.title}</div>
                      <div className="mt-0.5 text-xs text-slate-500 truncate">
                        {getCategoryLabel(tx.category)} · {formatDateTime(tx.timestamp)} · Mã{' '}
                        <span className="font-mono">{tx.id}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div
                      className={`font-mono text-sm sm:text-base font-bold tabular-nums ${
                        isIncoming ? 'text-emerald-700' : 'text-slate-900'
                      }`}
                    >
                      {formatVND(tx.amount, true)}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {tx.source} · Thành công
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
