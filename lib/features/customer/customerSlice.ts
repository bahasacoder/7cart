import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Definisikan tipe level customer (bisa ditambah sesuai kebutuhan)
export type CustomerLevel = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | string;

// 1. Definisikan interface profil pelanggan agar type-safe
export interface CustomerProfile {
  id?: string;
  idCustomer?: string;
  uniqueName?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  level?: CustomerLevel; // Properti level di dalam objek profil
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
      const assignedLevel = action.payload.level ?? 'Bronze';

      state.currentCustomer = {
        ...action.payload,
        level: assignedLevel,
      };
      state.id = String(action.payload.id ?? action.payload.idCustomer ?? '');
      state.level = assignedLevel;
      state.isRegistered = true;
    },

    // Menghapus seluruh data pelanggan saat logout (termasuk reset id dan level)
    logoutCustomer: (state) => {
      state.id = '';
      state.level = 'Bronze';
      state.currentCustomer = null;
      state.isRegistered = false;
    },

    // Meriset status penanda registrasi saja
    resetRegisterStatus: (state) => {
      state.isRegistered = false;
    },

    // Memperbarui sebagian data pelanggan tanpa menimpa field lainnya
    updateCustomer: (state, action: PayloadAction<Partial<CustomerProfile>>) => {
      state.currentCustomer = {
        ...(state.currentCustomer ?? {}),
        ...action.payload,
      };

      // Perbarui state.id jika ikut diubah dalam payload
      if (action.payload.id || action.payload.idCustomer) {
        state.id = String(action.payload.id ?? action.payload.idCustomer);
      }

      // Perbarui state.level jika ikut diubah dalam payload
      if (action.payload.level) {
        state.level = action.payload.level;
      }
    },

    // Reducer khusus untuk menaikkan atau mengubah level customer secara langsung
    updateCustomerLevel: (state, action: PayloadAction<CustomerLevel>) => {
      state.level = action.payload;
      if (state.currentCustomer) {
        state.currentCustomer.level = action.payload;
      }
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
