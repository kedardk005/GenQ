export interface User {
  _id: string;
  email: string;
  name?: string;
}

export interface Product {
  title: string;
  price?: string;
  link?: string;
  source?: string;
  thumbnail?: string;
}

export interface WishlistItem {
  _id: string;
  title: string;
  price?: string;
  link?: string;
  image?: string;
  source?: string;
  createdAt?: string;
}

export interface Ootd {
  _id: string;
  caption: string;
  imageUrl: string;
  colors?: string[];
  styleTags?: string[];
  createdAt?: string;
}

export interface SearchResponse {
  query: string;
  products: Product[];
  platform: string;
}

export interface TrendingResponse {
  platform: string;
  items: Product[];
}

export interface ConfigResponse {
  googleClientId: string;
}

export type Platform = 'google_shopping' | 'myntra' | 'amazon' | 'flipkart';

export interface SearchFilters {
  minPrice?: number;
  maxPrice?: number;
  colors?: string[];
  sizes?: string[];
  brands?: string[];
  sortBy?: 'price' | 'date';
  sortOrder?: 'asc' | 'desc';
}
