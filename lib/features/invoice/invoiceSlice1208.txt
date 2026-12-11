import { createSlice, PayloadAction } from '@reduxjs/toolkit';
// 1. Pastikan struktur tipe data didefinisikan dengan jelas
interface InvoiceItem {
  id: string;
  idCustomer: string;
  invoiceNumber: string;
  invoiceDate: string;
  expireDate: string;
  items: any[]; // Ganti 'any' dengan tipe data yang sesuai jika ada struktur khusus untuk item
  totalAmount: number;
  // Tambahkan properti lainnya sesuai kebutuhan data Anda
  [key: string]: unknown; // Mengizinkan properti dinamis tambahan
} 

interface InvoiceState {
  // invoices: InvoiceItem[];
  items: InvoiceItem[];
}

// 2. Terapkan tipe data pada initialState
const initialState: InvoiceState = {
  // invoices: [], 
  items: [],
};


const invoiceSlice = createSlice({
  name: 'invoice',
  initialState,
  reducers: {
    // ✨ PERBAIKAN PADA REDUCER PUSH:
    addInvoice: (state, action: PayloadAction<InvoiceItem>) => {
      if (!Array.isArray(state.items)) {
        state.items = [];
      }
      const exists = state.items.some((item) => item.id === action.payload.id);
      if (!exists) {
        state.items.push(action.payload);
      }
    },
    setInvoices: (state, action: PayloadAction<InvoiceItem[]>) => {
      state.items = Array.isArray(action.payload) ? action.payload : [];
    },
    // ✅ Tambahkan reducer deleteInvoice ini:
    deleteInvoice: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        (inv) => String(inv.invoiceNumber) !== String(action.payload)
      );

      // Sinkronkan dengan localStorage jika ada
      if (typeof window !== "undefined") {
        localStorage.setItem("invoice_items", JSON.stringify(state.items));
      }
    },
    clearInvoices: (state) => {
      state.items = [];
      if (typeof window !== "undefined") {
        localStorage.removeItem("invoice_items");
      }
    },
  },
});

// Export action untuk digunakan di komponen (dispatch)
export const { addInvoice, setInvoices, deleteInvoice, clearInvoices } = invoiceSlice.actions;

// Export reducer untuk didaftarkan di configureStore
export default invoiceSlice.reducer;
