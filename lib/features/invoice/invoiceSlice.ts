import { createSlice, createSelector, PayloadAction } from "@reduxjs/toolkit";

export interface InvoiceItem {
  id: string;
  idCustomer: string;
  idSeller:string;
  invoiceNumber: string;
  invoiceDate: string;
  expireDate: string;
  items: any[];
  totalAmount: number;
  status?: string;
  customerName?: string;
  [key: string]: unknown;
}

interface InvoiceState {
  items: InvoiceItem[];
}

const STORAGE_KEY = "invoice_items";

const syncStorage = (items: InvoiceItem[]) => {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }
};

const initialState: InvoiceState = {
  items: [],
};

const invoiceSlice = createSlice({
  name: "invoice",
  initialState,
  reducers: {
    addInvoice: (state, action: PayloadAction<InvoiceItem>) => {
      if (!Array.isArray(state.items)) {
        state.items = [];
      }
      const exists = state.items.some(
        (item) =>
          item.id === action.payload.id ||
          item.invoiceNumber === action.payload.invoiceNumber
      );
      if (!exists) {
        state.items.push(action.payload);
        syncStorage(state.items);
      }
    },
    setInvoices: (state, action: PayloadAction<InvoiceItem[]>) => {
      state.items = Array.isArray(action.payload) ? action.payload : [];
      syncStorage(state.items);
    },
    deleteInvoice: (state, action: PayloadAction<string>) => {
      const targetId = String(action.payload);
      state.items = state.items.filter(
        (inv) =>
          String(inv.invoiceNumber) !== targetId && String(inv.id) !== targetId
      );
      syncStorage(state.items);
    },
    clearInvoices: (state) => {
      state.items = [];
      if (typeof window !== "undefined") {
        localStorage.removeItem(STORAGE_KEY);
      }
    },
  },
});

export const { addInvoice, setInvoices, deleteInvoice, clearInvoices } =
  invoiceSlice.actions;

// Selectors
const selectInvoiceItems = (state: { invoice: InvoiceState }) =>
  state.invoice.items;

export const selectInvoiceCount = (state: { invoice: InvoiceState }) =>
  state.invoice.items.length;

export const selectInvoiceByNumber = createSelector(
  [selectInvoiceItems, (_state: { invoice: InvoiceState }, invoiceNumber?: string) => invoiceNumber],
  (items, invoiceNumber) => {
    if (!invoiceNumber) return undefined;
    return items.find((item) => item.invoiceNumber === invoiceNumber);
  }
);

export default invoiceSlice.reducer;
