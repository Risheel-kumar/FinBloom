import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { WatchlistItem, PriceAlert } from '../../types';

interface AlertManagerProps {
  isOpen: boolean;
  onClose: () => void;
  stock: WatchlistItem | null;
  existingAlert: PriceAlert | null;
  onSetAlert: (alert: PriceAlert) => void;
  onRemoveAlert: (ticker: string) => void;
}

const AlertManager: React.FC<AlertManagerProps> = ({
  isOpen,
  onClose,
  stock,
  existingAlert,
  onSetAlert,
  onRemoveAlert,
}) => {
  const [targetPrice, setTargetPrice] = useState('');
  const [condition, setCondition] = useState<'above' | 'below'>('above');
  const [error, setError] = useState('');

  useEffect(() => {
    if (stock) {
      if (existingAlert) {
        setTargetPrice(existingAlert.target.toString());
        setCondition(existingAlert.condition);
      } else {
        // Reset form when opening for a new alert
        setTargetPrice('');
        setCondition(stock.price > 1000 ? 'below' : 'above'); // Sensible default
      }
      setError('');
    }
  }, [stock, existingAlert, isOpen]);

  const handleSetAlert = () => {
    if (!stock) return;
    const target = parseFloat(targetPrice);
    if (isNaN(target) || target <= 0) {
      setError('Please enter a valid, positive price.');
      return;
    }
    setError('');
    onSetAlert({
      ticker: stock.ticker,
      target,
      condition,
      createdAt: Date.now(),
    });
  };

  const handleRemoveAlert = () => {
    if (stock) {
      onRemoveAlert(stock.ticker);
    }
  };
  
  const currentPriceFormatted = stock ? `₹${stock.price.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}` : '';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Set Alert for ${stock?.ticker || ''}`}
    >
      <div className="space-y-6">
        <p className="text-slate-dark dark:text-slate-light">
          Current Price: <span className="font-bold text-slate-dark dark:text-brand-white">{currentPriceFormatted}</span>
        </p>

        <div>
          <p className="block text-sm font-medium text-slate-dark dark:text-slate-light mb-2">Notify me when price is:</p>
          <div className="flex rounded-lg bg-gray-200 dark:bg-navy-dark p-1">
            <button
              onClick={() => setCondition('above')}
              className={`w-full py-2 text-sm font-semibold rounded-md transition-colors duration-200 ${condition === 'above' ? 'bg-emerald-green text-white shadow' : 'text-slate-dark dark:text-slate-light'}`}
            >
              Above
            </button>
            <button
              onClick={() => setCondition('below')}
              className={`w-full py-2 text-sm font-semibold rounded-md transition-colors duration-200 ${condition === 'below' ? 'bg-red-500 text-white shadow' : 'text-slate-dark dark:text-slate-light'}`}
            >
              Below
            </button>
          </div>
        </div>

        <Input
          id="target-price"
          label="Target Price (₹)"
          type="number"
          placeholder="e.g., 15000.00"
          value={targetPrice}
          onChange={(e) => setTargetPrice(e.target.value)}
          error={error}
          min="0.01"
          step="0.01"
        />

        <div className="flex flex-col sm:flex-row gap-2">
          <Button onClick={handleSetAlert} className="w-full">
            {existingAlert ? 'Update Alert' : 'Set Alert'}
          </Button>
          {existingAlert && (
            <Button variant="danger" onClick={handleRemoveAlert} className="w-full">
              Remove Alert
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default AlertManager;
