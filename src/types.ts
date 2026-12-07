export type TabId = 'home' | 'offers' | 'qr' | 'history' | 'profile';

export type ModalWorkflow =
  | null
  | { type: 'transfer'; presetPhone?: string; presetName?: string; presetAmount?: number; mode?: 'momo' | 'bank' }
  | { type: 'receive' }
  | { type: 'topup-withdraw'; initialTab?: 'topup' | 'withdraw' }
  | { type: 'mobile-topup'; initialTab?: 'phone' | 'data'; voucherId?: string }
  | { type: 'bills'; billId?: string; voucherId?: string }
  | { type: 'wealth'; initialTab?: 'deposit' | 'withdraw' }
  | { type: 'paylater' }
  | { type: 'cinema'; voucherId?: string }
  | { type: 'charity' }
  | { type: 'qr-pay'; merchantName: string; amount: number; category: TransactionCategory; note: string; voucherId?: string }
  | { type: 'receipt'; transactionId: string }
  | { type: 'link-bank' };

export type TransactionCategory =
  | 'transfer'
  | 'receive'
  | 'topup'
  | 'withdraw'
  | 'mobile'
  | 'bill'
  | 'food'
  | 'cinema'
  | 'wealth'
  | 'charity'
  | 'paylater';

export interface Transaction {
  id: string;
  title: string;
  counterparty: string;
  category: TransactionCategory;
  amount: number; // positive = incoming, negative = outgoing
  fee: number;
  discount?: number;
  source: string;
  timestamp: string; // ISO string
  status: 'success' | 'pending';
  note?: string;
  recipientPhone?: string;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  avatar?: string;
  initials: string;
  accentBg: string;
  bankName?: string;
  bankAccount?: string;
}

export interface LinkedBank {
  id: string;
  name: string;
  shortCode: string;
  accountMask: string;
  balanceDemo: number;
  isDefault: boolean;
  brandColor: string;
}

export interface BillItem {
  id: string;
  provider: string;
  category: 'electric' | 'water' | 'internet';
  customerCode: string;
  customerName: string;
  period: string;
  dueDate: string;
  amount: number;
  paid: boolean;
}

export interface Voucher {
  id: string;
  code: string;
  title: string;
  merchant: string;
  category: 'food' | 'shopping' | 'bill' | 'travel' | 'cinema' | 'mobile';
  discountAmount: number;
  minSpend: number;
  expiry: string;
  collected: boolean;
  used: boolean;
  description: string;
}

export interface CharityCampaign {
  id: string;
  title: string;
  organization: string;
  targetGoldPigs: number;
  currentGoldPigs: number;
  donorsCount: number;
  summary: string;
}

export interface WalletState {
  userName: string;
  phone: string;
  avatar: string;
  verified: boolean;
  memberTier: 'Thành viên Bạc' | 'Thành viên Vàng' | 'Thành viên Kim Cương';
  rewardPoints: number;
  balance: number;
  hideBalance: boolean;
  biometricConfirm: boolean;
  wealthBalance: number;
  wealthMonthlyInterest: number;
  wealthRate: number; // e.g., 4.5 (% per year)
  payLaterLimit: number;
  payLaterUsed: number;
  goldPigs: number;
  piggyFood: number;
  banks: LinkedBank[];
  bills: BillItem[];
  vouchers: Voucher[];
  transactions: Transaction[];
  campaigns: CharityCampaign[];
}
