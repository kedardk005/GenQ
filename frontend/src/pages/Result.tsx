import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter } from 'lucide-react';
import { Header } from '../components/Header';
import { ProductGrid } from '../components/ProductGrid';
// import { api } from '../utils/api'; // not used currently
import { Product, SearchResponse, SearchFilters } from '../types';
import toast from 'react-hot-toast';

export default function Result() {
  const navigate = useNavigate();
  const [searchResults, setSearchResults] = useState<SearchResponse | null>(null);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState<SearchFilters>({
    minPrice: undefined,
    maxPrice: undefined,
    colors: [],
    sizes: [],
    brands: [],
    sortBy: 'date',
    sortOrder: 'desc',
  });

  useEffect(() => {
    loadSearchResults();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, searchResults]);

  const loadSearchResults = () => {
    try {
      const cached = sessionStorage.getItem('searchResults');
      if (cached) {
        const results: SearchResponse = JSON.parse(cached);
        setSearchResults(results);
        setFilteredProducts(results.products);
      } else {
        navigate('/');
        return;
      }
    } catch (error) {
      toast.error('Failed to load search results');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    if (!searchResults) return;

    let filtered = [...searchResults.products];

    // Price filter
    if (filters.minPrice !== undefined) {
      filtered = filtered.filter(product => {
        const price = extractPrice(product.price);
        return price >= filters.minPrice!;
      });
    }

    if (filters.maxPrice !== undefined) {
      filtered = filtered.filter(product => {
        const price = extractPrice(product.price);
        return price <= filters.maxPrice!;
      });
    }

    // Color filter
    if (filters.colors && filters.colors.length > 0) {
      filtered = filtered.filter(product => {
        const productColors = extractColors(product.title);
        return filters.colors!.some(color =>
          productColors.some(pc => pc.toLowerCase().includes(color.toLowerCase()))
        );
      });
    }

    // Size filter
    if (filters.sizes && filters.sizes.length > 0) {
      filtered = filtered.filter(product => {
        const productSizes = extractSizes(product.title);
        return filters.sizes!.some(size =>
          productSizes.some(ps => ps.toLowerCase().includes(size.toLowerCase()))
        );
      });
    }

    // Brand filter
    if (filters.brands && filters.brands.length > 0) {
      filtered = filtered.filter(product => {
        const productBrand = extractBrand(product.title);
        return filters.brands!.some(brand =>
          productBrand.toLowerCase().includes(brand.toLowerCase())
        );
      });
    }

    // Sorting
    filtered.sort((a, b) => {
      if (filters.sortBy === 'price') {
        const priceA = extractPrice(a.price);
        const priceB = extractPrice(b.price);
        return filters.sortOrder === 'asc' ? priceA - priceB : priceB - priceA;
      } else {
        // Sort by date (assuming newer items come first)
        return filters.sortOrder === 'asc' ? 1 : -1;
      }
    });

    setFilteredProducts(filtered);
  };

  const extractPrice = (priceStr?: string): number => {
    if (!priceStr) return 0;
    const match = priceStr.match(/[\d,]+/);
    return match ? parseInt(match[0].replace(/,/g, '')) : 0;
  };

  const extractColors = (title: string): string[] => {
    const colors = ['red', 'blue', 'green', 'yellow', 'black', 'white', 'pink', 'purple', 'orange', 'brown', 'gray', 'navy', 'beige'];
    return colors.filter(color => title.toLowerCase().includes(color));
  };

  const extractSizes = (title: string): string[] => {
    const sizes = ['xs', 's', 'm', 'l', 'xl', 'xxl', 'small', 'medium', 'large'];
    return sizes.filter(size => title.toLowerCase().includes(size));
  };

  const extractBrand = (title: string): string => {
    // Simple brand extraction - could be improved
    const words = title.split(' ');
    return words[0] || '';
  };

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      minPrice: undefined,
      maxPrice: undefined,
      colors: [],
      sizes: [],
      brands: [],
      sortBy: 'date',
      sortOrder: 'desc',
    });
  };

  const handleWishlistUpdate = () => {
    // Refresh wishlist if needed
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <Header title="Search Results" showBack />
        <div className="max-w-3xl mx-auto px-6 py-8">
          <div className="animate-pulse space-y-6">
            <div className="card">
              <div className="h-6 bg-neutral-200 rounded w-1/3 mb-4"></div>
              <div className="h-4 bg-neutral-200 rounded w-1/2"></div>
            </div>
            <ProductGrid products={[]} loading={true} />
          </div>
        </div>
      </div>
    );
  }

  if (!searchResults) {
    return null;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header title="Search Results" showBack />
      
      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {/* Search Details Card */}
        <div className="card">
          <h2 className="text-xl font-semibold text-neutral-900 mb-4">Search Details</h2>
          <div className="space-y-2">
            <p className="text-neutral-600">
              <span className="font-medium">Query:</span> {searchResults.query}
            </p>
            <p className="text-neutral-600">
              <span className="font-medium">Platform:</span> {searchResults.platform}
            </p>
            <p className="text-neutral-600">
              <span className="font-medium">Results:</span> {filteredProducts.length} products
            </p>
          </div>
        </div>

        {/* Filters and Results Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-xl transition-colors duration-200"
            >
              <Filter className="w-4 h-4" />
              <span className="font-medium">Filters</span>
            </button>
            
            {/* Sort */}
            <select
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split('-');
                handleFilterChange('sortBy', sortBy);
                handleFilterChange('sortOrder', sortOrder);
              }}
              className="px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          {Object.values(filters).some(v => v !== undefined && v !== 'date' && v !== 'desc' && (Array.isArray(v) ? v.length > 0 : true)) && (
            <button
              onClick={clearFilters}
              className="text-sm text-primary-700 hover:text-primary-900 font-medium"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="card">
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Filters</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Price Range */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Price Range
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minPrice || ''}
                    onChange={(e) => handleFilterChange('minPrice', e.target.value ? Number(e.target.value) : undefined)}
                    className="flex-1 px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxPrice || ''}
                    onChange={(e) => handleFilterChange('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
                    className="flex-1 px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              {/* Colors */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Colors
                </label>
                <div className="flex flex-wrap gap-2">
                  {['red', 'blue', 'green', 'black', 'white', 'pink'].map(color => (
                    <button
                      key={color}
                      onClick={() => {
                        const currentColors = filters.colors || [];
                        const newColors = currentColors.includes(color)
                          ? currentColors.filter(c => c !== color)
                          : [...currentColors, color];
                        handleFilterChange('colors', newColors);
                      }}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-colors duration-200 ${
                        (filters.colors || []).includes(color)
                          ? 'bg-primary-950 text-white'
                          : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sizes */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Sizes
                </label>
                <div className="flex flex-wrap gap-2">
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(size => (
                    <button
                      key={size}
                      onClick={() => {
                        const currentSizes = filters.sizes || [];
                        const newSizes = currentSizes.includes(size)
                          ? currentSizes.filter(s => s !== size)
                          : [...currentSizes, size];
                        handleFilterChange('sizes', newSizes);
                      }}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-colors duration-200 ${
                        (filters.sizes || []).includes(size)
                          ? 'bg-primary-950 text-white'
                          : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Brands */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Brands
                </label>
                <input
                  type="text"
                  placeholder="Enter brand names (comma separated)"
                  value={(filters.brands || []).join(', ')}
                  onChange={(e) => {
                    const brands = e.target.value.split(',').map(b => b.trim()).filter(b => b);
                    handleFilterChange('brands', brands);
                  }}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        <ProductGrid 
          products={filteredProducts} 
          onProductSave={handleWishlistUpdate}
        />
      </main>
    </div>
  );
}
