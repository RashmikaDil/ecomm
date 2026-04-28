import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (product, selectedVariant = null, selectedSize = null) => {
        const currentItems = get().items;
        
        // Generate a unique ID for this specific combination
        const cartItemId = `${product.id}-${selectedVariant?.name || 'base'}-${selectedSize || 'none'}`;
        
        const existingItem = currentItems.find((i) => i.cartItemId === cartItemId);
        
        const price = selectedVariant?.price || product.price;
        const image = selectedVariant?.image || product.images?.[0];
        const name = selectedVariant ? `${product.name} (${selectedVariant.name})` : product.name;

        if (existingItem) {
          set({
            items: currentItems.map((i) => 
              i.cartItemId === cartItemId ? { ...i, quantity: i.quantity + 1 } : i
            ),
          });
        } else {
          set({ 
            items: [...currentItems, { 
              ...product, 
              cartItemId,
              name,
              price,
              image,
              selectedVariant,
              selectedSize,
              quantity: 1 
            }] 
          });
        }
      },

      removeItem: (cartItemId) => {
        set({ items: get().items.filter((i) => i.cartItemId !== cartItemId) });
      },

      updateQuantity: (cartItemId, quantity) => {
        if (quantity < 1) return;
        set({
          items: get().items.map((i) => 
            i.cartItemId === cartItemId ? { ...i, quantity } : i
          ),
        });
      },

      clearCart: () => set({ items: [] }),

      getCartTotal: () => {
        return get().items.reduce((total, item) => total + (parseFloat(item.price) * item.quantity), 0);
      }
    }),
    {
      name: 'cart-storage',
    }
  )
);
