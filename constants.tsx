
import { UserType } from './types';

export const COLORS = {
  RECEIVE: 'text-emerald-600',
  RECEIVE_BG: 'bg-emerald-50',
  PAY: 'text-rose-600',
  PAY_BG: 'bg-rose-50',
  PENDING: 'text-amber-600',
  PENDING_BG: 'bg-amber-50',
  NEUTRAL: 'text-slate-600',
  NEUTRAL_BG: 'bg-slate-50',
};

export const DEMO_USERS = {
  RAM: {
    id: 'user_ram',
    name: 'Ram Bahadur Tamang',
    email: 'ram.kirana@gmail.com',
    phone: '9841000001',
    type: UserType.BUSINESS,
    businessName: 'Kathmandu Kirana Store',
    pin: '1111',
    isVerified: true
  },
  HIMALAYAN: {
    id: 'user_himalayan',
    name: 'Himalayan Electronics',
    email: 'contact@himalayan.com',
    phone: '9841000002',
    type: UserType.BUSINESS,
    businessName: 'Himalayan Electronics & Mobile',
    pin: '2222',
    isVerified: true
  }
};

export const MOCK_USER = DEMO_USERS.RAM;

export const INITIAL_CONTACTS = [
  {
    id: 'l_himalayan',
    partnerId: 'user_himalayan',
    partnerName: 'Himalayan Electronics',
    partnerPhone: '9841000002',
    partnerType: 'BUSINESS',
    lastUpdate: new Date().toISOString()
  }
];
