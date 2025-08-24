import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Upload, Link, TrendingUp, Heart } from 'lucide-react';
import { Header } from '../components/Header';
import { ProductGrid } from '../components/ProductGrid';
import { api } from '../utils/api';
import { Product, Platform, TrendingResponse, WishlistItem } from '../types';
import toast from 'react-hot-toast';

export default function Home() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const [, setWishlistLoading] = useState(true);
  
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
    <div className="min-h-screen bg-mesh">
      <Header title="GenQ" />
      
      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* Welcome Banner */}
        <div className="text-center mb-8">
          <h1 className="genq-logo text-6xl mb-4">GenQ</h1>
          <p className="text-xl font-semibold text-neutral-700 mb-2">🔥 Your AI Fashion Discovery Platform 🔥</p>
          <p className="text-neutral-600 font-medium">Search • Style • Slay • Repeat</p>
        </div>

        {/* Search Card */}
        <div className="glass-card">
          <h2 className="section-header flex items-center gap-2">
            🔮 Find Your Perfect Vibe
          </h2>
          
          <div className="space-y-4">
            {/* Text Search */}
            <div>
              <label htmlFor="search-text" className="block text-sm font-bold text-neutral-800 mb-3">
                💬 Describe Your Dream Look
              </label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-primary-500" />
                <input
                  type="text"
                  id="search-text"
                  value={searchData.text}
                  onChange={(e) => setSearchData(prev => ({ ...prev, text: e.target.value }))}
                  className="input-field pl-12 font-medium text-lg"
                  placeholder="vintage Y2K top, cottagecore dress, dark academia vibes..."
                />
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label htmlFor="image-upload" className="block text-sm font-bold text-neutral-800 mb-3">
                📷 Drop Your Inspo Photo
              </label>
              <div className="relative">
                <Upload className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-primary-500" />
                <input
                  type="file"
                  id="image-upload"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="input-field pl-12 font-medium file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-gradient-to-r file:from-primary-100 file:to-accent-100 file:text-primary-700 hover:file:from-primary-200 hover:file:to-accent-200 transition-all duration-300"
                />
              </div>
            </div>

            {/* Image URL */}
            <div>
              <label htmlFor="image-url" className="block text-sm font-bold text-neutral-800 mb-3">
                🔗 Or Paste Image Link
              </label>
              <div className="relative">
                <Link className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-primary-500" />
                <input
                  type="url"
                  id="image-url"
                  value={searchData.imageUrl}
                  onChange={handleImageUrlChange}
                  className="input-field pl-12 font-medium"
                  placeholder="https://pinterest.com/your-inspo-pic.jpg"
                />
              </div>
            </div>

            {/* Platform Selector */}
            <div>
              <label htmlFor="platform" className="block text-sm font-bold text-neutral-800 mb-3">
                🛍️ Where to Shop?
              </label>
              <select
                id="platform"
                value={searchData.platform}
                onChange={(e) => setSearchData(prev => ({ ...prev, platform: e.target.value as Platform }))}
                className="input-field font-semibold text-lg"
              >
                <option value="google_shopping">🌍 Google Shopping (Global)</option>
                <option value="myntra">👗 Myntra (Trendy)</option>
                <option value="amazon">📦 Amazon (Everything)</option>
                <option value="flipkart">🛍️ Flipkart (Local)</option>
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-6">
              <button
                onClick={handleSearch}
                disabled={loading}
                className="btn-primary flex-1 text-lg font-bold py-4 transform hover:scale-105 transition-all duration-300"
              >
                {loading ? '🔍 Searching...' : '🔍 Find My Fit'}
              </button>
              <button
                onClick={handleClear}
                className="btn-secondary px-6 font-bold"
              >
                🗑️ Clear
              </button>
            </div>
          </div>
        </div>

        {/* Trending Section */}
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-gradient-to-r from-neon-green to-neon-cyan rounded-xl">
              <TrendingUp className="w-6 h-6 text-black" />
            </div>
            <h2 className="section-header flex items-center gap-2 mb-0">
              🔥 What's Hot RN
            </h2>
          </div>
          <ProductGrid 
            products={trendingProducts} 
            loading={trendingLoading}
            onProductSave={loadWishlist}
          />
        </div>

        {/* Wishlist Preview */}
        {wishlistItems.length > 0 && (
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-gradient-to-r from-red-400 to-pink-500 rounded-xl pulsing">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <h2 className="section-header flex items-center gap-2 mb-0">
                💖 Your Saved Vibes
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {wishlistItems.slice(0, 4).map((item) => (
                <div key={item._id} className="glass-card group relative hover:shadow-neon transition-all duration-300">
                  <div className="aspect-square overflow-hidden rounded-xl mb-3">
                    <img
                      src={item.image || ''}
                      alt={item.title}
                      className="w-full h-full object-cover"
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
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    aria-label="Remove from wishlist"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
