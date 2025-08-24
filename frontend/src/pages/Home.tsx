import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Upload, Link, TrendingUp, Heart, Sparkles, Zap } from 'lucide-react';
import { Header } from '../components/Header';
import { ProductGrid } from '../components/ProductGrid';
import { FloatingElements, LoadingSpinner, SkeletonCard, ShimmerEffect, PulsingGradient } from '../components/LoadingAnimations';
import { ModernCard, ModernButton, InteractiveBackground, NeonGlow } from '../components/VisualEnhancements';
import { useScrollAnimation, useStaggeredAnimation } from '../hooks/useScrollAnimation';
import { api } from '../utils/api';
import { Product, Platform, TrendingResponse, WishlistItem } from '../types';
import toast from 'react-hot-toast';

export default function Home() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const [, setWishlistLoading] = useState(true);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  
  // Scroll animations
  const { ref: heroRef, isVisible: heroVisible } = useScrollAnimation({ delay: 200 });
  const { ref: searchRef, isVisible: searchVisible } = useScrollAnimation({ delay: 400 });
  const { ref: trendingRef, visibleItems: trendingItems } = useStaggeredAnimation(12, 100);
  const { ref: wishlistRef, isVisible: wishlistVisible } = useScrollAnimation({ delay: 300 });
  
  const [searchData, setSearchData] = useState({
    text: '',
    imageUrl: '',
    platform: 'google_shopping' as Platform,
  });
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);

  useEffect(() => {
    loadTrendingProducts();
    loadWishlist();
  }, []);

  const loadTrendingProducts = async () => {
    try {
      setTrendingLoading(true);
      const response: TrendingResponse = await api('/trending?platform=all&limit=12');
      setTrendingProducts(response.items);
    } catch (error) {
      toast.error('Failed to load trending products');
    } finally {
      setTrendingLoading(false);
    }
  };

  const loadWishlist = async () => {
    try {
      setWishlistLoading(true);
      const response = await api('/wishlist');
      setWishlistItems(response.items);
    } catch (error) {
      toast.error('Failed to load wishlist');
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setSearchData(prev => ({ ...prev, imageUrl: '' }));
    }
  };

  const handleImageUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchData(prev => ({ ...prev, imageUrl: e.target.value }));
    setSelectedFile(null);
  };

  const handleSearch = async () => {
    if (!searchData.text && !selectedFile && !searchData.imageUrl) {
      toast.error('Please enter search text, upload an image, or provide an image URL');
      return;
    }

    setLoading(true);
    try {
      let response;
      
      if (selectedFile) {
        // Use multipart for file upload
        const formData = new FormData();
        formData.append('image', selectedFile);
        if (searchData.text) formData.append('text', searchData.text);
        if (searchData.imageUrl) formData.append('imageUrl', searchData.imageUrl);
        formData.append('platform', searchData.platform);
        
        response = await api('/search', {
          method: 'POST',
          body: formData,
        });
      } else {
        // Use JSON for text/imageUrl only
        response = await api('/search', {
          method: 'POST',
          body: JSON.stringify(searchData),
        });
      }

      // Save to sessionStorage for /result page
      sessionStorage.setItem('searchResults', JSON.stringify(response));
      navigate('/result');
    } catch (error) {
      toast.error('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setSearchData({
      text: '',
      imageUrl: '',
      platform: 'google_shopping',
    });
    setSelectedFile(null);
    const fileInput = document.getElementById('image-upload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  const handleRemoveFromWishlist = async (id: string) => {
    try {
      await api(`/wishlist/${id}`, { method: 'DELETE' });
      setWishlistItems(prev => prev.filter(item => item._id !== id));
      toast.success('Removed from wishlist');
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <InteractiveBackground />
      <FloatingElements />
      <Header title="GenQ" />
      
      <main className="max-w-4xl mx-auto px-6 py-8 space-y-12 relative z-10">
        {/* Welcome Banner */}
        <div 
          ref={heroRef}
          className={`text-center mb-12 transition-all duration-1000 ease-out transform ${
            heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <div className="relative inline-block">
            <h1 className="genq-logo text-7xl mb-6 relative z-10">GenQ</h1>
            <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-accent-500 blur-3xl opacity-20 animate-pulse" />
          </div>
          <div className="space-y-4">
            <p className="text-2xl font-bold text-neutral-800 mb-3 slide-in-up stagger-1">
              <Sparkles className="inline w-6 h-6 mr-2 text-primary-500" />
              Your AI Fashion Discovery Platform
              <Zap className="inline w-6 h-6 ml-2 text-accent-500" />
            </p>
            <p className="text-lg font-semibold text-neutral-600 slide-in-up stagger-2">Search • Style • Slay • Repeat</p>
          </div>
        </div>

        {/* Search Card */}
        <div 
          ref={searchRef}
          className={`transition-all duration-1000 ease-out transform ${
            searchVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <NeonGlow intensity="medium">
            <ModernCard variant="glass" className={`relative overflow-hidden ${
              isSearchFocused ? 'scale-105 shadow-2xl shadow-primary-500/30' : ''
            } transition-all duration-500 ease-out`}>
              <h2 className="section-header flex items-center gap-2 mb-6">
                🔮 Find Your Perfect Vibe
              </h2>
              
              <div className="space-y-6">
                {/* Text Search */}
                <div className="slide-in-up stagger-1">
                  <label htmlFor="search-text" className="block text-sm font-bold text-neutral-800 mb-3">
                    💬 Describe Your Dream Look
                  </label>
                  <div className="relative group">
                    <Search className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 transition-all duration-300 ${
                      isSearchFocused ? 'text-primary-600 scale-110' : 'text-primary-500'
                    }`} />
                    <input
                      type="text"
                      id="search-text"
                      value={searchData.text}
                      onChange={(e) => setSearchData(prev => ({ ...prev, text: e.target.value }))}
                      onFocus={() => setIsSearchFocused(true)}
                      onBlur={() => setIsSearchFocused(false)}
                      className="input-field pl-12 font-medium text-lg group-hover:shadow-lg transition-all duration-300"
                      placeholder="vintage Y2K top, cottagecore dress, dark academia vibes..."
                    />
                    <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r from-primary-500 to-accent-500 opacity-0 transition-opacity duration-300 -z-10 blur ${
                      isSearchFocused ? 'opacity-20' : ''
                    }`} />
                  </div>
                </div>

                {/* Image Upload */}
                <div className="slide-in-up stagger-2">
                  <label htmlFor="image-upload" className="block text-sm font-bold text-neutral-800 mb-3">
                    📷 Drop Your Inspo Photo
                  </label>
                  <div className="relative group">
                    <Upload className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-primary-500 group-hover:scale-110 transition-transform duration-300" />
                    <input
                      type="file"
                      id="image-upload"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="input-field pl-12 font-medium file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-gradient-to-r file:from-primary-100 file:to-accent-100 file:text-primary-700 hover:file:from-primary-200 hover:file:to-accent-200 file:transition-all file:duration-300 file:transform hover:file:scale-105"
                    />
                  </div>
                </div>

                {/* Image URL */}
                <div className="slide-in-up stagger-3">
                  <label htmlFor="image-url" className="block text-sm font-bold text-neutral-800 mb-3">
                    🔗 Or Paste Image Link
                  </label>
                  <div className="relative group">
                    <Link className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-primary-500 group-hover:rotate-12 transition-transform duration-300" />
                    <input
                      type="url"
                      id="image-url"
                      value={searchData.imageUrl}
                      onChange={handleImageUrlChange}
                      className="input-field pl-12 font-medium group-hover:shadow-lg transition-all duration-300"
                      placeholder="https://pinterest.com/your-inspo-pic.jpg"
                    />
                  </div>
                </div>

                {/* Platform Selector */}
                <div className="slide-in-up stagger-4">
                  <label htmlFor="platform" className="block text-sm font-bold text-neutral-800 mb-3">
                    🛍️ Where to Shop?
                  </label>
                  <div className="relative group">
                    <select
                      id="platform"
                      value={searchData.platform}
                      onChange={(e) => setSearchData(prev => ({ ...prev, platform: e.target.value as Platform }))}
                      className="input-field font-semibold text-lg group-hover:shadow-lg transition-all duration-300 cursor-pointer"
                    >
                      <option value="google_shopping">🌍 Google Shopping (Global)</option>
                      <option value="myntra">👗 Myntra (Trendy)</option>
                      <option value="amazon">📦 Amazon (Everything)</option>
                      <option value="flipkart">🛍️ Flipkart (Local)</option>
                    </select>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-8 slide-in-up stagger-5">
                  <ModernButton
                    variant="primary"
                    size="lg"
                    onClick={handleSearch}
                    disabled={loading}
                    className="flex-1"
                  >
                    <span className={`flex items-center justify-center gap-2 transition-all duration-300 ${
                      loading ? 'opacity-50' : ''
                    }`}>
                      {loading ? (
                        <>
                          <LoadingSpinner size="sm" />
                          <span>Searching...</span>
                        </>
                      ) : (
                        <>
                          <Search className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
                          <span>Find My Fit</span>
                        </>
                      )}
                    </span>
                  </ModernButton>
                  <ModernButton
                    variant="glass"
                    size="lg"
                    onClick={handleClear}
                    className="px-6 group"
                  >
                    <span className="flex items-center gap-2">
                      <span className="group-hover:rotate-12 transition-transform duration-300">🗑️</span>
                      <span>Clear</span>
                    </span>
                  </ModernButton>
                </div>
              </div>
            </ModernCard>
          </NeonGlow>
        </div>

        {/* Trending Section */}
        <div 
          ref={trendingRef}
          className="transition-all duration-1000 ease-out"
        >
          <div className="flex items-center gap-3 mb-8 slide-in-left">
            <div className="p-3 bg-gradient-to-r from-neon-green to-neon-cyan rounded-2xl pulsing-slow">
              <TrendingUp className="w-6 h-6 text-black" />
            </div>
            <h2 className="section-header flex items-center gap-2 mb-0">
              🔥 What's Hot RN
            </h2>
          </div>
          
          {trendingLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 12 }).map((_, index) => (
                <div key={index} className={`transition-all duration-500 ease-out ${
                  trendingItems.has(index) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}>
                  <SkeletonCard />
                </div>
              ))}
            </div>
          ) : (
            <ProductGrid 
              products={trendingProducts} 
              loading={false}
              onProductSave={loadWishlist}
            />
          )}
        </div>

        {/* Wishlist Preview */}
        {wishlistItems.length > 0 && (
          <div 
            ref={wishlistRef}
            className={`transition-all duration-1000 ease-out transform ${
              wishlistVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <div className="flex items-center gap-3 mb-8 slide-in-right">
              <div className="p-3 bg-gradient-to-r from-red-400 to-pink-500 rounded-2xl pulsing transform hover:scale-110 transition-transform duration-300">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <h2 className="section-header flex items-center gap-2 mb-0">
                💖 Your Saved Vibes
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {wishlistItems.slice(0, 4).map((item, index) => (
                <div
                  key={item._id}
                  className={`group relative transition-all duration-500 ease-out transform hover:scale-105 hover:-translate-y-2 slide-in-up`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <ModernCard variant="glass" hover={true} className="h-full">
                  <div className="aspect-square overflow-hidden rounded-xl mb-3">
                    <img
                      src={item.image || ''}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik04MCAxMDBDODAgODkuNTQ0IDg4LjU0NCA4MSA5OSA4MUMxMDkuNDU2IDgxIDExOCA4OS41NDQgMTE4IDEwMEMxMTggMTEwLjQ1NiAxMDkuNDU2IDExOSA5OSAxMTlDODguNTQ0IDExOSA4MCAxMTAuNDU2IDgwIDEwMFoiIGZpbGw9IiNEMTQwMzYiLz4KPHBhdGggZD0iTTEwMCAxMzBDMTAwIDEzMCA5MCAxNDAgODAgMTQwQzcwIDE0MCA2MCAxMzAgNjAgMTMwVjExMEM2MCAxMTAgNzAgMTAwIDgwIDEwMEM5MCAxMDAgMTAwIDExMCAxMDAgMTEwVjEzMFoiIGZpbGw9IiNEMTQwMzYiLz4KPC9zdmc+';
                      }}
                    />
                  </div>
                  <h3 className="font-medium text-neutral-900 text-sm line-clamp-2">
                    {item.title}
                  </h3>
                  {item.price && (
                    <p className="text-sm font-semibold text-primary-950 mt-1">
                      {item.price}
                    </p>
                  )}
                  <button
                    onClick={() => handleRemoveFromWishlist(item._id)}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 transform hover:scale-110"
                    aria-label="Remove from wishlist"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  </ModernCard>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
