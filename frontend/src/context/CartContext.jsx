import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext(null);

// Read the saved cart when the app starts
function loadCart() {
  try {
    const saved = localStorage.getItem("cart");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  // Save the cart every time it changes
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(items));
  }, [items]);

  // Add a variant to the cart (or increase its quantity)
  function addItem(variant, product, quantity = 1) {
    setItems((current) => {
      const existing = current.find((item) => item.variantId === variant.id);

      if (existing) {
        const newQuantity = Math.min(existing.quantity + quantity, variant.stock);
        return current.map((item) =>
          item.variantId === variant.id
            ? { ...item, quantity: newQuantity, stock: variant.stock }
            : item
        );
      }

      return [
        ...current,
        {
          variantId: variant.id,
          productId: product.id,
          name: product.name,
          imageUrl: product.imageUrl,
          price: product.price,
          size: variant.size,
          color: variant.color,
          stock: variant.stock,
          quantity: Math.min(quantity, variant.stock),
        },
      ];
    });
  }

  // Change the quantity of one line (never below 1, never above the stock)
  function updateQuantity(variantId, quantity) {
    setItems((current) =>
      current.map((item) =>
        item.variantId === variantId
          ? { ...item, quantity: Math.max(1, Math.min(quantity, item.stock)) }
          : item
      )
    );
  }

  function removeItem(variantId) {
    setItems((current) => current.filter((item) => item.variantId !== variantId));
  }

  function clearCart() {
    setItems([]);
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const value = {
    items,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    totalItems,
    totalPrice,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// A shortcut so components can write:  const { items } = useCart();
export function useCart() {
  return useContext(CartContext);
}