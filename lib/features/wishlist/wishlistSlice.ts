// wishlistSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Product {
  id: number;
  idSeller?: string;
  name?: string;
  price?: number;
  idPaket?: string | number;
  idList?: string;
  [key: string]: unknown;
}

export interface WishlistItem {
  id: string | number;
  idSeller: string;
  item?: Product;
  product?: Product;
  stock?: number;
  idPaket?: string | number;
  idList?: string;
  productName?: string;
  productImage?: string;
  hargaItem?: number;
  hargaDiskon?: number;
  nilaiDiskon?: number;
  childValue?: number;
  tanggalWishlist?: string; // Format: "YYYY-MM-DD"
}

interface WishlistState {
  items: WishlistItem[];
  totalItems: number;
}

const initialState: WishlistState = {
  items: [],
  totalItems: 0,
};

const syncLocalStorage = (items: WishlistItem[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('wishlist_items', JSON.stringify(items));
  }
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    // 1. Add item to wishlist (prevents duplicates by idList, idPaket, or id)
    addItemToWishlist: (state: WishlistState, action: PayloadAction<WishlistItem | Product>) => {
      const newItem = action.payload as WishlistItem;
      if (!state.items) {
        state.items = [];
      }

      const exists = state.items.some(
        (item) =>
          (newItem.idList && item.idList === newItem.idList) ||
          (newItem.idPaket && item.idPaket === newItem.idPaket) ||
          item.id === newItem.id
      );

      if (!exists) {
        state.items.push({
          ...newItem,
          tanggalWishlist:
            newItem.tanggalWishlist || new Date().toISOString().split('T')[0],
        });
        state.totalItems = state.items.length;
        syncLocalStorage(state.items);
      }
    },

    // 2. Toggle item (ideal for the Heart button on product cards)
    toggleWishlistItem: (state: WishlistState, action: PayloadAction<WishlistItem | Product>) => {
      const target = action.payload as WishlistItem;
      if (!state.items) {
        state.items = [];
      }

      const existingIndex = state.items.findIndex(
        (item) =>
          (target.idList && item.idList === target.idList) ||
          (target.idPaket && item.idPaket === target.idPaket) ||
          item.id === target.id
      );

      if (existingIndex !== -1) {
        state.items.splice(existingIndex, 1);
      } else {
        state.items.push({
          ...target,
          tanggalWishlist:
            target.tanggalWishlist || new Date().toISOString().split('T')[0],
        });
      }

      state.totalItems = state.items.length;
      syncLocalStorage(state.items);
    },

    // 3. Remove a single item by idList or id
    removeItemFromWishlist: (state: WishlistState, action: PayloadAction<string | number>) => {
      const targetId = String(action.payload).trim();
      state.items = state.items.filter(
        (item) =>
          String(item.idList ?? '').trim() !== targetId &&
          String(item.id ?? '').trim() !== targetId
      );
      state.totalItems = state.items.length;
      syncLocalStorage(state.items);
    },

    // 4. Bulk remove selected wishlist items
    removeSelectedWishlistItems: (
      state: WishlistState,
      action: PayloadAction<
        Array<string | number | { idList?: string | number; id?: string | number }>
      >
    ) => {
      const payloadArray = Array.isArray(action.payload) ? action.payload : [];
      if (payloadArray.length === 0) return;

      const selectedIdsSet = new Set(
        payloadArray
          .map((entry) => {
            if (typeof entry === 'object' && entry !== null) {
              return entry.idList ?? entry.id;
            }
            return entry;
          })
          .filter((id): id is string | number => id !== undefined && id !== null)
          .map((id) => String(id).trim())
      );

      state.items = state.items.filter((wishlistItem) => {
        const currentId = wishlistItem.idList ?? wishlistItem.id;
        if (currentId === undefined || currentId === null) return true;
        return !selectedIdsSet.has(String(currentId).trim());
      });

      state.totalItems = state.items.length;
      syncLocalStorage(state.items);
    },

    // 5. Hydrate wishlist from localStorage on client mount
    setWishlistItems: (state: WishlistState, action: PayloadAction<WishlistItem[]>) => {
      state.items = Array.isArray(action.payload) ? action.payload : [];
      state.totalItems = state.items.length;
    },

    // 6. Clear all wishlist items
    clearWishlist: (state: WishlistState) => {
      state.items = [];
      state.totalItems = 0;
      syncLocalStorage([]);
    },
  },
});

export const {
  addItemToWishlist,
  toggleWishlistItem,
  removeItemFromWishlist,
  removeSelectedWishlistItems,
  setWishlistItems,
  clearWishlist,
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
