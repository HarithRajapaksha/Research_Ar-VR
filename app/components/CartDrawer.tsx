'use client';

import React from 'react';
import Link from 'next/link';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function CartDrawer() {
  const { 
    cart, 
    isCartOpen, 
    cartLoading, 
    closeCart, 
    updateCartQty, 
    removeFromCart 
  } = useApp();

  const cartItemsCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.items.reduce((sum, item) => sum + (item.itemPrice * item.quantity), 0);

  return (
    <div className={`fixed inset-0 z-50 overflow-hidden transition-all ${isCartOpen ? 'visible' : 'invisible'}`}>
      {/* Backdrop */}
      <div 
        onClick={closeCart}
        className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${
          isCartOpen ? 'opacity-100' : 'opacity-0'
        }`}
      ></div>

      <div className="absolute inset-y-0 right-0 max-w-md w-full flex">
        <div className={`w-full bg-white shadow-xl flex flex-col justify-between transition-transform duration-300 ease-out border-l border-brand-beige ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}>
          
          {/* Cart Header */}
          <div className="px-5 py-6 border-b border-brand-beige flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg text-brand-teal font-semibold">Your Shopping Bag</h3>
              <p className="text-xs text-gray-400 tracking-wider">
                {cartItemsCount} Item{cartItemsCount !== 1 ? 's' : ''} added
              </p>
            </div>
            <button 
              onClick={closeCart}
              className="text-gray-400 hover:text-gray-600"
              aria-label="Close Cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cartLoading && cart.items.length === 0 ? (
              <div className="flex justify-center py-10">
                <div className="w-6 h-6 border-2 border-brand-gold border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : cart.items.length === 0 ? (
              <div className="text-center py-20 text-gray-500">
                <ShoppingBag className="w-10 h-10 mx-auto text-brand-gold/30 mb-3" />
                <p className="text-xs font-semibold text-brand-teal uppercase tracking-widest">Shopping Bag is Empty</p>
                <p className="text-xs text-gray-400 mt-1 max-w-[200px] mx-auto">Explore our settings and loose diamonds to start building your ring.</p>
              </div>
            ) : (
              cart.items.map((cartItem) => (
                <div 
                  key={cartItem.cartItemId}
                  className="flex items-start space-x-4 border-b border-brand-beige/50 pb-4"
                >
                  {/* Item Image */}
                  <div className="w-16 h-16 bg-brand-cream rounded overflow-hidden flex-shrink-0 border border-brand-beige/20">
                    <img 
                      src={cartItem.imageUrls[0] || "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=150&q=80"} 
                      alt={cartItem.itemName} 
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Item Details */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-medium text-brand-teal truncate">{cartItem.itemName}</h4>
                    <p className="text-[10px] text-gray-500 mt-0.5 line-clamp-1">{cartItem.itemDescription}</p>
                    
                    <p className="text-xs font-semibold text-gray-700 font-mono mt-1">
                      ${cartItem.itemPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>

                    {/* Quantity Selector */}
                    <div className="flex items-center space-x-2.5 mt-2">
                      <div className="flex items-center border border-brand-beige rounded bg-brand-cream/30">
                        <button 
                          disabled={cartLoading}
                          onClick={() => updateCartQty(cartItem.cartItemId, cartItem.quantity - 1)}
                          className="p-1 hover:text-brand-gold disabled:opacity-50"
                          aria-label="Decrease Quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-semibold text-brand-teal font-mono">{cartItem.quantity}</span>
                        <button 
                          disabled={cartLoading}
                          onClick={() => updateCartQty(cartItem.cartItemId, cartItem.quantity + 1)}
                          className="p-1 hover:text-brand-gold disabled:opacity-50"
                          aria-label="Increase Quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button 
                        disabled={cartLoading}
                        onClick={() => removeFromCart(cartItem.cartItemId)}
                        className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart Footer */}
          {cart.items.length > 0 && (
            <div className="p-5 border-t border-brand-beige bg-[#faf9f6] space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 font-medium">Estimated Subtotal:</span>
                <span className="font-semibold font-mono text-brand-teal text-base">
                  ${cartSubtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
              
              <p className="text-[10px] text-gray-400">
                Shipping and taxes calculated at checkout. Free shipping on all purchases.
              </p>

              <Link 
                href="/cart"
                onClick={closeCart}
                className="w-full bg-brand-teal hover:bg-brand-teal-light text-brand-cream text-xs uppercase tracking-widest font-semibold py-3.5 rounded shadow-md transition-colors flex items-center justify-center space-x-2"
              >
                <span>Proceed to Secure Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
