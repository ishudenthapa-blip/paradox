
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Users, 
  Bell, 
  Search, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Clock, 
  CheckCircle2, 
  XCircle,
  ShieldCheck,
  User as UserIcon,
  LogOut,
  Info,
  ChevronLeft,
  Store,
  UserCheck,
  Edit2,
  Phone,
  Plus,
  Home,
  Mail,
  MapPin,
  Lock,
  ArrowDownToLine,
  ArrowUpFromLine,
  Filter,
  CreditCard,
  FileText,
  History,
  RotateCcw,
  Trash2,
  Check,
  Paperclip,
  Image as ImageIcon,
  ExternalLink,
  BadgeCheck,
  Languages,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

import { User, UserType, Transaction, TransactionStatus, TransactionType, AppNotification, Language } from './types';
import { DEMO_USERS } from './constants';
import { translations, TranslationKey } from './translations';

// --- Global Components ---

const Toast: React.FC<{ message: string; type: 'success' | 'error' | 'info'; onClose: () => void }> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgClass = type === 'success' ? 'bg-emerald-600' : type === 'error' ? 'bg-rose-600' : 'bg-blue-600';

  return (
    <div className={`fixed top-10 left-1/2 -translate-x-1/2 z-[9000] px-6 py-3 rounded-2xl text-white font-bold shadow-2xl animate-in slide-in-from-top-10 duration-500 flex items-center gap-3 ${bgClass}`}>
      {type === 'success' ? <CheckCircle2 size={20} /> : <Info size={20} />}
      <span className="text-sm font-bold tracking-tight">{message}</span>
    </div>
  );
};

// --- Modals ---

const AddTransactionModal: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void; 
  type: TransactionType | null; 
  onAdd: (amount: number, description: string, attachment?: string) => void;
  partnerName: string;
  t: (key: TranslationKey) => string;
}> = ({ isOpen, onClose, type, onAdd, partnerName, t }) => {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [attachment, setAttachment] = useState<string | undefined>(undefined);
  const [fileName, setFileName] = useState('');

  if (!isOpen || !type) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachment(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(parseFloat(amount))) return;
    onAdd(parseFloat(amount), description || (type === TransactionType.GIVE ? t('gave_credit') : t('made_payment')), attachment);
    setAmount('');
    setDescription('');
    setAttachment(undefined);
    setFileName('');
    onClose();
  };

  const getTitle = () => {
    switch(type) {
      case TransactionType.GIVE: return t('gave_credit');
      case TransactionType.PAYMENT: return t('made_payment');
      default: return "New Record";
    }
  };

  const getThemeColor = () => {
    if (type === TransactionType.GIVE) return "bg-emerald-600";
    return "bg-blue-600";
  };

  return (
    <div className="fixed inset-0 z-[1200] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-t-[2.5rem] sm:rounded-[2.5rem] w-full max-w-lg p-8 animate-in slide-in-from-bottom duration-300">
        <div className="flex justify-between items-center mb-6">
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-slate-900 leading-none">{getTitle()}</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Partner: {partnerName}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full"><XCircle size={24} className="text-slate-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-1">{t('amount_rs')}</label>
            <input type="number" autoFocus required value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" className="w-full px-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-2xl text-2xl font-black outline-none focus:border-blue-600 transition-all" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-1">{t('description')}</label>
            <div className="relative">
              <FileText className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g. Purchase Invoice" className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-600 transition-all" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-1">{t('attachment')}</label>
            <div className="relative group">
              <label className="flex items-center gap-3 px-6 py-4 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all">
                <Paperclip size={20} className="text-slate-400" />
                <span className="text-sm font-bold text-slate-500 truncate">
                  {fileName || t('upload_file')}
                </span>
                <input type="file" className="hidden" onChange={handleFileChange} accept="image/*,.pdf" />
              </label>
              {attachment && (
                <button 
                  type="button"
                  onClick={() => { setAttachment(undefined); setFileName(''); }}
                  className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-1 shadow-lg active:scale-90"
                >
                  <XCircle size={14} />
                </button>
              )}
            </div>
          </div>
          <button type="submit" className={`w-full py-5 rounded-3xl text-white font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all text-xs border-b-4 ${getThemeColor()} border-black/10 mt-2`}>
            Send Request to Partner
          </button>
        </form>
      </div>
    </div>
  );
};

const PinModal: React.FC<{ isOpen: boolean; onClose: () => void; onConfirm: (pin: string) => void; user: User }> = ({ isOpen, onClose, onConfirm, user }) => {
  const [pin, setPin] = useState('');
  
  useEffect(() => { 
    if (pin.length === 4) { 
      onConfirm(pin); 
      setPin(''); 
    } 
  }, [pin, onConfirm]);

  if (!isOpen) return null;

  const handleKeyPress = (val: string) => {
    if (val === 'delete') {
      setPin(prev => prev.slice(0, -1));
    } else if (val === 'cancel') {
      setPin('');
      onClose();
    } else if (pin.length < 4) {
      setPin(prev => prev + val);
    }
  };

  return (
    <div className="fixed inset-0 z-[8000] flex items-center justify-center bg-slate-950 p-6 animate-in fade-in duration-300">
      <div className="w-full max-w-sm space-y-12 animate-in zoom-in duration-300">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-blue-600 rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl text-white rotate-3">
            <ShieldCheck size={40} />
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">Security Verification</h2>
          <p className="text-slate-400 font-medium">Enter PIN to authorize mutual entry</p>
        </div>

        <div className="flex justify-center gap-6">
          {[0, 1, 2, 3].map(i => (
            <div 
              key={i} 
              className={`w-6 h-6 rounded-full border-2 transition-all duration-300 ${
                pin.length > i 
                  ? 'bg-blue-500 border-blue-500 scale-125 shadow-[0_0_15px_rgba(59,130,246,0.8)]' 
                  : 'bg-transparent border-slate-800'
              }`} 
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'cancel', '0', 'delete'].map((val, idx) => {
            const isSpecial = val === 'cancel' || val === 'delete';
            return (
              <button 
                key={idx} 
                onClick={() => handleKeyPress(val)} 
                className={`h-20 rounded-[1.5rem] flex flex-col items-center justify-center text-3xl font-black transition-all active:scale-90 active:bg-blue-600 ${
                  isSpecial 
                    ? 'text-slate-400 hover:text-white' 
                    : 'bg-white/10 border border-white/20 text-white hover:bg-white/20'
                }`}
              >
                {val === 'delete' ? '←' : val === 'cancel' ? <span className="text-[10px] font-black uppercase tracking-widest">Cancel</span> : val}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const AddContactModal: React.FC<{ isOpen: boolean; onClose: () => void; onAdd: (name: string, phone: string, type: UserType) => void; t: (key: TranslationKey) => string; }> = ({ isOpen, onClose, onAdd, t }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [type, setType] = useState<UserType>(UserType.CUSTOMER);
  if (!isOpen) return null;
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || phone.length < 10) return;
    onAdd(name, phone, type);
    setName('');
    setPhone('');
    onClose();
  };
  return (
    <div className="fixed inset-0 z-[1200] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-t-[2.5rem] sm:rounded-[2.5rem] w-full max-w-lg p-8 animate-in slide-in-from-bottom duration-300">
        <div className="flex justify-between items-center mb-6">
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-slate-900 leading-none">{t('new_ledger')}</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Connect with a partner</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full"><XCircle size={24} className="text-slate-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-1">{t('partner_name')}</label>
            <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="Full Name" className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-600 transition-all" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-1">{t('mobile_number')}</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">+977</span>
              <input type="tel" required value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="98XXXXXXXX" className="w-full pl-16 pr-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-600 transition-all" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-1">Type</label>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setType(UserType.CUSTOMER)} className={`py-3 rounded-xl font-bold text-[10px] tracking-widest transition-all ${type === UserType.CUSTOMER ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-100 text-slate-500'}`}>CUSTOMER</button>
              <button type="button" onClick={() => setType(UserType.BUSINESS)} className={`py-3 rounded-xl font-bold text-[10px] tracking-widest transition-all ${type === UserType.BUSINESS ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-100 text-slate-500'}`}>BUSINESS</button>
            </div>
          </div>
          <button type="submit" className="w-full py-5 rounded-3xl bg-blue-600 text-white font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all text-xs border-b-4 border-blue-800 mt-2">{t('create_connection')}</button>
        </form>
      </div>
    </div>
  );
};

const EditProfileModal: React.FC<{ isOpen: boolean; onClose: () => void; user: User; onUpdate: (data: Partial<User>) => void; }> = ({ isOpen, onClose, user, onUpdate }) => {
  const [name, setName] = useState(user.name);
  const [businessName, setBusinessName] = useState(user.businessName || '');
  const [location, setLocation] = useState(user.location || '');
  const [address, setAddress] = useState(user.address || '');
  if (!isOpen) return null;
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); onUpdate({ name, businessName, location, address }); onClose(); };
  return (
    <div className="fixed inset-0 z-[1200] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-t-[2.5rem] sm:rounded-[2.5rem] w-full max-w-lg p-8 animate-in slide-in-from-bottom duration-300">
        <div className="flex justify-between items-center mb-6">
          <div className="space-y-1"><h3 className="text-2xl font-black text-slate-900 leading-none">Edit Profile</h3><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Update your details</p></div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full"><XCircle size={24} className="text-slate-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1"><label className="text-[10px] font-black uppercase text-slate-400 ml-1">Full Name</label><input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-600 transition-all" /></div>
          {user.type === UserType.BUSINESS ? (
            <>
              <div className="space-y-1"><label className="text-[10px] font-black uppercase text-slate-400 ml-1">Business Name</label><input type="text" value={businessName} onChange={e => setBusinessName(e.target.value)} className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-600 transition-all" /></div>
              <div className="space-y-1"><label className="text-[10px] font-black uppercase text-slate-400 ml-1">Location</label><input type="text" value={location} onChange={e => setLocation(e.target.value)} className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-600 transition-all" /></div>
            </>
          ) : (
            <div className="space-y-1"><label className="text-[10px] font-black uppercase text-slate-400 ml-1">Address</label><textarea value={address} onChange={e => setAddress(e.target.value)} rows={3} className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-600 transition-all resize-none" /></div>
          )}
          <button type="submit" className="w-full py-5 rounded-3xl bg-blue-600 text-white font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all text-xs border-b-4 border-blue-800 mt-2">Save Changes</button>
        </form>
      </div>
    </div>
  );
};

// --- Activity Summary Component ---

const ActivitySummary: React.FC<{ t: (key: TranslationKey) => string }> = ({ t }) => {
  const chartData = [
    { day: 'Sun', credit: 4000, payment: 2400 },
    { day: 'Mon', credit: 3000, payment: 5398 },
    { day: 'Tue', credit: 2000, payment: 1800 },
    { day: 'Wed', credit: 2780, payment: 3908 },
    { day: 'Thu', credit: 1890, payment: 4800 },
    { day: 'Fri', credit: 2390, payment: 3800 },
    { day: 'Sat', credit: 3490, payment: 4300 },
  ];

  return (
    <div className="bg-white p-6 rounded-[2.5rem] border-2 border-slate-100 shadow-sm space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Weekly Activity</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Credit vs Payments</p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
            <span className="text-[9px] font-black uppercase text-slate-500">Credit</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            <span className="text-[9px] font-black uppercase text-slate-500">Payment</span>
          </div>
        </div>
      </div>

      <div className="h-32 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis 
              dataKey="day" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 9, fontWeight: 700, fill: '#94a3b8' }} 
            />
            <Tooltip 
              cursor={{ fill: '#f8fafc' }} 
              contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '10px' }} 
            />
            <Bar dataKey="credit" fill="#10b981" radius={[3, 3, 0, 0]} barSize={10} />
            <Bar dataKey="payment" fill="#3b82f6" radius={[3, 3, 0, 0]} barSize={10} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="pt-2 border-t border-slate-50 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-emerald-50 rounded-lg text-emerald-600">
            <TrendingUp size={12} />
          </div>
          <p className="text-[10px] font-black text-slate-800">High Credit: Sun</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600">
            <TrendingDown size={12} />
          </div>
          <p className="text-[10px] font-black text-slate-800">High Pay: Mon</p>
        </div>
      </div>
    </div>
  );
};

// --- Auth Components ---

const LoginFlow: React.FC<{ onAuthSuccess: (user: User) => void; registeredUsers: Record<string, User>; onNewUser: (user: User) => void; }> = ({ onAuthSuccess, registeredUsers, onNewUser }) => {
  const [step, setStep] = useState<'EMAIL' | 'OTP' | 'TYPE' | 'DETAILS' | 'PIN'>('EMAIL');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [phone, setPhone] = useState('');
  const [userType, setUserType] = useState<UserType>(UserType.BUSINESS);
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState('');
  const [pin, setPin] = useState('');
  const [isSending, setIsSending] = useState(false);
  const handleEmailSubmit = () => { if (!email.includes('@')) return; setIsSending(true); setTimeout(() => { setIsSending(false); setStep('OTP'); }, 1000); };
  const handleOtpChange = (index: number, value: string) => { if (value.length > 1) value = value.slice(-1); const newOtp = [...otp]; newOtp[index] = value; setOtp(newOtp); if (value !== '' && index < 3) otpRefs.current[index + 1]?.focus(); };
  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => { if (e.key === 'Backspace' && otp[index] === '' && index > 0) otpRefs.current[index - 1]?.focus(); };
  const handleOtpVerify = () => { const combinedOtp = otp.join(''); if (combinedOtp.length < 4) return; const existingUser = Object.values(registeredUsers).find(u => u.email.toLowerCase() === email.toLowerCase()); if (existingUser) onAuthSuccess(existingUser); else setStep('TYPE'); };
  const handleFinishSignup = () => { const newUser: User = { id: 'user_' + Date.now(), name, email, phone, type: userType, pin, businessName: userType === UserType.BUSINESS ? businessName : undefined, address: userType === UserType.CUSTOMER ? address : undefined, location: userType === UserType.BUSINESS ? location : undefined, isVerified: true, language: 'en' }; onNewUser(newUser); onAuthSuccess(newUser); };
  const isDetailsValid = () => { if (!name || phone.length < 10) return false; return userType === UserType.BUSINESS ? (!!businessName && !!location) : !!address; };

  const renderStep = () => {
    switch (step) {
      case 'EMAIL': return (<div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500"><div className="text-center space-y-2"><div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-blue-100 mb-6 rotate-3"><ShieldCheck className="w-10 h-10 text-white" /></div><h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">TrustKhata</h1><p className="text-slate-500 font-medium text-sm">Safe & Mutual Digital Ledger</p></div><div className="space-y-4"><div className="space-y-1"><label className="text-[10px] font-black uppercase text-slate-400 ml-1 tracking-widest">Login / Signup Email</label><div className="relative"><Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" /><input type="email" placeholder="example@gmail.com" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-600 transition-all" /></div></div><button disabled={!email.includes('@') || isSending} onClick={handleEmailSubmit} className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ${email.includes('@') ? 'bg-blue-600 hover:bg-blue-700 active:scale-95 shadow-blue-200' : 'bg-slate-300'}`}>{isSending ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Get OTP Code'}</button></div></div>);
      case 'OTP': return (<div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-400"><button onClick={() => setStep('EMAIL')} className="p-2 -ml-2 text-slate-400 hover:text-slate-600 flex items-center gap-1 text-sm font-bold"><ChevronLeft size={20} /> Back</button><div className="space-y-2"><h1 className="text-2xl font-bold text-slate-900">Enter OTP</h1><p className="text-slate-500">Verify your session with the 4-digit code.</p></div><div className="flex justify-center gap-3">{[0, 1, 2, 3].map((i) => (<input key={i} ref={(el) => { otpRefs.current[i] = el; }} type="tel" maxLength={1} value={otp[i]} onChange={(e) => handleOtpChange(i, e.target.value)} onKeyDown={(e) => handleOtpKeyDown(i, e)} className="w-14 h-16 bg-white border-2 border-slate-100 rounded-2xl text-center text-2xl font-black outline-none focus:border-blue-600 transition-all shadow-sm" />))}</div><button disabled={otp.join('').length < 4} onClick={handleOtpVerify} className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all ${otp.join('').length === 4 ? 'bg-blue-600 hover:bg-blue-700 active:scale-95 shadow-blue-200' : 'bg-slate-300'}`}>Verify & Proceed</button></div>);
      case 'TYPE': return (<div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-400"><div className="space-y-2"><h1 className="text-2xl font-bold text-slate-900">Account Type</h1><p className="text-slate-500">You're new here! Tell us who you are.</p></div><div className="grid grid-cols-1 gap-4"><button onClick={() => { setUserType(UserType.BUSINESS); setStep('DETAILS'); }} className="group p-6 bg-white border-2 border-slate-100 rounded-3xl text-left hover:border-blue-600 transition-all active:scale-98 shadow-sm"><div className="flex items-center gap-4"><div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors"><Store size={28} /></div><div><h3 className="font-bold text-slate-800 text-lg">Business Owner</h3><p className="text-sm text-slate-500">Managing a shop or service</p></div></div></button><button onClick={() => { setUserType(UserType.CUSTOMER); setStep('DETAILS'); }} className="group p-6 bg-white border-2 border-slate-100 rounded-3xl text-left hover:border-purple-600 transition-all active:scale-98 shadow-sm"><div className="flex items-center gap-4"><div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-colors"><UserCheck size={28} /></div><div><h3 className="font-bold text-slate-800 text-lg">Customer</h3><p className="text-sm text-slate-500">Personal tracking</p></div></div></button></div></div>);
      case 'DETAILS': return (<div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-400 h-[80vh] overflow-y-auto pb-10 scrollbar-hide"><div className="space-y-2 sticky top-0 bg-slate-50 pt-2 pb-4 z-10"><h1 className="text-2xl font-bold text-slate-900">Complete Profile</h1><p className="text-slate-500 text-sm">One-time setup for your account.</p></div><div className="space-y-5"><div className="space-y-1"><label className="text-[10px] font-black uppercase text-slate-400 ml-1">Full Name</label><input type="text" placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-600 transition-all" /></div><div className="space-y-1"><label className="text-[10px] font-black uppercase text-slate-400 ml-1">Mobile</label><div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">+977</span><input type="tel" placeholder="98XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} className="w-full pl-16 pr-4 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-600 transition-all" /></div></div>{userType === UserType.BUSINESS ? (<><div className="space-y-1"><label className="text-[10px] font-black uppercase text-slate-400 ml-1">Shop Name</label><input type="text" placeholder="Kirana Shop" value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="w-full px-4 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-600 transition-all" /></div><div className="space-y-1"><label className="text-[10px] font-black uppercase text-slate-400 ml-1">Location</label><input type="text" placeholder="City" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full px-4 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-600 transition-all" /></div></>) : (<div className="space-y-1"><label className="text-[10px] font-black uppercase text-slate-400 ml-1">Address</label><textarea placeholder="Home Address" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-4 py-4 bg-white border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-600 transition-all resize-none" /></div>)}<button disabled={!isDetailsValid()} onClick={() => setStep('PIN')} className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all ${isDetailsValid() ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-300'}`}>Set Security PIN</button></div></div>);
      case 'PIN': return (<div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-400"><div className="text-center space-y-4"><div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto"><Lock size={32} /></div><h1 className="text-2xl font-bold text-slate-900 leading-tight">Security PIN</h1><p className="text-slate-500 text-sm">Create a 4-digit PIN for confirming entries.</p></div><div className="flex justify-center gap-4">{[0, 1, 2, 3].map((i) => (<div key={i} className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${pin.length > i ? 'bg-blue-600 border-blue-600' : 'bg-transparent border-slate-200'}`} />))}</div><div className="grid grid-cols-3 gap-3 px-6">{['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'delete'].map((val, idx) => (<button key={idx} onClick={() => { if (val === 'delete') setPin(prev => prev.slice(0, -1)); else if (val !== '' && pin.length < 4) setPin(prev => prev + val); }} className={`h-14 rounded-2xl flex items-center justify-center text-xl font-black transition-all ${val === '' ? 'invisible' : 'bg-white border-2 border-slate-50 active:bg-blue-600 active:text-white'}`}>{val === 'delete' ? '←' : val}</button>))}</div><button disabled={pin.length < 4} onClick={handleFinishSignup} className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all ${pin.length === 4 ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-300'}`}>Create Account</button></div>);
    }
  };
  return <div className="min-h-screen bg-slate-50 p-6 flex flex-col justify-center max-w-sm mx-auto shadow-sm">{renderStep()}</div>;
};

// --- Dashboard Component ---

const Dashboard: React.FC<{ user: User; totals: any; onNavigate: (view: string) => void; t: (key: TranslationKey) => string; }> = ({ user, totals, onNavigate, t }) => {
  const netBalance = totals.net;
  const isNetReceivable = netBalance >= 0;

  return (
    <div className="space-y-6 pb-24 animate-in fade-in">
      <header className="sticky top-0 z-30 bg-slate-50/80 backdrop-blur-md py-4 px-2 flex justify-between items-center border-b border-slate-200/50 -mx-4 px-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-blue-200">K</div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">TrustKhata</h1>
        </div>
        <button onClick={() => onNavigate('profile')} className="w-10 h-10 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 overflow-hidden active:scale-95 transition-all shadow-sm relative">
          <UserIcon size={20} />
          {user.isVerified && (
            <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5">
              <BadgeCheck size={12} className="text-blue-500 fill-white" />
            </div>
          )}
        </button>
      </header>

      <div className={`rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden transition-all duration-500 ${isNetReceivable ? 'bg-[#002B1E]' : 'bg-[#2B0000]'}`}>
        <div className="relative z-10">
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{isNetReceivable ? t('net_receivable') : t('net_payable')}</p>
          <h2 className="text-4xl font-black tracking-tight mb-8">Rs. {Math.abs(netBalance).toLocaleString()}</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white/5 rounded-3xl border border-white/10 flex flex-col items-center">
              <div className="flex items-center gap-2 text-emerald-400 mb-1"><ArrowDownLeft size={14} /><span className="text-[10px] font-black uppercase tracking-wider">{t('collect')}</span></div>
              <p className="text-lg font-bold">Rs. {totals.provide.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-white/5 rounded-3xl border border-white/10 flex flex-col items-center">
              <div className="flex items-center gap-2 text-rose-400 mb-1"><ArrowUpRight size={14} /><span className="text-[10px] font-black uppercase tracking-wider">{t('pay')}</span></div>
              <p className="text-lg font-bold">Rs. {totals.take.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      <ActivitySummary t={t} />
      
      <div className="bg-blue-600/5 p-6 rounded-[2.5rem] border border-blue-600/10 text-center space-y-2">
        <p className="text-xs font-bold text-slate-600">Quickly manage your ledgers and pending approvals from the bottom navigation bar below.</p>
        <div className="w-1 h-1 bg-slate-300 rounded-full mx-auto"></div>
      </div>
    </div>
  );
};

// --- Main App Entry ---

export default function App() {
  const initialUsers = JSON.parse(localStorage.getItem('tk_users') || JSON.stringify(DEMO_USERS));
  const initialSession = JSON.parse(localStorage.getItem('tk_session') || 'null');
  const initialLedgers = JSON.parse(localStorage.getItem('tk_ledgers') || '[]');
  const initialTransactions = JSON.parse(localStorage.getItem('tk_transactions') || '[]');

  const [user, setUser] = useState<User | null>(initialSession);
  const [currentView, setCurrentView] = useState('dashboard');
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isAddTxModalOpen, setIsAddTxModalOpen] = useState(false);
  const [activeTxType, setActiveTxType] = useState<TransactionType | null>(null);
  const [activeLedgerFilter, setActiveLedgerFilter] = useState<'GAVE' | 'GOT' | 'PAID' | 'RECEIVED' | null>(null);
  const [pendingTxId, setPendingTxId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [registeredUsers, setRegisteredUsers] = useState<Record<string, User>>(initialUsers);
  const [globalLedgers, setGlobalLedgers] = useState<any[]>(initialLedgers);
  const [globalTransactions, setGlobalTransactions] = useState<Transaction[]>(initialTransactions);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => { localStorage.setItem('tk_users', JSON.stringify(registeredUsers)); }, [registeredUsers]);
  useEffect(() => { localStorage.setItem('tk_session', JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem('tk_ledgers', JSON.stringify(globalLedgers)); }, [globalLedgers]);
  useEffect(() => { localStorage.setItem('tk_transactions', JSON.stringify(globalTransactions)); }, [globalTransactions]);

  const lang: Language = user?.language || 'en';
  const t = (key: TranslationKey) => translations[lang][key] || key;

  const userContactsStandings = useMemo(() => {
    if (!user) return [];
    return globalLedgers.filter(l => l.participantIds.includes(user.id)).map(l => {
      const partnerId = l.participantIds.find((id: string) => id !== user.id);
      const partnerInfo = l.participantInfo[partnerId];
      let netBalance = 0, pendingCount = 0;
      globalTransactions.filter(tx => tx.ledgerId === l.id).forEach(tx => {
        if (tx.status === TransactionStatus.APPROVED) {
          const isMeCreator = tx.creatorId === user.id;
          if (tx.type === TransactionType.GIVE) { if (isMeCreator) netBalance += tx.amount; else netBalance -= tx.amount; }
          else if (tx.type === TransactionType.PAYMENT) { if (isMeCreator) netBalance -= tx.amount; else netBalance += tx.amount; }
        } else if (tx.status === TransactionStatus.PENDING && tx.approverId === user.id) pendingCount++;
      });
      return { id: l.id, partnerId, partnerName: partnerInfo.name, partnerPhone: partnerInfo.phone, partnerType: partnerInfo.type, netBalance, pendingCount };
    });
  }, [user, globalLedgers, globalTransactions]);

  const dashboardTotals = useMemo(() => {
    let provide = 0, take = 0, net = 0;
    userContactsStandings.forEach(c => { if (c.netBalance > 0) provide += c.netBalance; else take += Math.abs(c.netBalance); net += c.netBalance; });
    return { provide, take, net };
  }, [userContactsStandings]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => setToast({ message, type });

  const addNotification = (userId: string, type: 'CONNECTION' | 'TRANSACTION' | 'APPROVAL', title: string, message: string) => {
    const newNotif: AppNotification = { id: 'n_' + Date.now(), userId, type, title, message, date: new Date().toISOString(), read: false };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleUpdateProfile = (data: Partial<User>) => { if (!user) return; const updatedUser = { ...user, ...data }; setUser(updatedUser); setRegisteredUsers(prev => ({ ...prev, [user.id]: updatedUser })); showToast("Profile updated"); };

  const handleToggleLanguage = () => {
    if (!user) return;
    const newLang: Language = user.language === 'ne' ? 'en' : 'ne';
    handleUpdateProfile({ language: newLang });
    showToast(`Language switched to ${newLang === 'ne' ? 'Nepali' : 'English'}`);
  };

  const handleAddLedger = (name: string, phone: string, type: UserType) => {
    const existingPartner = Object.values(registeredUsers).find(u => u.phone === phone);
    const partnerId = existingPartner ? existingPartner.id : 'temp_' + phone;
    const existingLedger = globalLedgers.find(l => l.participantIds.includes(user!.id) && l.participantIds.includes(partnerId));
    if (existingLedger) { showToast("Ledger already linked", "info"); return; }
    const newLedger = {
      id: 'l_' + Date.now(),
      participantIds: [user!.id, partnerId],
      participantInfo: {
        [user!.id]: { name: user!.name, phone: user!.phone, type: user!.type },
        [partnerId]: { name: existingPartner?.name || name, phone: existingPartner?.phone || phone, type: existingPartner?.type || type }
      }
    };
    setGlobalLedgers(prev => [...prev, newLedger]);
    showToast(`${t('ledger_linked')} ${name}`);
  };

  const handleAddTx = (amount: number, description: string, attachment?: string) => {
    const ledgerId = currentView.split('/')[1];
    const ledger = globalLedgers.find(l => l.id === ledgerId);
    if (!ledger || !activeTxType) return;
    const partnerId = ledger.participantIds.find((id: string) => id !== user!.id);
    const newTx: Transaction = { 
      id: 'tx_' + Date.now(), 
      ledgerId, 
      creatorId: user!.id, 
      approverId: partnerId, 
      type: activeTxType, 
      amount, 
      description, 
      date: new Date().toISOString(), 
      status: TransactionStatus.PENDING,
      attachmentUrl: attachment
    };
    setGlobalTransactions(prev => [...prev, newTx]);
    showToast(t('sent_request'));
    addNotification(partnerId, 'TRANSACTION', 'Action Required', `${user!.name} requested a new record: Rs. ${amount.toLocaleString()}`);
  };

  const handleRejectTx = (txId: string) => {
    setGlobalTransactions(prev => prev.map(t => t.id === txId ? { ...t, status: TransactionStatus.REJECTED } : t));
    showToast("Transaction Rejected", "error");
    const tx = globalTransactions.find(t => t.id === txId);
    if (tx) addNotification(tx.creatorId, 'APPROVAL', 'Record Rejected', `${user!.name} declined your entry request`);
  };

  const handleWithdrawTx = (txId: string) => {
    setGlobalTransactions(prev => prev.filter(t => t.id !== txId));
    showToast("Request Withdrawn");
  };

  const onPinConfirm = (pin: string) => {
    if (pin === user!.pin) {
      const tx = globalTransactions.find(t => t.id === pendingTxId);
      if (tx) {
        setGlobalTransactions(prev => prev.map(t => t.id === pendingTxId ? { ...t, status: TransactionStatus.APPROVED } : t));
        showToast(t('record_approved'), "success");
        addNotification(tx.creatorId, 'APPROVAL', 'Verified', `${user!.name} confirmed your record`);
      }
      setIsPinModalOpen(false);
      setPendingTxId(null);
    } else showToast(t('incorrect_pin'), "error");
  };

  const renderView = () => {
    if (currentView === 'dashboard') return <Dashboard user={user!} totals={dashboardTotals} onNavigate={setCurrentView} t={t} />;
    
    if (currentView === 'contacts') return (
      <div className="space-y-6 animate-in slide-in-from-right duration-300">
        <div className="flex justify-between items-center px-2 pt-4"><h2 className="text-3xl font-black text-slate-900 tracking-tight">{t('ledgers')}</h2><button onClick={() => setIsContactModalOpen(true)} className="p-3 bg-blue-600 text-white rounded-2xl active:scale-90"><Plus size={22} /></button></div>
        <div className="space-y-3">
          {userContactsStandings.map(c => (
            <button key={c.id} onClick={() => { setActiveLedgerFilter(null); setCurrentView(`ledger/${c.id}`); }} className="w-full p-6 bg-white border-2 border-slate-100 rounded-[2.5rem] flex items-center justify-between hover:border-blue-600 transition-all shadow-sm active:scale-98 relative">
              <div className="flex items-center gap-4"><div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black ${c.netBalance >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>{c.partnerName.charAt(0)}</div><div className="text-left font-bold text-slate-900">{c.partnerName}<p className="text-[10px] text-slate-400 uppercase font-bold">{c.partnerPhone}</p></div></div>
              <div className="text-right font-black text-lg text-slate-900">Rs. {Math.abs(c.netBalance).toLocaleString()}<p className={`text-[9px] uppercase font-black ${c.netBalance >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{c.netBalance >= 0 ? t('collect') : t('pay')}</p></div>
              {c.pendingCount > 0 && <span className="absolute top-4 right-6 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-lg animate-pulse">{c.pendingCount}</span>}
            </button>
          ))}
          {userContactsStandings.length === 0 && <div className="text-center py-20 text-slate-400 font-medium italic">Your ledger list is currently empty.</div>}
        </div>
      </div>
    );

    if (currentView === 'approvals') {
      const pendingTx = globalTransactions.filter(tx => tx.status === TransactionStatus.PENDING && tx.approverId === user!.id);
      return (
        <div className="space-y-6 animate-in slide-in-from-right duration-300">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight px-2 pt-4">{t('approvals')}</h2>
          <div className="space-y-4">
            {pendingTx.map(tx => (
              <div key={tx.id} className="p-6 bg-white border-2 border-amber-100 rounded-[2.5rem] shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-lg font-black text-slate-900">Rs. {tx.amount.toLocaleString()}</p>
                    <p className="text-[10px] font-black uppercase text-slate-400">Request from Partner</p>
                  </div>
                  <span className="text-[10px] font-black uppercase text-amber-600 bg-amber-50 px-3 py-1 rounded-full tracking-wider">{t('review_needed')}</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                  <p className="text-sm font-bold text-slate-800 leading-tight">"{tx.description}"</p>
                  <p className="text-[10px] text-slate-400 font-bold">{new Date(tx.date).toLocaleDateString()} • {tx.type === TransactionType.GIVE ? t('gave_credit') : t('made_payment')}</p>
                  {tx.attachmentUrl && (
                    <div className="pt-2">
                      <button onClick={() => window.open(tx.attachmentUrl)} className="text-[10px] font-black uppercase text-blue-600 flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-xl border border-blue-100">
                        <Paperclip size={12} /> View Attachment
                      </button>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => handleRejectTx(tx.id)} className="py-4 bg-rose-50 text-rose-600 rounded-2xl font-black uppercase text-[10px] shadow-sm active:scale-95 transition-all flex items-center justify-center gap-2"><XCircle size={14} /> {t('reject')}</button>
                  <button onClick={() => { setPendingTxId(tx.id); setIsPinModalOpen(true); }} className="py-4 bg-emerald-600 text-white rounded-2xl font-black uppercase text-[10px] shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 border-b-4 border-emerald-800"><CheckCircle2 size={14} /> {t('accept_pin')}</button>
                </div>
              </div>
            ))}
            {pendingTx.length === 0 && <div className="text-center py-20 text-slate-400 font-medium">No pending verification requests.</div>}
          </div>
        </div>
      );
    }

    if (currentView === 'notifications') return (
      <div className="space-y-6 animate-in slide-in-from-right duration-300">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight px-2 pt-4">{t('notifications')}</h2>
        {notifications.filter(n => n.userId === user!.id).map(n => (
          <div key={n.id} className="p-5 bg-white rounded-3xl flex gap-4 items-center border-l-4 border-blue-600 shadow-sm animate-in slide-in-from-left duration-200">
            <div className="flex-1"><h4 className="font-bold text-sm text-slate-900">{n.title}</h4><p className="text-xs text-slate-600 font-medium">{n.message}</p></div>
          </div>
        ))}
      </div>
    );

    if (currentView === 'profile') return (
      <div className="space-y-8 pt-6 animate-in slide-in-from-bottom duration-400 pb-20">
        <div className="text-center space-y-4">
          <div className="w-24 h-24 bg-blue-600 rounded-[2.5rem] flex items-center justify-center text-white mx-auto shadow-2xl relative">
            <UserIcon size={40} />
            {user.isVerified && (
              <div className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-xl">
                <BadgeCheck size={28} className="text-blue-500 fill-white" />
              </div>
            )}
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-black text-slate-900">{user!.name}</h2>
              <button onClick={() => setIsEditProfileModalOpen(true)} className="p-2 bg-slate-100 text-slate-400 rounded-full hover:text-blue-600 transition-colors"><Edit2 size={16} /></button>
            </div>
            {user.isVerified && (
              <div className="flex items-center gap-1.5 text-emerald-600 font-black text-[10px] uppercase tracking-wider bg-emerald-50 px-3 py-1 rounded-full">
                <BadgeCheck size={14} /> {t('verified_profile')}
              </div>
            )}
          </div>
          <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest bg-slate-100 px-4 py-1 inline-block rounded-full">{user!.type === UserType.BUSINESS ? t('business_account') : t('customer_account')}</p>
        </div>
        <div className="space-y-3 px-2">
          <div className="p-6 bg-white border-2 border-slate-100 rounded-3xl flex items-center justify-between group">
            <div className="flex items-center gap-4">
              <Languages className="text-blue-600" size={20} />
              <div className="font-bold text-slate-800 text-sm">{t('language')}: {user.language === 'ne' ? 'नेपाली' : 'English'}</div>
            </div>
            <button onClick={handleToggleLanguage} className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-100 active:scale-95 transition-all">
              {t('switch_to')}
            </button>
          </div>
          <div className="p-6 bg-white border-2 border-slate-100 rounded-3xl flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Phone className="text-blue-600" size={20} />
              <div className="font-bold text-slate-800 text-sm">{user!.phone}</div>
            </div>
            {user.isVerified && (
              <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">VERIFIED</span>
            )}
          </div>
          {user!.type === UserType.BUSINESS && <div className="p-6 bg-white border-2 border-slate-100 rounded-3xl flex items-center gap-4"><Store className="text-blue-600" size={20} /><div className="font-bold text-slate-800 text-sm">{user!.businessName}</div></div>}
          <div className="p-6 bg-white border-2 border-slate-100 rounded-3xl flex items-center gap-4"><MapPin className="text-blue-600" size={20} /><div className="font-bold text-slate-800 text-sm">{user!.location || user!.address || 'N/A'}</div></div>
        </div>
        <button onClick={() => { setUser(null); localStorage.removeItem('tk_session'); setCurrentView('dashboard'); }} className="w-full py-5 rounded-3xl bg-rose-50 text-rose-600 font-black uppercase tracking-widest flex items-center justify-center gap-3 active:scale-95 transition-all"><LogOut size={18} /> {t('logout')}</button>
      </div>
    );

    if (currentView.startsWith('ledger/')) {
      const ledgerId = currentView.split('/')[1];
      const ledger = globalLedgers.find(l => l.id === ledgerId);
      if (!ledger) return null;
      const partnerId = ledger.participantIds.find((id: string) => id !== user!.id);
      const partnerInfo = ledger.participantInfo[partnerId];
      const allTx = globalTransactions.filter(tx => tx.ledgerId === ledgerId && tx.status === TransactionStatus.APPROVED);
      const summary = {
        gave: allTx.filter(tx => tx.type === TransactionType.GIVE && tx.creatorId === user!.id).reduce((sum, tx) => sum + tx.amount, 0),
        got: allTx.filter(tx => tx.type === TransactionType.GIVE && tx.approverId === user!.id).reduce((sum, tx) => sum + tx.amount, 0),
        paid: allTx.filter(tx => tx.type === TransactionType.PAYMENT && tx.creatorId === user!.id).reduce((sum, tx) => sum + tx.amount, 0),
        received: allTx.filter(tx => tx.type === TransactionType.PAYMENT && tx.approverId === user!.id).reduce((sum, tx) => sum + tx.amount, 0)
      };

      const filteredTxs = globalTransactions.filter(tx => {
        if (tx.ledgerId !== ledgerId) return false;
        if (tx.status === TransactionStatus.REJECTED) return false;
        if (!activeLedgerFilter) return true;
        if (activeLedgerFilter === 'GAVE') return tx.type === TransactionType.GIVE && tx.creatorId === user!.id && tx.status === TransactionStatus.APPROVED;
        if (activeLedgerFilter === 'GOT') return tx.type === TransactionType.GIVE && tx.approverId === user!.id && tx.status === TransactionStatus.APPROVED;
        if (activeLedgerFilter === 'PAID') return tx.type === TransactionType.PAYMENT && tx.creatorId === user!.id && tx.status === TransactionStatus.APPROVED;
        if (activeLedgerFilter === 'RECEIVED') return tx.type === TransactionType.PAYMENT && tx.approverId === user!.id && tx.status === TransactionStatus.APPROVED;
        return true;
      }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      return (
        <div className="flex flex-col min-h-screen bg-slate-50 relative h-screen">
          <div className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between sticky top-0 z-40 shadow-sm">
            <div className="flex items-center gap-4">
              <button onClick={() => setCurrentView('contacts')} className="p-2 -ml-2"><ChevronLeft size={24} className="text-slate-900" /></button>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-black text-slate-900 leading-none">{partnerInfo.name}</h3>
                  {partnerInfo.isVerified && <BadgeCheck size={14} className="text-blue-500" />}
                </div>
                <p className="text-[10px] uppercase text-slate-400 font-bold">{partnerInfo.phone}</p>
              </div>
            </div>
            <button className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center active:scale-90 transition-all"><Phone size={18} /></button>
          </div>
          <div className="flex-1 p-4 space-y-6 overflow-y-auto pb-[280px]">
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setActiveLedgerFilter(activeLedgerFilter === 'GAVE' ? null : 'GAVE')} className={`p-5 rounded-3xl text-left border-2 transition-all ${activeLedgerFilter === 'GAVE' ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-900'}`}><div className="flex items-center gap-2 mb-1 opacity-70 font-black uppercase text-[9px]"><ArrowUpRight size={12} /> {t('gave_credit')}</div><h4 className="text-lg font-black">Rs. {summary.gave.toLocaleString()}</h4></button>
              <button onClick={() => setActiveLedgerFilter(activeLedgerFilter === 'GOT' ? null : 'GOT')} className={`p-5 rounded-3xl text-left border-2 transition-all ${activeLedgerFilter === 'GOT' ? 'bg-rose-600 border-rose-400 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-900'}`}><div className="flex items-center gap-2 mb-1 opacity-70 font-black uppercase text-[9px]"><ArrowDownLeft size={12} /> {t('got_credit')}</div><h4 className="text-lg font-black">Rs. {summary.got.toLocaleString()}</h4></button>
              <button onClick={() => setActiveLedgerFilter(activeLedgerFilter === 'PAID' ? null : 'PAID')} className={`p-5 rounded-3xl text-left border-2 transition-all ${activeLedgerFilter === 'PAID' ? 'bg-blue-600 border-blue-400 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-900'}`}><div className="flex items-center gap-2 mb-1 opacity-70 font-black uppercase text-[9px]"><ArrowUpFromLine size={12} /> {t('made_payment')}</div><h4 className="text-lg font-black">Rs. {summary.paid.toLocaleString()}</h4></button>
              <button onClick={() => setActiveLedgerFilter(activeLedgerFilter === 'RECEIVED' ? null : 'RECEIVED')} className={`p-5 rounded-3xl text-left border-2 transition-all ${activeLedgerFilter === 'RECEIVED' ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-900'}`}><div className="flex items-center gap-2 mb-1 opacity-70 font-black uppercase text-[9px]"><ArrowDownToLine size={12} /> {t('received_pay')}</div><h4 className="text-lg font-black">Rs. {summary.received.toLocaleString()}</h4></button>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center px-1"><h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{activeLedgerFilter ? t('statement') : t('full_ledger')}</h4>{activeLedgerFilter && <button onClick={() => setActiveLedgerFilter(null)} className="text-[9px] font-black uppercase text-blue-600 flex items-center gap-1"><RotateCcw size={10} /> Full View</button>}</div>
              {filteredTxs.map(tx => (
                <div key={tx.id} className={`p-5 bg-white border-2 rounded-3xl flex justify-between items-center relative shadow-sm ${tx.status === TransactionStatus.PENDING ? 'border-amber-100 bg-amber-50/20' : 'border-slate-100'}`}>
                  {tx.status === TransactionStatus.PENDING && (
                    <div className="absolute top-0 right-4 -translate-y-1/2 bg-amber-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest animate-pulse">
                      {tx.creatorId === user!.id ? t('pending_partner') : t('review_needed')}
                    </div>
                  )}
                  <div className="flex flex-col max-w-[60%]">
                    <span className="font-bold text-sm text-slate-900 leading-tight">{tx.description}</span>
                    <span className="text-[10px] text-slate-400 uppercase font-bold mt-1">{new Date(tx.date).toLocaleDateString()}</span>
                    {tx.attachmentUrl && (
                      <button onClick={() => window.open(tx.attachmentUrl)} className="text-[9px] font-black uppercase text-blue-600 flex items-center gap-1 mt-2 bg-blue-50 px-2 py-1 rounded-lg w-fit">
                        <Paperclip size={10} /> {t('attachment')}
                      </button>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className={`font-black text-slate-900 ${tx.status === TransactionStatus.PENDING ? 'opacity-40' : ''}`}>Rs. {tx.amount.toLocaleString()}</div>
                    {tx.status === TransactionStatus.PENDING && (
                      <div className="flex gap-2">
                        {tx.creatorId === user!.id ? (
                          <button onClick={() => handleWithdrawTx(tx.id)} className="text-[9px] font-black uppercase text-rose-600 flex items-center gap-1 p-1 hover:bg-rose-50 rounded"><Trash2 size={10} /> {t('withdraw')}</button>
                        ) : (
                          <button onClick={() => setCurrentView('approvals')} className="text-[9px] font-black uppercase text-blue-600 flex items-center gap-1 p-1 hover:bg-blue-50 rounded"><ShieldCheck size={10} /> {t('review')}</button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {filteredTxs.length === 0 && <div className="text-center py-20 text-slate-300 font-medium italic animate-in fade-in">{t('no_records')}</div>}
            </div>
          </div>
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[92%] max-w-[480px] z-[500] pointer-events-none">
            <div className="bg-[#0f172a] rounded-[2.5rem] p-5 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.7)] border border-white/10 pointer-events-auto grid grid-cols-2 gap-4">
              <button onClick={() => { setActiveTxType(TransactionType.GIVE); setIsAddTxModalOpen(true); }} className="bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 active:scale-95 border-b-4 border-emerald-800"><ArrowUpRight size={14} /> {t('gave_credit')}</button>
              <button onClick={() => { setActiveTxType(TransactionType.PAYMENT); setIsAddTxModalOpen(true); }} className="bg-blue-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 active:scale-95 border-b-4 border-blue-800"><ArrowUpFromLine size={14} /> {t('made_payment')}</button>
            </div>
          </div>
          <AddTransactionModal isOpen={isAddTxModalOpen} onClose={() => setIsAddTxModalOpen(false)} type={activeTxType} onAdd={handleAddTx} partnerName={partnerInfo.name} t={t} />
        </div>
      );
    }
    return null;
  };

  return (
    <div className="max-w-screen-md mx-auto min-h-screen bg-slate-50 shadow-2xl relative overflow-x-hidden border-x border-slate-200">
      {!user ? (<LoginFlow onAuthSuccess={(u) => { setUser(u); setCurrentView('dashboard'); }} registeredUsers={registeredUsers} onNewUser={(u) => setRegisteredUsers(prev => ({...prev, [u.id]: u}))} />) : (
        <>
          <main className={`p-4 ${currentView.startsWith('ledger/') ? 'p-0 min-h-screen' : 'pt-0 pb-32'}`}>{renderView()}</main>
          {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
          {!currentView.startsWith('ledger/') && (
            <div className="fixed bottom-0 left-0 right-0 h-32 pointer-events-none flex items-center justify-center z-[400]">
              <nav className="pointer-events-auto w-[92%] max-w-[450px] bg-white/95 backdrop-blur-xl border border-slate-200/50 shadow-2xl rounded-[3rem] p-2 flex justify-between items-center h-20 ring-1 ring-slate-100">
                <button onClick={() => setCurrentView('dashboard')} className={`flex flex-col items-center justify-center w-[20%] h-16 rounded-full transition-all ${currentView === 'dashboard' ? 'bg-[#2563EB] text-white shadow-lg' : 'text-[#94A3B8]'}`}><Home size={22} /><span className="text-[9px] font-black mt-1 uppercase">{t('home')}</span></button>
                <button onClick={() => { setActiveLedgerFilter(null); setCurrentView('contacts'); }} className={`flex flex-col items-center justify-center w-[20%] h-16 rounded-full transition-all ${currentView === 'contacts' ? 'bg-[#2563EB] text-white shadow-lg' : 'text-[#94A3B8]'}`}><Users size={22} /><span className="text-[9px] font-black mt-1 uppercase">{t('ledgers')}</span></button>
                <button onClick={() => setIsContactModalOpen(true)} className="w-14 h-14 bg-[#0F172A] text-white rounded-full shadow-2xl -translate-y-6 active:scale-90 border-4 border-white"><Plus size={28} /></button>
                <button onClick={() => setCurrentView('approvals')} className={`flex flex-col items-center justify-center w-[20%] h-16 rounded-full transition-all ${currentView === 'approvals' ? 'bg-[#2563EB] text-white shadow-lg' : 'text-[#94A3B8]'}`}><Clock size={22} /><span className="text-[9px] font-black mt-1 uppercase">{t('verify')}</span></button>
                <button onClick={() => setCurrentView('notifications')} className={`flex flex-col items-center justify-center w-[20%] h-16 rounded-full transition-all ${currentView === 'notifications' ? 'bg-[#2563EB] text-white shadow-lg' : 'text-[#94A3B8]'}`}><Bell size={22} /><span className="text-[9px] font-black mt-1 uppercase">{t('alerts')}</span></button>
              </nav>
            </div>
          )}
          <AddContactModal isOpen={isContactModalOpen} onClose={() => setIsContactModalOpen(false)} onAdd={handleAddLedger} t={t} />
          <EditProfileModal isOpen={isEditProfileModalOpen} onClose={() => setIsEditProfileModalOpen(false)} user={user} onUpdate={handleUpdateProfile} />
          <PinModal isOpen={isPinModalOpen} onClose={() => setIsPinModalOpen(false)} onConfirm={onPinConfirm} user={user} />
        </>
      )}
    </div>
  );
}
