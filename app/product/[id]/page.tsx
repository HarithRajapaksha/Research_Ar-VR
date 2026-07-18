'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingBag, Heart, ShieldCheck, Truck, RotateCcw, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api, Item } from '../../api';

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export default function ProductPage({ params }: ProductPageProps) {
  // Unwrap parameters
  const { id } = React.use(params);
  
  const { wishlist, toggleWishlist, addToCart } = useApp();
  
  // Product state
  const [product, setProduct] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Customizations
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeMetal, setActiveMetal] = useState<'yellow' | 'white' | 'rose'>('yellow');
  const [selectedSize, setSelectedSize] = useState('7.0');

  // Swatches Config
  const metalColors = {
    yellow: { name: '18K Yellow Gold', bg: 'bg-[#e5c185]', border: 'border-[#c5a880]' },
    white: { name: '18K White Gold', bg: 'bg-[#e5e5e5]', border: 'border-[#b5b5b5]' },
    rose: { name: '18K Rose Gold', bg: 'bg-[#dcae96]', border: 'border-[#c29b84]' },
  };

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      try {
        const itemId = parseInt(id);
        if (isNaN(itemId)) {
          setError('Invalid product reference.');
          return;
        }
        const data = await api.items.get(itemId);
        setProduct(data);
      } catch (err: any) {
        setError(err.message || 'Product could not be loaded.');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-32 space-y-3">
        <div className="w-10 h-10 border-2 border-brand-gold border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs uppercase tracking-widest text-brand-gold font-semibold">Loading precious design...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center">
        <h2 className="font-serif text-2xl text-brand-teal mb-2">Precious Design Not Found</h2>
        <p className="text-sm text-gray-500 max-w-md mb-6">{error || 'This ring configuration may have been retired or is currently unavailable.'}</p>
        <Link 
          href="/" 
          className="bg-brand-teal hover:bg-brand-teal-light text-brand-cream text-xs uppercase tracking-widest px-6 py-3 rounded font-semibold transition-colors"
        >
          Return to Storefront
        </Link>
      </div>
    );
  }

  const isFavorited = wishlist.includes(product.id);

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
      
      {/* Breadcrumbs */}
      <nav className="text-xs text-gray-400 mb-8 uppercase tracking-wider space-x-2">
        <Link href="/" className="hover:text-brand-gold">Home</Link>
        <span>/</span>
        <Link href={`/?categoryId=${product.categoryId}`} className="hover:text-brand-gold">{product.categoryName}</Link>
        <span>/</span>
        <span className="text-gray-600 font-medium">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 xl:gap-16">
        
        {/* Left Gallery (7 Columns) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Main Visual Frame */}
          <div className="bg-[#faf9f6] aspect-square w-full rounded overflow-hidden flex items-center justify-center relative border border-brand-beige/25">
            <img 
              src={product.imageUrls[activeImageIndex] || "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=80"} 
              alt={product.name} 
              className="w-full h-full object-cover transition-all duration-500"
            />
            
            {/* Wishlist Heart */}
            <button 
              onClick={() => toggleWishlist(product.id)}
              className="absolute top-4 right-4 bg-white/95 border border-brand-beige p-2.5 rounded-full shadow-md hover:scale-105 transition-transform"
              aria-label="Wishlist Toggle"
            >
              <Heart 
                className={`w-5 h-5 transition-colors ${
                  isFavorited ? 'fill-red-500 text-red-500' : 'text-brand-teal'
                }`} 
              />
            </button>
          </div>

          {/* Thumbnails Row */}
          <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-thin">
            {product.imageUrls.map((url, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`w-20 h-20 rounded border flex-shrink-0 bg-[#faf9f6] overflow-hidden transition-all ${
                  activeImageIndex === idx ? 'border-brand-gold ring-1 ring-brand-gold' : 'border-brand-beige opacity-70 hover:opacity-100'
                }`}
              >
                <img src={url} alt={`Detail ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Product Options (5 Columns) */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
          
          {/* Main info block */}
          <div className="space-y-5">
            <div>
              <span className="text-[10px] text-brand-gold uppercase tracking-[0.25em] font-bold">
                {product.categoryName}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-brand-teal mt-1 font-semibold tracking-wide">
                {product.name}
              </h2>
            </div>

            {/* Fake Ratings */}
            <div className="flex items-center space-x-2 border-b border-brand-beige/50 pb-4">
              <div className="flex text-brand-gold">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="text-xs text-gray-500 font-medium">4.9 (12 reviews)</span>
              <span className="text-gray-300">|</span>
              <a href="#details" className="text-xs text-brand-gold hover:underline font-semibold">Ethics details</a>
            </div>

            {/* Price */}
            <div className="text-2xl font-bold font-mono text-gray-800">
              ${product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>

            {/* Description */}
            <p className="text-sm text-gray-600 leading-relaxed font-light">
              {product.description}
            </p>

            {/* Metal Swatch Selection */}
            <div className="space-y-3 pt-4 border-t border-brand-beige/50">
              <label className="block text-[10px] uppercase text-gray-400 tracking-widest font-bold">
                Select Metal: <span className="text-gray-800 font-bold ml-1">{metalColors[activeMetal].name}</span>
              </label>
              <div className="flex space-x-3">
                {(Object.keys(metalColors) as Array<keyof typeof metalColors>).map(metal => (
                  <button
                    key={metal}
                    onClick={() => setActiveMetal(metal)}
                    className={`w-8 h-8 rounded-full border-2 transition-transform flex items-center justify-center hover:scale-105 ${
                      activeMetal === metal ? 'border-brand-teal' : 'border-transparent'
                    }`}
                  >
                    <span className={`w-6 h-6 rounded-full ${metalColors[metal].bg} border ${metalColors[metal].border}`}></span>
                  </button>
                ))}
              </div>
            </div>

            {/* Sizing dropdown */}
            <div className="space-y-3 pt-4">
              <label className="block text-[10px] uppercase text-gray-400 tracking-widest font-bold">
                Ring Size (US):
              </label>
              <select 
                value={selectedSize}
                onChange={e => setSelectedSize(e.target.value)}
                className="border border-brand-beige p-3 text-xs text-gray-700 rounded bg-white w-32 focus:border-brand-gold focus:outline-none"
              >
                <option value="5.0">Size 5.0</option>
                <option value="6.0">Size 6.0</option>
                <option value="7.0">Size 7.0</option>
                <option value="8.0">Size 8.0</option>
                <option value="9.0">Size 9.0</option>
              </select>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="space-y-6 pt-6 border-t border-brand-beige/50">
            <button 
              onClick={() => addToCart(product.id)}
              className="w-full bg-brand-teal hover:bg-brand-teal-light text-brand-cream font-semibold uppercase tracking-widest py-4 text-xs transition-colors rounded shadow-lg flex items-center justify-center space-x-2"
            >
              <ShoppingBag className="w-4.5 h-4.5" />
              <span>Purchase & Add To Cart</span>
            </button>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-2 pt-4 text-center text-gray-500 text-[10px] tracking-wider uppercase font-medium">
              <div className="flex flex-col items-center p-2 bg-[#faf9f6] rounded border border-brand-beige/30">
                <ShieldCheck className="w-5 h-5 text-brand-gold mb-1.5" />
                <span>Certified Ethical</span>
              </div>
              <div className="flex flex-col items-center p-2 bg-[#faf9f6] rounded border border-brand-beige/30">
                <Truck className="w-5 h-5 text-brand-gold mb-1.5" />
                <span>Free Shipping</span>
              </div>
              <div className="flex flex-col items-center p-2 bg-[#faf9f6] rounded border border-brand-beige/30">
                <RotateCcw className="w-5 h-5 text-brand-gold mb-1.5" />
                <span>30-Day Returns</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
