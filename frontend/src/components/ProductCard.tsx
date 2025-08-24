import { Heart, ExternalLink } from 'lucide-react';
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
      toast.success('Added to wishlist!');
    } catch (error) {
      toast.error('Failed to save item');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik04MCAxMDBDODAgODkuNTQ0IDg4LjU0NCA4MSA5OSA4MUMxMDkuNDU2IDgxIDExOCA4OS41NDQgMTE4IDEwMEMxMTggMTEwLjQ1NiAxMDkuNDU2IDExOSA5OSAxMTlDODguNTQ0IDExOSA4MCAxMTAuNDU2IDgwIDEwMFoiIGZpbGw9IiNEMTQwMzYiLz4KPHBhdGggZD0iTTEwMCAxMzBDMTAwIDEzMCA5MCAxNDAgODAgMTQwQzcwIDE0MCA2MCAxMzAgNjAgMTMwVjExMEM2MCAxMTAgNzAgMTAwIDgwIDEwMEM5MCAxMDAgMTAwIDExMCAxMDAgMTEwVjEzMFoiIGZpbGw9IiNEMTQwMzYiLz4KPC9zdmc+';
  };

  return (
    <div className="card-hover group">
      <div className="relative aspect-square overflow-hidden rounded-xl mb-4">
        <img
          src={product.thumbnail || ''}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={handleImageError}
          loading="lazy"
        />
        {showSaveButton && (
          <button
            onClick={handleSave}
            disabled={isLoading}
            className={`absolute top-3 right-3 p-2 rounded-full transition-all duration-200 ${
              isSaved 
                ? 'bg-red-500 text-white' 
                : 'bg-white/80 text-neutral-600 hover:bg-white hover:text-red-500'
            }`}
            aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>
      
      <div className="space-y-2">
        <h3 className="font-medium text-neutral-900 line-clamp-2 text-balance">
          {product.title}
        </h3>
        
        {product.price && (
          <p className="text-lg font-semibold text-primary-950">
            {product.price}
          </p>
        )}
        
        {product.source && (
          <p className="text-sm text-neutral-500 capitalize">
            {product.source}
          </p>
        )}
        
        {product.link && (
          <a
            href={product.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-primary-700 hover:text-primary-900 transition-colors duration-200"
          >
            View Product
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
};
