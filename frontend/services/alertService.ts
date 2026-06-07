import { PriceAlert, WatchlistItem } from '../types';

const ALERTS_STORAGE_KEY = 'finbloom_price_alerts';

// Type guard to ensure we are dealing with a valid alerts object
const isPriceAlerts = (obj: any): obj is Record<string, PriceAlert> => {
    if (typeof obj !== 'object' || obj === null) return false;
    return Object.values(obj).every(alert =>
        typeof (alert as PriceAlert).ticker === 'string' &&
        typeof (alert as PriceAlert).target === 'number' &&
        ['above', 'below'].includes((alert as PriceAlert).condition) &&
        typeof (alert as PriceAlert).createdAt === 'number'
    );
}

export const getAlerts = (): Record<string, PriceAlert> => {
    try {
        const storedAlerts = localStorage.getItem(ALERTS_STORAGE_KEY);
        if (!storedAlerts) return {};
        const parsed = JSON.parse(storedAlerts);
        return isPriceAlerts(parsed) ? parsed : {};
    } catch (error) {
        console.error("Failed to parse alerts from localStorage", error);
        return {};
    }
};

const saveAlerts = (alerts: Record<string, PriceAlert>): void => {
    try {
        localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(alerts));
    } catch (error) {
        console.error("Failed to save alerts to localStorage", error);
    }
};

export const setAlert = (alert: PriceAlert): void => {
    const allAlerts = getAlerts();
    allAlerts[alert.ticker] = alert;
    saveAlerts(allAlerts);
};

export const removeAlert = (ticker: string): void => {
    const allAlerts = getAlerts();
    delete allAlerts[ticker];
    saveAlerts(allAlerts);
};

export const checkAlerts = (watchlist: WatchlistItem[], alerts: Record<string, PriceAlert>): { triggered: PriceAlert[], remaining: Record<string, PriceAlert> } => {
    const triggered: PriceAlert[] = [];
    const remaining = { ...alerts };

    for (const stock of watchlist) {
        const alert = remaining[stock.ticker];
        if (!alert) continue;
        
        const price = stock.price;
        const target = alert.target;

        let isTriggered = false;
        if (alert.condition === 'above' && price > target) {
            isTriggered = true;
        } else if (alert.condition === 'below' && price < target) {
            isTriggered = true;
        }

        if (isTriggered) {
            triggered.push(alert);
            delete remaining[stock.ticker];
        }
    }
    
    // If any alerts were triggered, update localStorage with the remaining ones
    if (triggered.length > 0) {
        saveAlerts(remaining);
    }

    return { triggered, remaining };
};
