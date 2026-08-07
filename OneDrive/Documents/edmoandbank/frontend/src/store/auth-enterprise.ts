// Enhanced User Model with KYC Status
import { create } from 'zustand';

export interface KYCVerification {
  emailVerified: boolean;
  emailVerifiedAt?: string;
  idVerified: boolean;
  idVerifiedAt?: string;
  addressVerified: boolean;
  addressVerifiedAt?: string;
  backgroundCheckPassed: boolean;
  backgroundCheckDate?: string;
  overallStatus: 'pending' | 'verified' | 'rejected' | 'under_review';
}

export interface UserAccount {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  phone: string;
  ssn: string; // masked in frontend
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  employment: {
    employer: string;
    jobTitle: string;
    income: number;
  };
  kyc: KYCVerification;
  status: 'pending_verification' | 'verified' | 'active' | 'suspended' | 'rejected';
  createdAt: string;
  role: 'user' | 'admin';
  twoFactorEnabled: boolean;
  bankAccounts: BankAccount[];
}

export interface BankAccount {
  id: string;
  accountNumber: string;
  routingNumber: string;
  accountType: 'checking' | 'savings' | 'money_market' | 'credit_card';
  accountName: string;
  balance: number;
  availableBalance: number;
  status: 'pending' | 'active' | 'frozen' | 'closed';
  interestRate: number;
  monthlyFee: number;
  createdAt: string;
  linkedEmail: string;
  accountLimits: {
    dailyWithdrawal: number;
    monthlyTransfers: number;
    transactionLimit: number;
  };
}

interface AuthStore {
  user: UserAccount | null;
  token: string | null;
  isAuthenticated: boolean;
  accountStatus: 'not_created' | 'pending_verification' | 'verified' | 'active' | 'suspended' | 'rejected';
  currentAccount: BankAccount | null;
  login: (user: UserAccount, token: string) => void;
  logout: () => void;
  setUser: (user: UserAccount) => void;
  updateKYC: (kyc: Partial<KYCVerification>) => void;
  setAccountStatus: (status: 'not_created' | 'pending_verification' | 'verified' | 'active' | 'suspended' | 'rejected') => void;
  selectAccount: (account: BankAccount) => void;
}

export const useAuthStore = create<AuthStore>((set) => {
  let token: string | null = null;
  let user: UserAccount | null = null;

  if (typeof window !== 'undefined' && localStorage) {
    try {
      token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      if (userStr && userStr !== 'undefined') {
        user = JSON.parse(userStr);
      }
    } catch (error) {
      console.warn('Error parsing stored user data:', error);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  }

  return {
    user,
    token,
    isAuthenticated: !!token && !!user,
    accountStatus: user?.status || 'not_created',
    currentAccount: user?.bankAccounts?.[0] || null,
    login: (user: UserAccount, token: string) => {
      try {
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('token', token);
        set({
          user,
          token,
          isAuthenticated: true,
          accountStatus: user.status,
          currentAccount: user.bankAccounts?.[0] || null,
        });
      } catch (error) {
        console.error('Error saving auth data:', error);
      }
    },
    logout: () => {
      try {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      } catch (error) {
        console.error('Error clearing auth data:', error);
      }
      set({ user: null, token: null, isAuthenticated: false, accountStatus: 'not_created' });
    },
    setUser: (user: UserAccount) => {
      try {
        localStorage.setItem('user', JSON.stringify(user));
        set({ user, accountStatus: user.status });
      } catch (error) {
        console.error('Error saving user data:', error);
      }
    },
    updateKYC: (kycUpdate: Partial<KYCVerification>) => {
      set((state) => {
        if (!state.user) return state;
        const updatedUser = {
          ...state.user,
          kyc: { ...state.user.kyc, ...kycUpdate },
        };
        try {
          localStorage.setItem('user', JSON.stringify(updatedUser));
        } catch (error) {
          console.error('Error updating KYC:', error);
        }
        return { user: updatedUser };
      });
    },
    setAccountStatus: (status: 'not_created' | 'pending_verification' | 'verified' | 'active' | 'suspended' | 'rejected') => {
      set((state) => {
        if (!state.user) return state;
        const updatedUser = { ...state.user, status: status as any };
        try {
          localStorage.setItem('user', JSON.stringify(updatedUser));
        } catch (error) {
          console.error('Error updating account status:', error);
        }
        return { user: updatedUser, accountStatus: status };
      });
    },
    selectAccount: (account: BankAccount) => {
      set({ currentAccount: account });
    },
  };
});
