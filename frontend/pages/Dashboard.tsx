import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/ui/Card';
import PortfolioChart from '../components/dashboard/PortfolioChart';
import PortfolioAllocationChart from '../components/dashboard/PortfolioAllocationChart';
import NewsFeed from '../components/dashboard/NewsFeed';
import { getPortfolioSummary, getPortfolioHistory, getWatchlistData, getFinancialNews, getPortfolioAllocation } from '../services/stockService';
import { PortfolioSummary, PortfolioHistoryPoint, WatchlistItem as WatchlistItemData, NewsArticle, PriceAlert, PortfolioAllocation } from '../types';
import * as alertService from '../services/alertService';
import AlertManager from '../components/dashboard/AlertManager';
import Toast from '../components/ui/Toast';
import { ICONS } from '../constants';

const StatCard: React.FC<{ title: string; value: string; change: string; changeType: 'positive' | 'negative' }> = ({ title, value, change, changeType }) => (
  <Card>
    <h4 className="text-sm font-medium text-slate-dark dark:text-slate-light mb-1">{title}</h4>
    <p className="text-2xl font-bold text-slate-dark dark:text-brand-white">{value}</p>
    <p className={`text-sm font-semibold ${changeType === 'positive' ? 'text-emerald-green' : 'text-red-500'}`}>{change}</p>
  </Card>
);

const WatchlistItem: React.FC<{ item: WatchlistItemData; hasAlert: boolean; onSetAlert: () => void; }> = ({ item, hasAlert, onSetAlert }) => {
    const { ticker, name, price, change } = item;
    const changeType = change >= 0 ? 'positive' : 'negative';
    const changeSymbol = change >= 0 ? '+' : '';
    
    return (
        <div className="flex justify-between items-center py-3 border-b border-gray-200 dark:border-gray-700 last:border-b-0">
            <div>
                <p className="font-bold text-slate-dark dark:text-brand-white">{ticker}</p>
                <p className="text-sm text-slate-dark dark:text-slate-light">{name}</p>
            </div>
            <div className="flex items-center gap-4">
                <div className="text-right">
                    <p className="font-semibold text-slate-dark dark:text-brand-white">₹{price.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
                    <p className={`text-sm ${changeType === 'positive' ? 'text-emerald-green' : 'text-red-500'}`}>
                        {changeSymbol}{change.toFixed(2)}%
                    </p>
                </div>
                <button
                    onClick={onSetAlert}
                    title={hasAlert ? "Edit or Remove Alert" : "Set Price Alert"}
                    className={`p-2 rounded-full transition-colors duration-200 ${hasAlert ? 'text-emerald-green bg-emerald-green/10 hover:bg-emerald-green/20' : 'text-slate-dark dark:text-slate-light hover:bg-gray-200 dark:hover:bg-navy-dark'}`}
                    aria-label={`Price alert for ${ticker}`}
                >
                    {hasAlert ? ICONS.bellActive : ICONS.bell}
                </button>
            </div>
        </div>
    );
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [history, setHistory] = useState<PortfolioHistoryPoint[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItemData[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [allocation, setAllocation] = useState<PortfolioAllocation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isChartLoading, setIsChartLoading] = useState(true);
  const [isNewsLoading, setIsNewsLoading] = useState(true);

  // States for alerts
  const [alerts, setAlerts] = useState<Record<string, PriceAlert>>({});
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [selectedStockForAlert, setSelectedStockForAlert] = useState<WatchlistItemData | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const fetchChartData = useCallback(async (range: '1D' | '1W' | '1M' | '1Y') => {
    setIsChartLoading(true);
    try {
        const historyData = await getPortfolioHistory(range);
        setHistory(historyData);
    } catch (error) {
        console.error("Failed to fetch portfolio history:", error);
    } finally {
        setIsChartLoading(false);
    }
  }, []);
  
  // Initial data load
  useEffect(() => {
    const loadDashboardData = async () => {
        setIsLoading(true);
        setIsNewsLoading(true);
        try {
            const [summaryData, watchlistData, newsData, allocationData] = await Promise.all([
                getPortfolioSummary(),
                getWatchlistData(),
                getFinancialNews(),
                getPortfolioAllocation(),
            ]);
            setSummary(summaryData);
            setWatchlist(watchlistData);
            setNews(newsData);
            setAllocation(allocationData);
            setAlerts(alertService.getAlerts());
            await fetchChartData('1Y'); // Fetch default chart data
        } catch (error) {
            console.error("Failed to load initial dashboard data:", error);
        } finally {
            setIsLoading(false);
            setIsNewsLoading(false);
        }
    };
    loadDashboardData();
  }, [fetchChartData]);

  // Polling for live updates
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const [summaryData, watchlistData] = await Promise.all([
          getPortfolioSummary(),
          getWatchlistData(),
        ]);
        setSummary(summaryData);
        setWatchlist(watchlistData);

        // Check for triggered alerts
        setAlerts(currentAlerts => {
          const { triggered, remaining } = alertService.checkAlerts(watchlistData, currentAlerts);

          if (triggered.length > 0) {
            const alert = triggered[0]; // Show toast for the first one for simplicity
            const conditionText = alert.condition === 'above' ? 'rose above' : 'dropped below';
            const targetPriceFormatted = `₹${alert.target.toLocaleString('en-IN')}`;
            setToast({ message: `${alert.ticker} ${conditionText} ${targetPriceFormatted}!`, type: 'success' });
            return remaining;
          }
          return currentAlerts; // No change
        });

      } catch (error) {
        console.error("Failed to poll for live data:", error);
      }
    }, 3000); // Refresh every 3 seconds

    return () => clearInterval(interval);
  }, []);

  // Alert modal handlers
  const handleOpenAlertModal = (stock: WatchlistItemData) => {
    setSelectedStockForAlert(stock);
    setIsAlertModalOpen(true);
  };

  const handleCloseAlertModal = () => {
    setIsAlertModalOpen(false);
    setSelectedStockForAlert(null);
  };

  const handleSetAlert = (alert: PriceAlert) => {
    alertService.setAlert(alert);
    setAlerts(alertService.getAlerts());
    handleCloseAlertModal();
    setToast({ message: `Alert set for ${alert.ticker}.`, type: 'success' });
  };

  const handleRemoveAlert = (ticker: string) => {
    alertService.removeAlert(ticker);
    setAlerts(alertService.getAlerts());
    handleCloseAlertModal();
    setToast({ message: `Alert for ${ticker} removed.`, type: 'success' });
  };


  if (isLoading) {
    return (
        <div className="flex items-center justify-center h-full">
            <p className="text-xl text-slate-dark dark:text-slate-light">Loading your financial dashboard...</p>
        </div>
    );
  }

  const gainLossType = (summary?.todaysGainLoss ?? 0) >= 0 ? 'positive' : 'negative';

  return (
    <>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <AlertManager
        isOpen={isAlertModalOpen}
        onClose={handleCloseAlertModal}
        stock={selectedStockForAlert}
        existingAlert={selectedStockForAlert ? alerts[selectedStockForAlert.ticker] : null}
        onSetAlert={handleSetAlert}
        onRemoveAlert={handleRemoveAlert}
      />
      <div className="space-y-8 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-slate-dark dark:text-brand-white">
            Welcome back, {user?.name.split(' ')[0]}!
          </h1>
          <p className="text-slate-dark dark:text-slate-light mt-1">
            Here's your financial summary for today.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Portfolio Value" value={`₹${summary?.totalValue.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2}) || '0.00'}`} change={`${gainLossType === 'positive' ? '+' : ''}${summary?.todaysGainLossPercent.toFixed(2) || '0.00'}%`} changeType={gainLossType} />
          <StatCard title="Today's Gain/Loss" value={`${gainLossType === 'positive' ? '+' : '-'}₹${Math.abs(summary?.todaysGainLoss ?? 0).toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`} change={`${gainLossType === 'positive' ? '+' : ''}${summary?.todaysGainLossPercent.toFixed(2) || '0.00'}%`} changeType={gainLossType} />
          <StatCard title="Watchlist Movers" value={`${summary?.watchlistUp || 0} UP`} change={`${summary?.watchlistDown || 0} DOWN`} changeType="positive" />
          <StatCard title="Recent Insights" value="5 New" change="View now" changeType="positive" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
              <PortfolioChart data={history} onTimeRangeChange={fetchChartData} isLoading={isChartLoading} />
          </div>
          <div className="space-y-8">
            <Card title="Watchlist">
              {watchlist.length > 0 ? (
                  watchlist.map(item => <WatchlistItem key={item.ticker} item={item} hasAlert={!!alerts[item.ticker]} onSetAlert={() => handleOpenAlertModal(item)} />)
              ) : (
                  <p className="text-slate-dark dark:text-slate-light">Your watchlist is empty.</p>
              )}
            </Card>
            <PortfolioAllocationChart data={allocation} totalValue={summary?.totalValue} />
          </div>
        </div>
        
        <div>
          <NewsFeed articles={news} isLoading={isNewsLoading} />
        </div>

      </div>
    </>
  );
};

export default Dashboard;