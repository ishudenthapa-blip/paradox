
export enum UserType {
  BUSINESS = 'BUSINESS',
  CUSTOMER = 'CUSTOMER'
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum TransactionType {
  GIVE = 'GIVE',             // You gave goods/money as credit (Receivable increases)
  GOT = 'GOT',              // You got goods/money as credit (Payable increases)
  PAYMENT = 'PAYMENT',       // You made a payment to partner (Payable decreases)
  RECEIVED_PAYMENT = 'RECEIVED_PAYMENT' // You received a payment from partner (Receivable decreases)
}

export type Language = 'en' | 'ne';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: UserType;
  pin: string;
  businessName?: string;
  address?: string;
  location?: string;
  gst?: string;
  isVerified?: boolean;
  language?: Language;
}

export interface Transaction {
  id: string;
  ledgerId: string;
  creatorId: string;
  approverId: string;
  type: TransactionType;
  amount: number;
  description: string;
  date: string;
  dueDate?: string;
  invoiceNumber?: string;
  status: TransactionStatus;
  approvedAt?: string;
  attachmentUrl?: string;
}

export interface LedgerContact {
  id: string;
  participantIds: string[];
  participantInfo: Record<string, { name: string; phone: string; type: UserType; isVerified?: boolean }>;
  lastUpdate: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: 'CONNECTION' | 'TRANSACTION' | 'APPROVAL';
  title: string;
  message: string;
  date: string;
  read: boolean;
  relatedId?: string;
}
