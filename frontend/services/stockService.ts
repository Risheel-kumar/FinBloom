import { PortfolioSummary, PortfolioHistoryPoint, WatchlistItem, NewsArticle, PortfolioAllocation } from '../types';

// --- MOCK DATA GENERATION ---
// This section simulates a real-time backend API.

const USD_TO_INR = 83;

const initialWatchlist: WatchlistItem[] = [
    { ticker: "AAPL", name: "Apple Inc.", price: 172.45 * USD_TO_INR, change: 1.23 },
    { ticker: "TSLA", name: "Tesla, Inc.", price: 198.76 * USD_TO_INR, change: -0.54 },
    { ticker: "GOOGL", name: "Alphabet Inc.", price: 135.60 * USD_TO_INR, change: 0.88 },
    { ticker: "MSFT", name: "Microsoft Corp.", price: 330.11 * USD_TO_INR, change: 0.15 },
];

let portfolioValue = 125863.21 * USD_TO_INR;
let watchlistData: WatchlistItem[] = [...initialWatchlist];

// Simulate live data fluctuations
setInterval(() => {
    // Update portfolio value
    const portfolioChange = (Math.random() - 0.49) * 500 * USD_TO_INR;
    portfolioValue += portfolioChange;

    // Update watchlist items
    watchlistData = watchlistData.map(stock => {
        const priceFluctuation = (Math.random() - 0.49) * 0.5 * USD_TO_INR / 2; // Adjusted for INR scale
        const changeFluctuation = (Math.random() - 0.5) * 0.1;
        return {
            ...stock,
            price: Math.max(0, stock.price + priceFluctuation),
            change: stock.change + changeFluctuation,
        };
    });
}, 2000);


// --- API-LIKE SERVICE FUNCTIONS ---

/**
 * Simulates fetching a summary of the user's portfolio.
 */
export const getPortfolioSummary = async (): Promise<PortfolioSummary> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));

    const todaysGainLoss = (portfolioValue / 100) * (Math.random() * 2 - 1); // Random gain/loss between -1% and 1%
    const todaysGainLossPercent = (todaysGainLoss / portfolioValue) * 100;
    const watchlistUp = watchlistData.filter(s => s.change >= 0).length;
    const watchlistDown = watchlistData.length - watchlistUp;

    return {
        totalValue: portfolioValue,
        todaysGainLoss,
        todaysGainLossPercent,
        watchlistUp,
        watchlistDown,
    };
};


/**
 * Simulates fetching historical data for the portfolio chart.
 */
export const getPortfolioHistory = async (timeRange: '1D' | '1W' | '1M' | '1Y'): Promise<PortfolioHistoryPoint[]> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let points = 0;
    let period: 'hour' | 'day' | 'month' = 'month';

    switch (timeRange) {
        case '1D':
            points = 8;
            period = 'hour';
            break;
        case '1W':
            points = 7;
            period = 'day';
            break;
        case '1M':
            points = 30;
            period = 'day';
            break;
        case '1Y':
        default:
            points = 12;
            period = 'month';
            break;
    }
    
    // Helper to generate dynamic mock data
    let data = [];
    let value = portfolioValue;
    const now = new Date();
    for (let i = points - 1; i >= 0; i--) {
        value -= Math.random() * 600 * USD_TO_INR - (300 * USD_TO_INR);
        value = Math.max(value, 100000 * USD_TO_INR); // ensure value doesn't drop too low
        let name;
        let fullDate;
        if (period === 'hour') {
            const date = new Date(now.getTime() - i * 60 * 60 * 1000);
            name = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            fullDate = date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
        } else if (period === 'day') {
            const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
            name = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
            fullDate = date.toLocaleDateString([], { dateStyle: 'long' });
        } else {
             const date = new Date(now.getFullYear(), now.getMonth() - i, now.getDate());
             name = date.toLocaleDateString([], { month: 'short', year: '2-digit' });
             fullDate = date.toLocaleDateString([], { dateStyle: 'long' });
        }
        data.push({ name, value: parseFloat(value.toFixed(2)), fullDate });
    }
    // Make the last point the current portfolio value for continuity
    data[data.length - 1].value = parseFloat(portfolioValue.toFixed(2));
    
    return data;
};


/**
 * Simulates fetching the latest data for the watchlist.
 */
export const getWatchlistData = async (): Promise<WatchlistItem[]> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 200));
    // Return a copy of the current in-memory data
    return [...watchlistData];
};

// MOCK NEWS DATA
const mockNews: NewsArticle[] = [
    {
        id: '1',
        title: "Tech Giants Rally on Positive AI Outlook, Nasdaq Hits Record High",
        source: "Reuters",
        timestamp: "25 mins ago",
        imageUrl: "https://picsum.photos/seed/news1/400/200",
        url: "#"
    },
    {
        id: '2',
        title: "Federal Reserve Holds Interest Rates Steady, Cites 'Moderate' Economic Growth",
        source: "Bloomberg",
        timestamp: "1 hour ago",
        imageUrl: "https://picsum.photos/seed/news2/400/200",
        url: "#"
    },
    {
        id: '3',
        title: "EV Market Faces Headwinds as Competition Heats Up and Subsidies Wane",
        source: "The Wall Street Journal",
        timestamp: "3 hours ago",
        imageUrl: "https://picsum.photos/seed/news3/400/200",
        url: "#"
    },
    {
        id: '4',
        title: "India's Services PMI Expands for the 15th Consecutive Month",
        source: "Economic Times",
        timestamp: "5 hours ago",
        imageUrl: "https://picsum.photos/seed/news4/400/200",
        url: "#"
    },
];

/**
 * Simulates fetching the latest financial news.
 */
export const getFinancialNews = async (): Promise<NewsArticle[]> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 600));
    return mockNews;
};

/**
 * Simulates fetching the portfolio's asset allocation.
 */
export const getPortfolioAllocation = async (): Promise<PortfolioAllocation[]> => {
    await new Promise(resolve => setTimeout(resolve, 450)); // Simulate delay
    return [
        { name: 'Technology', value: 45000 * USD_TO_INR, color: '#00c853' }, // emerald-green
        { name: 'Healthcare', value: 30000 * USD_TO_INR, color: '#1de9b6' }, // A lighter teal
        { name: 'Finance', value: 25000 * USD_TO_INR, color: '#64ffda' }, // A very light teal
        { name: 'Consumer Goods', value: 18000 * USD_TO_INR, color: '#00bfa5' }, // Darker teal
        { name: 'Energy', value: 12000 * USD_TO_INR, color: '#00897b' }, // Darkest teal
    ].sort((a, b) => b.value - a.value);
};