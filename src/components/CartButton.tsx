"use client";

import React, { useState } from 'react';
import { useCart } from '@/components/CartContext';
import CartDrawer from '@/components/CartDrawer';
import { ShoppingBag } from 'lucide-react';

interface CartButtonProps {
  mode?: 'floating' | 'dock';
}

const CartButton: React.FC<CartButtonProps> = ({ mode = 'floating' }) => {
  const { totalItems } = useCart();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={
          mode === 'dock'
            ? `relative flex min-w-[148px] items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold shadow-lg transition-all duration-300 active:scale-[0.98] ${
                totalItems === 0
                  ? 'bg-white/70 text-foreground/70'
                  : 'bg-white text-primary hover:bg-orange-50'
              }`
            : `relative flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white shadow-lg transition-all duration-300 hover:scale-110 hover:bg-primary/90 active:scale-95 sm:h-14 sm:w-14 ${
                totalItems === 0 ? 'opacity-60' : ''
              }`
        }
      >
        <ShoppingBag size={20} className="sm:h-6 sm:w-6" />
        {mode === 'dock' ? <span>Keranjang</span> : null}
        {totalItems > 0 && (
          <span
            className={
              mode === 'dock'
                ? 'inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-white'
                : 'absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white animate-bounce sm:-right-2 sm:-top-2 sm:h-6 sm:w-6 sm:text-xs'
            }
          >
            {totalItems > 99 ? '99+' : totalItems}
          </span>
        )}
      </button>
      <CartDrawer isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
};

export default CartButton;
