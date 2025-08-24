import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Trash2, ShoppingBag, Heart } from 'lucide-react';
import { Header } from '../components/Header';
// import { ProductGrid } from '../components/ProductGrid'; // not used currently
import { api } from '../utils/api';
import { type Ootd, Platform, WishlistItem } from '../types';
import toast from 'react-hot-toast';

export default function Ootd() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [ootdLoading, setOotdLoading] = useState(true);
  const [, setWishlistLoading] = useState(true);
  
  const [uploadData, setUploadData] = useState({
    caption: '',
    platform: 'google_shopping' as Platform,
  });
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [ootdItems, setOotdItems] = useState<Ootd[]>([]);
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);

  useEffect(() => {
    loadOotdFeed();
    loadWishlist();
  }, []);

  const loadOotdFeed = async () => {
    try {
      setOotdLoading(true);
      const response = await api('/ootd');
      setOotdItems(response.items);
    } catch (error) {
      toast.error('Failed to load OOTD feed');
    } finally {
      setOotdLoading(false);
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
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select an image to upload');
      return;
    }

    if (!uploadData.caption.trim()) {
      toast.error('Please add a caption');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('caption', uploadData.caption);

      await api('/ootd', {
        method: 'POST',
        body: formData,
      });

      toast.success('OOTD posted successfully!');
      
      // Reset form
      setUploadData({ caption: '', platform: 'google_shopping' });
      setSelectedFile(null);
      const fileInput = document.getElementById('ootd-image-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
      // Reload feed
      loadOotdFeed();
    } catch (error) {
      toast.error('Failed to upload OOTD');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOotd = async (id: string) => {
    try {
      await api(`/ootd/${id}`, { method: 'DELETE' });
      setOotdItems(prev => prev.filter(item => item._id !== id));
      toast.success('OOTD deleted successfully');
    } catch (error) {
      toast.error('Failed to delete OOTD');
    }
  };

  const handleShopSimilar = async (ootd: Ootd) => {
    try {
      // Fetch the image as a blob
      const response = await fetch(ootd.imageUrl);
      const blob = await response.blob();
      
      // Create a File object from the blob
      const file = new File([blob], 'ootd-image.jpg', { type: blob.type });
      
      // Create FormData for search
      const formData = new FormData();
      formData.append('image', file);
      formData.append('platform', uploadData.platform);
      
      const searchResponse = await api('/search', {
        method: 'POST',
        body: formData,
      });

      // Save to sessionStorage and navigate to results
      sessionStorage.setItem('searchResults', JSON.stringify(searchResponse));
      navigate('/result');
    } catch (error) {
      toast.error('Failed to search for similar items');
    }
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
      <Header title="📸 OOTD Feed" showBack backTo="/" />
      
      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* Upload Card */}
        <div className="glass-card">
          <h2 className="section-header flex items-center gap-2 mb-0">
            🔥 Drop Your OOTD
          </h2>
          
          <div className="space-y-4">
            {/* Image Upload */}
            <div>
              <label htmlFor="ootd-image-upload" className="block text-sm font-bold text-neutral-800 mb-3">
                📷 Show Off Your Fit
              </label>
              <div className="relative">
                <Camera className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-primary-500" />
                <input
                  type="file"
                  id="ootd-image-upload"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="input-field pl-12 font-medium file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-gradient-to-r file:from-primary-100 file:to-accent-100 file:text-primary-700 hover:file:from-primary-200 hover:file:to-accent-200 transition-all duration-300"
                />
              </div>
            </div>

            {/* Caption */}
            <div>
              <label htmlFor="caption" className="block text-sm font-bold text-neutral-800 mb-3">
                ✍️ Tell Your Story
              </label>
              <textarea
                id="caption"
                value={uploadData.caption}
                onChange={(e) => setUploadData(prev => ({ ...prev, caption: e.target.value }))}
                className="input-field resize-none font-medium text-lg"
                rows={3}
                placeholder="This look is giving... ✨💅🔥"
              />
            </div>

            {/* Platform Selector */}
            <div>
              <label htmlFor="ootd-platform" className="block text-sm font-bold text-neutral-800 mb-3">
                🛍️ Shop Similar Vibes On
              </label>
              <select
                id="ootd-platform"
                value={uploadData.platform}
                onChange={(e) => setUploadData(prev => ({ ...prev, platform: e.target.value as Platform }))}
                className="input-field font-semibold text-lg"
              >
                <option value="google_shopping">🌍 Google Shopping (Global)</option>
                <option value="myntra">👗 Myntra (Trendy)</option>
                <option value="amazon">📦 Amazon (Everything)</option>
                <option value="flipkart">🛍️ Flipkart (Local)</option>
              </select>
            </div>

            {/* Upload Button */}
            <button
              onClick={handleUpload}
              disabled={loading || !selectedFile || !uploadData.caption.trim()}
              className="btn-primary w-full text-lg font-bold py-4 transform hover:scale-105 transition-all duration-300"
            >
              {loading ? '🚀 Posting...' : '🚀 Post & Shop Similar'}
            </button>
          </div>
        </div>

        {/* OOTD Feed */}
        <div>
          <h2 className="section-header flex items-center gap-2">
            📸 The Feed
          </h2>
          
          {ootdLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="card animate-pulse">
                  <div className="aspect-square bg-neutral-200 rounded-xl mb-4"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-neutral-200 rounded"></div>
                    <div className="h-3 bg-neutral-200 rounded w-1/3"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : ootdItems.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-primary-300 mb-6">
                <Camera className="w-20 h-20 mx-auto animate-bounce" />
              </div>
              <h3 className="text-2xl font-bold text-neutral-800 mb-3">No fits posted yet! 😭</h3>
              <p className="text-lg text-neutral-600 font-medium">Be the first to serve looks! 💅✨</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {ootdItems.map((ootd) => (
                <div key={ootd._id} className="glass-card group hover:shadow-neon transition-all duration-300">
                  <div className="relative aspect-square overflow-hidden rounded-2xl mb-4">
                    <img
                      src={ootd.imageUrl}
                      alt={ootd.caption}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik04MCAxMDBDODAgODkuNTQ0IDg4LjU0NCA4MSA5OSA4MUMxMDkuNDU2IDgxIDExOCA4OS41NDQgMTE4IDEwMEMxMTggMTEwLjQ1NiAxMDkuNDU2IDExOSA5OSAxMTlDODguNTQ0IDExOSA4MCAxMTAuNDU2IDgwIDEwMFoiIGZpbGw9IiNEMTQwMzYiLz4KPHBhdGggZD0iTTEwMCAxMzBDMTAwIDEzMCA5MCAxNDAgODAgMTQwQzcwIDE0MCA2MCAxMzAgNjAgMTMwVjExMEM2MCAxMTAgNzAgMTAwIDgwIDEwMEM5MCAxMDAgMTAwIDExMCAxMDAgMTEwVjEzMFoiIGZpbGw9IiNEMTQwMzYiLz4KPC9zdmc+';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleShopSimilar(ootd)}
                          className="p-3 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-2xl hover:from-primary-600 hover:to-accent-600 transition-all duration-300 transform hover:scale-110 shadow-lg font-bold"
                          aria-label="Shop similar items"
                        >
                          <ShoppingBag className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteOotd(ootd._id)}
                          className="p-3 bg-red-500 text-white rounded-2xl hover:bg-red-600 transition-all duration-300 transform hover:scale-110 shadow-lg"
                          aria-label="Delete OOTD"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <p className="text-neutral-900 line-clamp-2 font-medium text-lg">
                      {ootd.caption} 💜
                    </p>
                    {ootd.createdAt && (
                      <p className="text-sm text-neutral-600 font-semibold">
                        📅 {new Date(ootd.createdAt).toLocaleDateString()}
                      </p>
                    )}
                    {ootd.colors && ootd.colors.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {ootd.colors.map((color, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-gradient-to-r from-primary-100 to-accent-100 text-primary-700 text-xs font-bold rounded-full border border-primary-200"
                          >
                            {color}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Wishlist Section */}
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
              {wishlistItems.map((item) => (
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
