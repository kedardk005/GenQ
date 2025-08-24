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
    <div className="min-h-screen bg-neutral-50">
      <Header title="OOTD" showBack backTo="/" />
      
      <main className="max-w-3xl mx-auto px-6 py-8 space-y-8">
        {/* Upload Card */}
        <div className="card">
          <h2 className="text-xl font-semibold text-neutral-900 mb-6">Post Your OOTD</h2>
          
          <div className="space-y-4">
            {/* Image Upload */}
            <div>
              <label htmlFor="ootd-image-upload" className="block text-sm font-medium text-neutral-700 mb-2">
                Upload your outfit photo
              </label>
              <div className="relative">
                <Camera className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
                <input
                  type="file"
                  id="ootd-image-upload"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="input-field pl-10 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                />
              </div>
            </div>

            {/* Caption */}
            <div>
              <label htmlFor="caption" className="block text-sm font-medium text-neutral-700 mb-2">
                Caption
              </label>
              <textarea
                id="caption"
                value={uploadData.caption}
                onChange={(e) => setUploadData(prev => ({ ...prev, caption: e.target.value }))}
                className="input-field resize-none"
                rows={3}
                placeholder="Describe your outfit..."
              />
            </div>

            {/* Platform Selector */}
            <div>
              <label htmlFor="ootd-platform" className="block text-sm font-medium text-neutral-700 mb-2">
                Platform for similar items
              </label>
              <select
                id="ootd-platform"
                value={uploadData.platform}
                onChange={(e) => setUploadData(prev => ({ ...prev, platform: e.target.value as Platform }))}
                className="input-field"
              >
                <option value="google_shopping">Google Shopping</option>
                <option value="myntra">Myntra</option>
                <option value="amazon">Amazon</option>
                <option value="flipkart">Flipkart</option>
              </select>
            </div>

            {/* Upload Button */}
            <button
              onClick={handleUpload}
              disabled={loading || !selectedFile || !uploadData.caption.trim()}
              className="btn-primary w-full"
            >
              {loading ? 'Posting...' : 'Post OOTD + Find Similar'}
            </button>
          </div>
        </div>

        {/* OOTD Feed */}
        <div>
          <h2 className="text-xl font-semibold text-neutral-900 mb-6">OOTD Feed</h2>
          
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
            <div className="text-center py-12">
              <div className="text-neutral-400 mb-4">
                <Camera className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-neutral-900 mb-2">No OOTDs yet</h3>
              <p className="text-neutral-500">Be the first to share your outfit!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {ootdItems.map((ootd) => (
                <div key={ootd._id} className="card-hover group">
                  <div className="relative aspect-square overflow-hidden rounded-xl mb-4">
                    <img
                      src={ootd.imageUrl}
                      alt={ootd.caption}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik04MCAxMDBDODAgODkuNTQ0IDg4LjU0NCA4MSA5OSA4MUMxMDkuNDU2IDgxIDExOCA4OS41NDQgMTE4IDEwMEMxMTggMTEwLjQ1NiAxMDkuNDU2IDExOSA5OSAxMTlDODguNTQ0IDExOSA4MCAxMTAuNDU2IDgwIDEwMFoiIGZpbGw9IiNEMTQwMzYiLz4KPHBhdGggZD0iTTEwMCAxMzBDMTAwIDEzMCA5MCAxNDAgODAgMTQwQzcwIDE0MCA2MCAxMzAgNjAgMTMwVjExMEM2MCAxMTAgNzAgMTAwIDgwIDEwMEM5MCAxMDAgMTAwIDExMCAxMDAgMTEwVjEzMFoiIGZpbGw9IiNEMTQwMzYiLz4KPC9zdmc+';
                      }}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200 flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex gap-2">
                        <button
                          onClick={() => handleShopSimilar(ootd)}
                          className="p-2 bg-white rounded-full hover:bg-neutral-100 transition-colors duration-200"
                          aria-label="Shop similar items"
                        >
                          <ShoppingBag className="w-4 h-4 text-neutral-700" />
                        </button>
                        <button
                          onClick={() => handleDeleteOotd(ootd._id)}
                          className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors duration-200"
                          aria-label="Delete OOTD"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="text-neutral-900 line-clamp-2">
                      {ootd.caption}
                    </p>
                    {ootd.createdAt && (
                      <p className="text-sm text-neutral-500">
                        {new Date(ootd.createdAt).toLocaleDateString()}
                      </p>
                    )}
                    {ootd.colors && ootd.colors.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {ootd.colors.map((color, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-neutral-100 text-neutral-600 text-xs rounded-full"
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
            <div className="flex items-center gap-2 mb-6">
              <Heart className="w-5 h-5 text-red-500" />
              <h2 className="text-xl font-semibold text-neutral-900">Your Wishlist</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {wishlistItems.map((item) => (
                <div key={item._id} className="card-hover group relative">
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
