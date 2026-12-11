import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CheckedItem {
  idItem?: string | number;
  idCheckout: string;
  idList: string;
  productName?: string;
  productImage?: string;
  namaItem?: string;
  hargaItem?: number;
  hargaDiskon?: number;
  totalDiscount?: number;
  nilaiDiskon?: number;
  quantity?: number;
  totalHargaItem?: number; // hargaItem * Quantity
  totalHargaList?: number; // (hargaItem - hargaDiskon) * Quantity
  totalHargaBayar?: number; // totalPayable
  idSeller: string | 'pebe';
  id: string;
  status: string;
}

interface CheckoutState {
  items: CheckedItem[];
  totalItems: number;
  totalPrice: number;
  summary: {
    grandTotalItem: number;
    grandTotalList: number;
    grandTotalBayar: number;
  };
  totalDiscount: number;
  totalDelivery: number;
  totalPayable: number;
  biayaPajak: number;
  biayaLayanan: number;
  biayaPengiriman: number;
  idCheckout: string;
}

const initialState: CheckoutState = {
  items: [],
  totalItems: 0,
  totalPrice: 0,
  summary: {
    grandTotalItem: 0,
    grandTotalList: 0,
    grandTotalBayar: 0,
  },
  totalDiscount: 0,
  totalDelivery: 0,
  totalPayable: 0,
  biayaPajak: 0,
  biayaLayanan: 0,
  biayaPengiriman: 0,
  idCheckout: '',
};

const recalculateTotals = (item: CheckedItem) => {
  const qty = item.quantity ?? 1;
  const harga = item.hargaItem ?? 0;
  const diskon = item.hargaDiskon ?? 0;

  item.totalHargaItem = harga * qty;
  item.totalHargaList = (harga - diskon) * qty;
  item.totalHargaBayar = item.totalHargaList;
};

const updateSummary = (state: CheckoutState, preserveCustomFees = false) => {
  if (!state.summary) {
    state.summary = {
      grandTotalItem: 0,
      grandTotalList: 0,
      grandTotalBayar: 0,
    };
  }

  // A. Akumulasi item & qty
  state.totalItems = state.items.reduce((sum, item) => sum + (item.quantity ?? 1), 0);
  state.summary.grandTotalItem = state.items.reduce((sum, item) => sum + (item.totalHargaItem ?? 0), 0);
  state.summary.grandTotalList = state.items.reduce((sum, item) => sum + (item.totalHargaList ?? 0), 0);
  state.summary.grandTotalBayar = state.items.reduce((sum, item) => sum + (item.totalHargaBayar ?? 0), 0);
  state.totalPrice = state.summary.grandTotalList;

  // B. Sinkronisasi ID Checkout & Diskon
  if (state.items.length > 0) {
    state.idCheckout = state.items[0].idCheckout;
    state.totalDiscount = state.items.reduce(
      (sum, item) => sum + (item.hargaDiskon ?? 0) * (item.quantity ?? 1),
      0
    );

    // C. Gunakan biaya dari payload jika ada, atau hitung default
    if (!preserveCustomFees) {
      state.biayaLayanan = state.biayaLayanan || 2000;
      state.biayaPajak = Math.round(state.summary.grandTotalBayar * 0.11);
    }
  } else {
    state.idCheckout = '';
    state.totalDiscount = 0;
    state.biayaLayanan = 0;
    state.biayaPajak = 0;
    state.biayaPengiriman = 0;
  }

  // D. Hitung Total Akhir
  state.totalDelivery = state.biayaPengiriman;
  state.totalPayable =
    state.summary.grandTotalBayar +
    state.biayaPajak +
    state.biayaLayanan +
    state.biayaPengiriman;
};

const checkoutSlice = createSlice({
  name: 'checkout', // Pastikan sesuai dengan key di configureStore({ reducer: { checkout: ... } })
  initialState,
  reducers: {
    addItemToCheckout: (
      state,
      action: PayloadAction<{
        items: CheckedItem[];
        biayaPengiriman: number;
        biayaPajak: number;
        biayaLayanan: number;
        idCheckout: string;
      }>
    ) => {
      const { items, biayaPengiriman, biayaPajak, biayaLayanan, idCheckout } = action.payload;

      state.idCheckout = idCheckout;
      state.biayaPengiriman = biayaPengiriman;
      state.biayaPajak = biayaPajak;
      state.biayaLayanan = biayaLayanan;

      state.items = items.map((item) => {
        const preservedIdList = item.idList ?? String(item.id);
        const newItem: CheckedItem = {
          ...item,
          idList: preservedIdList,
          idCheckout,
        };
        recalculateTotals(newItem);
        return newItem;
      });

      // true = pertahankan biayaPajak & biayaLayanan yang dikirim dari payload
      updateSummary(state, true);
    },

    updateShippingCost: (state, action: PayloadAction<number>) => {
      state.biayaPengiriman = action.payload;
      updateSummary(state, true);
    },

    updateItemQuantity: (state, action: PayloadAction<{ idList: string; quantity: number }>) => {
      const { idList, quantity } = action.payload;
      const targetItem = state.items.find((item) => item.idList === idList);

      if (targetItem && quantity > 0) {
        targetItem.quantity = quantity;
        recalculateTotals(targetItem);
        updateSummary(state, false);
      }
    },

    removeItemFromCheckout: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.idList !== action.payload);
      updateSummary(state, false);
    },

    // Reset seluruh state checkout kembali ke awal
    clearCheckout: () => initialState,
  },
});

export const {
  addItemToCheckout,
  updateShippingCost,
  updateItemQuantity,
  removeItemFromCheckout,
  clearCheckout,
} = checkoutSlice.actions;

export default checkoutSlice.reducer;
