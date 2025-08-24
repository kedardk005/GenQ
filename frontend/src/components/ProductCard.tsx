import { Heart, ExternalLink, Sparkles } from 'lucide-react';
import { Product } from '../types';
import { useState } from 'react';
import { api } from '../utils/api';
import toast from 'react-hot-toast';

interface ProductCardProps {
  product: Product;
  onSave?: () => void;
  showSaveButton?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ 
  product, 
  onSave,
  showSaveButton = true 
}) => {
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    if (!showSaveButton) return;
    
    setIsLoading(true);
    try {
      await api('/wishlist', {
        method: 'POST',
        body: JSON.stringify({
          title: product.title,
          price: product.price,
          link: product.link,
          image: product.thumbnail,
          source: product.source,
        }),
      });
      
      setIsSaved(true);
      onSave?.();
      toast.success('Added to your vibe collection! 💫');
    } catch (error) {
      toast.error('Oops! Failed to save 😅');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik04MCAxMDBDODAgODkuNTQ0IDg4LjU0NCA4MSA5OSA4MUMxMDkuNDU2IDgxIDExOCA4OS41NDQgMTE4IDEwMEMxMTggMTEwLjQ1NiAxMDkuNDU2IDExOSA5OSAxMTlDODguNTQ0IDExOSA4MCAxMTAuNDU2IDgwIDEwMFoiIGZpbGw9IiNEMTQwMzYiLz4KPHBhdGggZD0iTTEwMCAxMzBDMTAwIDEzMCA5MCAxNDAgODAgMTQwQzcwIDE0MCA2MCAxMzAgNjAgMTMwVjExMEM2MCAxMTAgNzAgMTAwIDgwIDEwMEM5MCAxMDAgMTAwIDExMCAxMDAgMTEwVjEzMFoiIGZpbGw9IiNEMTQwMzYiLz4KPC9zdmc+';
  };

  return (
    <div className="glass-card group hover:shadow-neon transform hover:scale-105 transition-all duration-300 overflow-hidden">
      <div className="relative aspect-square overflow-hidden rounded-2xl mb-4">
        <img
          src={product.thumbnail || ''}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          onError={handleImageError}
          loading="lazy"
        />
        
        {/* Gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {showSaveButton && (
          <button
            onClick={handleSave}
            disabled={isLoading}
            className={`absolute top-3 right-3 p-2.5 rounded-full transition-all duration-300 transform hover:scale-110 ${
              isSaved 
                ? 'bg-gradient-to-r from-red-400 to-pink-500 text-white shadow-neon scale-110' 
                : 'bg-white/90 backdrop-blur-sm text-neutral-600 hover:bg-white hover:text-red-500 hover:shadow-lg'
            }`}
            aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''} transition-all duration-200`} />
          </button>
        )}
        
        {/* Sparkle effect for trending items */}
        <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <Sparkles className="w-5 h-5 text-neon-yellow animate-pulse" />
        </div>
      </div>
      
      <div className="space-y-3">
        <h3 className="font-semibold text-neutral-900 line-clamp-2 text-balance text-sm leading-5 group-hover:text-primary-700 transition-colors duration-200">
          {product.title}
        </h3>
        
        {product.price && (
          <p className="text-lg font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
            {product.price}
          </p>
        )}
        
        <div className="flex items-center justify-between">
          {product.source && (
            <span className="inline-flex items-center px-2 py-1 bg-gradient-to-r from-primary-100 to-accent-100 text-primary-700 text-xs font-semibold rounded-full capitalize">
              {product.source}
            </span>
          )}
          
          {product.link && (
            <a
              href={product.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-primary-500 to-accent-500 text-white text-xs font-bold rounded-full hover:from-primary-600 hover:to-accent-600 transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
            >
              Shop Now
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
