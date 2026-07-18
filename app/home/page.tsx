'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { 
  Heart, 
  Search, 
  X, 
  Sparkles,
  ShoppingBag,
  ArrowRight,
  SlidersHorizontal
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api, Category, Item } from '../api';

function CatalogContent() {
  const { wishlist, toggleWishlist, addToCart } = useApp();
  const searchParams = useSearchParams();
  
  // States
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const cats = await api.categories.list();
      setCategories(cats);
      const allItems = await api.items.list();
      setItems(allItems);
    } catch (err) {
      console.error('Error fetching categories & items:', err);
    } finally {
      setLoading(false);
    }
  };

  // Smooth scroll helper
  const scrollToCategory = (categoryId: number) => {
    const element = document.getElementById(`category-section-${categoryId}`);
    if (element) {
      const headerOffset = 130; // height of sticky header
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Filter items for search
  const searchedItems = items.filter(item => {
    return item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
           item.categoryName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="flex-1 flex flex-col">
      
      {/* --- HERO BANNER --- */}
      <section className="relative bg-[#faf9f6] border-b border-brand-beige overflow-hidden">
        <div className="max-w-7xl mx-auto lg:grid lg:grid-cols-12 lg:gap-8 lg:items-center">
          
          {/* Left Image Box */}
          <div className="lg:col-span-7 relative h-72 sm:h-96 lg:h-[420px] w-full flex items-center justify-center">
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1200&q=80')` }}></div>
            <div className="absolute inset-0 bg-gradient-to-r from-[#faf9f6]/80 to-transparent lg:from-transparent"></div>
            
            {/* Circular diamond detail overlay */}
            <div className="absolute bottom-6 right-6 bg-white/95 backdrop-blur-sm p-3 rounded-full shadow-lg border border-brand-gold/30 hidden sm:flex items-center space-x-3 max-w-[200px]">
              <div className="w-10 h-10 rounded-full bg-cover" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=150&q=80')` }}></div>
              <div className="text-[10px]">
                <p className="font-semibold text-brand-teal">Ethical Origin</p>
                <p className="text-gray-500">100% Responsibly Sourced</p>
              </div>
            </div>
          </div>

          {/* Right text box */}
          <div className="px-6 py-12 sm:px-12 lg:px-8 lg:py-16 lg:col-span-5 text-center lg:text-left flex flex-col justify-center">
            <span className="text-[10px] uppercase tracking-[0.3em] text-brand-gold font-semibold mb-3">Featured Collection</span>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-brand-teal tracking-wide leading-tight">
              Diamonds
            </h2>
            <p className="mt-4 text-sm sm:text-base text-gray-600 leading-relaxed font-light max-w-lg mx-auto lg:mx-0">
              Whether natural or lab grown, each of our diamonds is responsibly sourced and selected for its brilliant sparkle. Find the setting that reflects your eternal commitment.
            </p>
            
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button 
                onClick={() => {
                  const engCat = categories.find(c => c.name.toLowerCase().includes('engagement'));
                  if (engCat) scrollToCategory(engCat.id);
                }}
                className="w-full sm:w-auto bg-brand-teal hover:bg-brand-teal-light text-brand-cream px-8 py-3.5 text-xs font-semibold uppercase tracking-widest transition-colors rounded shadow-sm"
              >
                Shop Natural Diamonds
              </button>
              <button 
                onClick={() => {
                  const wedCat = categories.find(c => c.name.toLowerCase().includes('wedding'));
                  if (wedCat) scrollToCategory(wedCat.id);
                }}
                className="w-full sm:w-auto border border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white px-8 py-3.5 text-xs font-semibold uppercase tracking-widest transition-colors rounded"
              >
                Shop Lab Diamonds
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* --- STYLE SELECTOR CAROUSEL --- */}
      <section className="py-12 border-b border-brand-beige bg-white sticky top-[73px] z-30 shadow-sm/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 overflow-x-auto pb-1 scrollbar-none whitespace-nowrap">
            
            {/* Horizontal Categories */}
            <div className="flex items-center space-x-6">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => scrollToCategory(cat.id)}
                  className="flex items-center space-x-3 group cursor-pointer focus:outline-none bg-[#faf9f6] border border-brand-beige/50 px-4 py-2 rounded-full hover:border-brand-gold transition-colors"
                >
                  <div 
                    className="w-8 h-8 rounded-full bg-cover bg-center border border-brand-beige/30"
                    style={{ backgroundImage: `url('${cat.imageUrl}')` }}
                  ></div>
                  <span className="text-xs font-medium tracking-wide text-gray-700 group-hover:text-brand-gold transition-colors">
                    {cat.name}
                  </span>
                </button>
              ))}

              <button
                onClick={scrollToTop}
                className="flex items-center space-x-2 group cursor-pointer focus:outline-none bg-brand-teal px-4 py-2 rounded-full hover:bg-brand-teal-light transition-colors text-brand-cream text-xs font-semibold"
              >
                <Sparkles className="w-4 h-4 text-brand-gold" />
                <span>Boutique Top</span>
              </button>
            </div>

            {/* Search Input on the side */}
            <div className="relative min-w-[200px]">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text"
                placeholder="Search boutique..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="border border-brand-beige bg-[#faf9f6]/50 text-xs pl-9 pr-8 py-2 w-full focus:border-brand-gold focus:outline-none rounded-full"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* Loading Spinner */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-3">
          <div className="w-10 h-10 border-2 border-brand-gold border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs uppercase tracking-widest text-brand-gold font-semibold">Loading Boutique catalog...</p>
        </div>
      ) : searchQuery ? (
        
        /* --- SEARCH RESULTS VIEW --- */
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="border-b border-brand-beige pb-4 mb-8">
            <h2 className="font-serif text-2xl text-brand-teal font-medium tracking-wide">
              Search Results
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Found {searchedItems.length} match{searchedItems.length !== 1 ? 'es' : 'h'} for "{searchQuery}"
            </p>
          </div>

          {searchedItems.length === 0 ? (
            <div className="text-center py-20 bg-[#faf9f6]/30 rounded border border-brand-beige/50">
              <SlidersHorizontal className="w-8 h-8 mx-auto text-brand-gold/50 mb-3" />
              <p className="text-sm font-medium text-brand-teal">No jewelry matches your search.</p>
              <button 
                onClick={() => setSearchQuery('')}
                className="mt-3 text-xs text-brand-gold hover:underline uppercase tracking-wider"
              >
                Clear Search Query
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12">
              {searchedItems.map(item => (
                <ProductCard key={item.id} item={item} wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart} />
              ))}
            </div>
          )}
        </main>

      ) : (

        /* --- DUAL GRID LAYOUT: ALL CATEGORIES & THEIR ITEMS --- */
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-20">
          {categories.map((category) => {
            const categoryItems = items.filter(i => i.categoryId === category.id);
            
            // Skip empty categories to keep the storefront dense and beautiful
            if (categoryItems.length === 0) return null;

            return (
              <section 
                key={category.id} 
                id={`category-section-${category.id}`}
                className="scroll-mt-36"
              >
                {/* Category Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-brand-beige pb-5 mb-8 gap-4">
                  <div className="max-w-2xl">
                    <h2 className="font-serif text-3xl text-brand-teal font-medium tracking-wide">
                      {category.name}
                    </h2>
                    <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                      {category.description}
                    </p>
                  </div>
                  
                  <Link 
                    href={`/product/${categoryItems[0].id}`}
                    className="inline-flex items-center text-xs text-brand-gold hover:text-brand-gold-dark font-bold uppercase tracking-widest transition-colors"
                  >
                    <span>Featured Settings</span>
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Link>
                </div>

                {/* Items Grid for this specific category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12">
                  {categoryItems.map((item) => (
                    <ProductCard 
                      key={item.id} 
                      item={item} 
                      wishlist={wishlist} 
                      toggleWishlist={toggleWishlist} 
                      addToCart={addToCart} 
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </main>
      )}

    </div>
  );
}

// --- Inner Product Card Component ---
interface ProductCardProps {
  item: Item;
  wishlist: number[];
  toggleWishlist: (id: number) => void;
  addToCart: (id: number) => void;
}

function ProductCard({ item, wishlist, toggleWishlist, addToCart }: ProductCardProps) {
  const isWishlisted = wishlist.includes(item.id);
  
  return (
    <div className="group relative flex flex-col justify-between">
      
      {/* Image Wrapper */}
      <div className="relative bg-[#faf9f6]/40 aspect-square w-full rounded overflow-hidden border border-brand-beige/25 flex items-center justify-center">
        
        {/* Badge */}
        <span className="absolute top-3 left-3 bg-brand-teal/90 backdrop-blur-sm text-brand-cream text-[8px] uppercase tracking-[0.2em] font-semibold py-1 px-2.5 rounded-sm z-10">
          Perfect Match
        </span>

        {/* Wishlist Heart */}
        <button 
          onClick={() => toggleWishlist(item.id)}
          className="absolute top-3 right-3 z-10 bg-white/80 hover:bg-white p-2 rounded-full shadow-sm hover:scale-105 transition-transform"
          aria-label="Wishlist Toggle"
        >
          <Heart 
            className={`w-4 h-4 transition-colors ${
              isWishlisted ? 'fill-red-500 text-red-500' : 'text-brand-teal'
            }`} 
          />
        </button>

        {/* Image Link */}
        <Link href={`/product/${item.id}`} className="w-full h-full block">
          <div 
            className="w-full h-full bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
            style={{ backgroundImage: `url('${item.imageUrls[0] || "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80"}')` }}
          ></div>
        </Link>

        {/* Hover Detail Button */}
        <div className="absolute inset-0 bg-brand-teal/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
          <Link 
            href={`/product/${item.id}`}
            className="bg-white/95 backdrop-blur-sm text-brand-teal hover:bg-brand-teal hover:text-white px-5 py-2.5 text-[10px] tracking-[0.2em] uppercase font-semibold rounded shadow-lg transition-colors flex items-center space-x-2"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Select & Customize</span>
          </Link>
        </div>
      </div>

      {/* Swatches Selector */}
      <div className="flex items-center justify-center space-x-2 mt-4">
        <button 
          onClick={() => alert(`Selected Yellow Gold swatch for ${item.name}`)}
          className="w-3.5 h-3.5 rounded-full border bg-[#e5c185] hover:scale-110 transition-transform border-[#c5a880]"
          title="Yellow Gold"
        ></button>
        <button 
          onClick={() => alert(`Selected White Gold swatch for ${item.name}`)}
          className="w-3.5 h-3.5 rounded-full border bg-[#e5e5e5] hover:scale-110 transition-transform border-[#b5b5b5]"
          title="White Gold"
        ></button>
        <button 
          onClick={() => alert(`Selected Rose Gold swatch for ${item.name}`)}
          className="w-3.5 h-3.5 rounded-full border bg-[#dcae96] hover:scale-110 transition-transform border-[#c29b84]"
          title="Rose Gold"
        ></button>
      </div>

      {/* Details details */}
      <div className="mt-3 text-center px-2 flex flex-col flex-1">
        <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">
          {item.categoryName}
        </span>
        <Link href={`/product/${item.id}`} className="hover:underline">
          <h3 className="font-serif text-sm text-brand-teal group-hover:text-brand-gold transition-colors mt-1 font-medium tracking-wide flex-1">
            {item.name}
          </h3>
        </Link>
        <p className="text-xs font-semibold text-gray-700 mt-2 font-mono">
          ${item.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </p>
      </div>

      {/* Add To Cart */}
      <div className="mt-4">
        <button 
          onClick={() => addToCart(item.id)}
          className="w-full bg-brand-teal hover:bg-brand-teal-light text-brand-cream text-[10px] uppercase font-bold tracking-widest py-2.5 rounded transition-colors flex items-center justify-center space-x-2"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Add To Cart</span>
        </button>
      </div>

    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={
      <div className="flex flex-1 items-center justify-center py-24 space-y-3">
        <div className="w-10 h-10 border-2 border-brand-gold border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <CatalogContent />
    </Suspense>
  );
}
