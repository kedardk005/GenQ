import { Product } from '../types';
import { ProductCard } from './ProductCard';
import { SkeletonCard, ShimmerEffect } from './LoadingAnimations';
import { useStaggeredAnimation } from '../hooks/useScrollAnimation';

interface ProductGridProps {
  products: Product[];
  onProductSave?: () => void;
  showSaveButton?: boolean;
  loading?: boolean;
}

export const ProductGrid: React.FC<ProductGridProps> = ({ 
  products, 
  onProductSave,
  showSaveButton = true,
  loading = false 
}) => {
  const { ref: gridRef, visibleItems } = useStaggeredAnimation(products.length, 100);

  if (loading) {
    return (
      <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, index) => (
          <div 
            key={index} 
            className={`transition-all duration-500 ease-out ${
              visibleItems.has(index) ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'
            }`}
          >
            <ShimmerEffect>
              <SkeletonCard />
            </ShimmerEffect>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16 slide-in-up">
        <div className="relative inline-block mb-6">
          <div className="text-primary-300 mb-4">
            <svg className="w-20 h-20 mx-auto animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-primary-400 to-accent-400 blur-3xl opacity-20 animate-pulse" />
        </div>
        <h3 className="text-2xl font-bold text-neutral-800 mb-3">No products found 😔</h3>
        <p className="text-lg text-neutral-600 font-medium">Try adjusting your search criteria or filters!</p>
      </div>
    );
  }

  return (
    <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product, index) => (
        <div
          key={`${product.title}-${index}`}
          className={`transition-all duration-500 ease-out transform ${
            visibleItems.has(index) 
              ? 'opacity-100 translate-y-0 scale-100' 
              : 'opacity-0 translate-y-8 scale-95'
          }`}
          style={{ 
            transitionDelay: `${Math.min(index * 100, 1000)}ms` 
          }}
        >
          <ShimmerEffect>
            <ProductCard
              product={product}
              onSave={onProductSave}
              showSaveButton={showSaveButton}
            />
          </ShimmerEffect>
        </div>
      ))}
    </div>
  );
};
