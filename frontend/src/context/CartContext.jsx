import { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

  // Add item to cart
  const addToCart = (product, quantity) => {
    setCart(prev => {
      const existing = prev.find(i => i.productId === product.id);
      if (existing) {
        return prev.map(i =>
          i.productId === product.id
            ? { ...i, quantityKg: i.quantityKg + quantity }
            : i
        );
      }
      return [...prev, {
        productId: product.id,
        productName: product.name,
        pricePerKg: product.pricePerKg,
        quantityKg: quantity,
        farmerName: product.farmer?.user?.name,
        image: product.image
      }];
    });
  };

  // Remove item from cart
  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(i => i.productId !== productId));
  };

  // Clear cart
  const clearCart = () => setCart([]);

  // Total amount
  const total = cart.reduce((sum, i) => sum + i.pricePerKg * i.quantityKg, 0);

  // Total items
  const count = cart.length;

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}