'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag, ArrowLeft, Plus, Minus, Trash2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function CartPage() {
  const { 
    cart, 
    cartLoading, 
    updateCartQty, 
    removeFromCart 
  } = useApp();

  const cartItemsCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.items.reduce((sum, item) => sum + (item.itemPrice * item.quantity), 0);
  
  // Calculations
  const shippingCost = 0.00; // Free shipping
  const estimatedTax = cartSubtotal * 0.08; // 8% sales tax
  const cartTotal = cartSubtotal + shippingCost + estimatedTax;

  if (cart.items.length === 0) {
    return (
      <div className="flex-1 max-w-2xl w-full mx-auto px-4 py-20 text-center flex flex-col items-center justify-center">
        <ShoppingBag className="w-16 h-16 text-brand-gold/30 mb-4 animate-pulse" />
        <h2 className="font-serif text-3xl text-brand-teal font-semibold">Your Shopping Bag is Empty</h2>
        <p className="text-sm text-gray-500 max-w-sm mt-2 mb-8 leading-relaxed">
          It looks like you haven't added any luxury jewelry rings or diamonds yet. Start exploring our collections to build your perfect setting.
        </p>
        <Link 
          href="/" 
          className="bg-brand-teal hover:bg-brand-teal-light text-brand-cream text-xs uppercase tracking-widest px-8 py-3.5 rounded font-semibold transition-colors flex items-center space-x-2 shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Continue Shopping</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h2 className="font-serif text-3xl text-brand-teal font-semibold mb-2">Shopping Bag</h2>
      <p className="text-xs text-gray-500 tracking-wider mb-8 uppercase">Review your selected creations prior to purchase</p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12">
        
        {/* Left Side: Items list (8 columns) */}
        <div className="lg:col-span-8 space-y-6">
          {cart.items.map((cartItem) => (
            <div 
              key={cartItem.cartItemId}
              className="flex flex-col sm:flex-row sm:items-center justify-between border border-brand-beige/50 p-4 rounded-lg bg-white relative gap-4"
            >
              
              {/* Product Info */}
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 bg-[#faf9f6] rounded overflow-hidden flex-shrink-0 border border-brand-beige/25">
                  <img 
                    src={cartItem.imageUrls[0] || "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=150&q=80"} 
                    alt={cartItem.itemName} 
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="min-w-0">
                  <Link href={`/product/${cartItem.itemId}`} className="hover:underline">
                    <h3 className="text-sm font-semibold text-brand-teal truncate">{cartItem.itemName}</h3>
                  </Link>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2 pr-4">{cartItem.itemDescription}</p>
                </div>
              </div>

              {/* Price & Quantity Controls */}
              <div className="flex items-center justify-between sm:justify-end sm:space-x-8 border-t sm:border-t-0 pt-3 sm:pt-0 border-brand-beige/50">
                
                {/* Single price */}
                <div className="text-xs text-gray-400 font-mono text-left sm:text-right">
                  <p className="text-gray-700 font-semibold font-mono text-sm">${cartItem.itemPrice.toLocaleString()}</p>
                  <p className="text-[10px]">each</p>
                </div>

                {/* Quantity */}
                <div className="flex items-center border border-brand-beige rounded bg-[#faf9f6]/30">
                  <button 
                    disabled={cartLoading}
                    onClick={() => updateCartQty(cartItem.cartItemId, cartItem.quantity - 1)}
                    className="p-1.5 hover:text-brand-gold disabled:opacity-50"
                    aria-label="Decrease Quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-semibold text-brand-teal font-mono">{cartItem.quantity}</span>
                  <button 
                    disabled={cartLoading}
                    onClick={() => updateCartQty(cartItem.cartItemId, cartItem.quantity + 1)}
                    className="p-1.5 hover:text-brand-gold disabled:opacity-50"
                    aria-label="Increase Quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Delete button */}
                <button 
                  disabled={cartLoading}
                  onClick={() => removeFromCart(cartItem.cartItemId)}
                  className="text-gray-400 hover:text-red-500 p-2 transition-colors disabled:opacity-50"
                  title="Remove from bag"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

              </div>
            </div>
          ))}

          <Link 
            href="/" 
            className="inline-flex items-center text-xs text-brand-gold hover:underline uppercase tracking-widest font-semibold pt-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span>Continue Browsing Catalog</span>
          </Link>
        </div>

        {/* Right Side: Order Summary (4 columns) */}
        <div className="lg:col-span-4">
          <div className="bg-[#faf9f6] p-6 rounded-lg border border-brand-beige space-y-6">
            <h3 className="font-serif text-lg text-brand-teal font-semibold border-b border-brand-beige pb-3">Order Summary</h3>
            
            {/* Price Details */}
            <div className="space-y-3 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>Items Subtotal ({cartItemsCount})</span>
                <span className="font-mono font-medium">${cartSubtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between">
                <span>Insured Courier Shipping</span>
                <span className="text-emerald-600 uppercase font-semibold">Free</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Sales Tax (8%)</span>
                <span className="font-mono font-medium">${estimatedTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>

              <div className="flex justify-between text-brand-teal text-sm font-semibold border-t border-brand-beige/50 pt-4">
                <span>Total Amount Due</span>
                <span className="font-mono text-base">${cartTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            {/* Secure Checkout CTA */}
            <button 
              onClick={() => alert(`Redirecting to secure merchant payment for $${cartTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}`)}
              className="w-full bg-brand-teal hover:bg-brand-teal-light text-brand-cream text-xs uppercase tracking-widest font-bold py-3.5 rounded shadow-lg transition-colors flex items-center justify-center space-x-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Security Note */}
            <div className="pt-4 border-t border-brand-beige/50 text-[10px] text-gray-400 space-y-2 flex flex-col items-center">
              <div className="flex items-center text-brand-teal font-semibold">
                <ShieldCheck className="w-4.5 h-4.5 text-brand-gold mr-1" />
                <span>SSL Encrypted Checkout</span>
              </div>
              <p className="text-center">
                Your data security is our highest priority. All card transactions are processed securely.
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
