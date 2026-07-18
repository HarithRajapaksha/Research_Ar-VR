import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-[#faf9f6] border-t border-brand-beige py-12 mt-auto text-center text-gray-500 text-xs">
      <div className="max-w-7xl mx-auto px-4 space-y-4">
        <h4 className="font-serif text-brand-teal text-lg tracking-widest uppercase">RanRu Jewellers Boutique</h4>
        <p className="max-w-md mx-auto text-gray-400 leading-relaxed">
          Crafted to capture your unique love story with ethical diamonds, precious metals, and timeless craftsmanship.
        </p>
        <div className="flex justify-center space-x-6 text-[10px] uppercase tracking-wider text-gray-400 py-4 border-t border-brand-beige/50">
          <a href="#" className="hover:text-brand-gold">Privacy Policy</a>
          <a href="#" className="hover:text-brand-gold">Terms of Use</a>
          <a href="#" className="hover:text-brand-gold">Sourcing Ethics</a>
        </div>
        <p className="text-[10px] text-gray-400">&copy; 2026 RanRu Jewellers. All Rights Reserved.</p>
      </div>
    </footer>
  );
}
