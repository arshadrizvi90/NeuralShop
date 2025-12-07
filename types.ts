export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  rating: number; // 0-5
  reviewCount: number;
  tags: string[];
  description: string;
  imageSeed: number;
  brand: string;
  popularityScore: number; // 0-100 normalized
  returnRate: number; // Percentage
  url: string;
}

export interface SearchIntent {
  category: string;
  maxPrice: number | null;
  minPrice: number | null;
  features: string[];
  intentSummary: string;
  sortBy: 'relevance' | 'price_low' | 'price_high' | 'rating';
}

export interface ScoredProduct extends Product {
  neuralScore: number;
  matchReasons: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  intent?: SearchIntent; // Only for agent messages responding to a query
  recommendations?: ScoredProduct[]; // Only for agent messages
  timestamp: number;
}