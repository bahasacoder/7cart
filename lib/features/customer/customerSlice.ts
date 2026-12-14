import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Definisikan tipe level customer (bisa ditambah sesuai kebutuhan)
export type CustomerLevel = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | string;

// 1. Definisikan interface profil pelanggan agar type-safe
export interface CustomerProfile {
  id?: string;
  idCustomer?: string;
  uniqueName?: string;
  avatar?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  notes?: string;
  secondaryAddress?: string;
  secondaryCity?: string;
  secondaryProvince?: string;
  secondaryPostalCode?: string;
  secondaryNotes?: string;
  level?: CustomerLevel;
  [key: string]: unknown;
}

export interface CustomerState {
  id: string;
  level: CustomerLevel; // State level aktif untuk akses cepat (misal: cek diskon di checkout)
  currentCustomer: CustomerProfile | null;
  isRegistered: boolean;
}

const initialState: CustomerState = {
  id: '',
  level: 'Bronze', // Level default saat belum login/register
  currentCustomer: null,
  isRegistered: false,
};

const customerSlice = createSlice({
  name: 'customer',
  initialState,
  reducers: {
    // Menyimpan data pelanggan setelah berhasil register dan menyinkronkan id serta level
    registerCustomer: (state, action: PayloadAction<CustomerProfile>) => {
      const customer = action.payload;
      const resolvedId = customer.idCustomer || customer.id || state.id;
      const resolvedLevel = customer.level || state.level || 'Bronze';

      state.id = resolvedId;
      state.level = resolvedLevel;
      state.currentCustomer = {
        ...customer,
        id: resolvedId,
        idCustomer: resolvedId,
        level: resolvedLevel,
      };
      state.isRegistered = true;
    },

    // Meriset status penanda registrasi saja
    resetRegisterStatus: (state) => {
      state.isRegistered = false;
    },

    // Memperbarui sebagian data pelanggan tanpa menimpa field lainnya
    updateCustomer: (state, action: PayloadAction<Partial<CustomerProfile>>) => {
      if (!state.currentCustomer) return;

      const updatedProfile: CustomerProfile = {
        ...state.currentCustomer,
        ...action.payload,
      };

      // Sync top-level state if id or level changed
      if (action.payload.idCustomer || action.payload.id) {
        state.id = String(action.payload.idCustomer || action.payload.id);
      }
      if (action.payload.level) {
        state.level = action.payload.level;
      }

      state.currentCustomer = updatedProfile;
    },

    // Reducer khusus untuk menaikkan atau mengubah level customer secara langsung
    updateCustomerLevel: (state, action: PayloadAction<CustomerLevel>) => {
      state.level = action.payload;
      if (state.currentCustomer) {
        state.currentCustomer.level = action.payload;
      }
    },

    // Menghapus seluruh data pelanggan saat logout (termasuk reset id dan level)
    logoutCustomer: (state) => {
      state.id = '';
      state.level = 'Bronze';
      state.currentCustomer = null;
      state.isRegistered = false;
    },

  },
});

export const {
  registerCustomer,
  logoutCustomer,
  resetRegisterStatus,
  updateCustomer,
  updateCustomerLevel,
} = customerSlice.actions;

export default customerSlice.reducer;
