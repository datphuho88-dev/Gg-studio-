export function formatVND(amount: number, showSign = false): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  if (!showSign) {
    return `${amount < 0 ? '-' : ''}${formatted}đ`;
  }
  if (amount > 0) return `+${formatted}đ`;
  if (amount < 0) return `-${formatted}đ`;
  return `0đ`;
}

export function formatShortVND(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) {
    const m = abs / 1_000_000;
    return `${Number.isInteger(m) ? m : m.toFixed(1).replace('.', ',')}tr`;
  }
  if (abs >= 1_000) {
    return `${Math.round(abs / 1_000)}k`;
  }
  return `${abs}đ`;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const mo = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();

  const isSameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isSameDay) {
    return `${hh}:${mm} hôm nay`;
  }

  return `${hh}:${mm} · ${dd}/${mo}/${yyyy}`;
}

export function generateTxId(): string {
  const rand = Math.floor(1000000000 + Math.random() * 9000000000);
  return `MM${rand}`;
}

export function getCategoryLabel(category: string): string {
  const map: Record<string, string> = {
    transfer: 'Chuyển tiền',
    receive: 'Nhận tiền',
    topup: 'Nạp tiền vào Ví',
    withdraw: 'Rút tiền về NH',
    mobile: 'Viễn thông & Data',
    bill: 'Thanh toán hóa đơn',
    food: 'Ăn uống & Cà phê',
    cinema: 'Vé xem phim',
    wealth: 'Túi Thần Tài',
    charity: 'Heo Đất MoMo',
    paylater: 'Ví Trả Sau',
  };
  return map[category] || 'Giao dịch MoMo';
}
