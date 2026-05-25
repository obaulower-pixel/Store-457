import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,
      discount: 0,

      addItem: (product, gameData, variant) => {
        const items = get().items
        const existingIndex = items.findIndex(
          item => item.product._id === product._id && 
          JSON.stringify(item.gameData) === JSON.stringify(gameData) &&
          item.variant === variant
        )

        if (existingIndex >= 0) {
          const newItems = [...items]
          newItems[existingIndex].quantity += 1
          set({ items: newItems })
        } else {
          set({ items: [...items, { product, gameData, variant, quantity: 1 }] })
        }
      },

      removeItem: (index) => {
        const items = get().items.filter((_, i) => i !== index)
        set({ items })
      },

      updateQuantity: (index, quantity) => {
        if (quantity < 1) return
        const items = [...get().items]
        items[index].quantity = quantity
        set({ items })
      },

      clearCart: () => set({ items: [], coupon: null, discount: 0 }),

      applyCoupon: (coupon, discount) => set({ coupon, discount }),
      removeCoupon: () => set({ coupon: null, discount: 0 }),

      getTotal: () => {
        return get().items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0)
      },

      getFinalTotal: () => {
        const total = get().getTotal()
        return total - get().discount
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0)
      }
    }),
    { name: 'cart-storage' }
  )
)

export default useCartStore
