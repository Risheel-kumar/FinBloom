
export interface User {
  name: string;
  email: string;
  joinDate: string;
  avatar: string;
}

export interface Source {
  uri: string;
  title: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: string;
  sources?: Source[];
}

export interface ChatThread {
  id:string;
  title: string;
  lastMessage: string;
  timestamp: string;
}

// New types for stock data
export interface PortfolioSummary {
  totalValue: number;
  todaysGainLoss: number;
  todaysGainLossPercent: number;
  watchlistUp: number;
  watchlistDown: number;
}

export interface PortfolioHistoryPoint {
  name: string; // e.g., 'Jan 23' or '10:00 AM'
  value: number;
  fullDate?: string; // e.g., 'January 23, 2024'
}

export interface WatchlistItem {
  ticker: string;
  name: string;
  price: number;
  change: number; // This is a percentage change
}

export interface NewsArticle {
  id: string;
  title: string;
  source: string;
  timestamp: string;
  imageUrl: string;
  url: string;
}

export interface PriceAlert {
  ticker: string;
  target: number;
  condition: 'above' | 'below';
  createdAt: number;
}

export interface PortfolioAllocation {
  name: string; // Sector name
  value: number; // Value in this sector
  color: string; // Hex color for the chart slice
}

// Type for chat grounding sources
export type GroundingSource = 'googleSearch' | 'googleMaps';