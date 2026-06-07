import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, TooltipProps, Brush } from 'recharts';
import Card from '../ui/Card';
import { PortfolioHistoryPoint } from '../../types';

type TimeRange = '1D' | '1W' | '1M' | '1Y';
const timeRanges: TimeRange[] = ['1D', '1W', '1M', '1Y'];

interface PortfolioChartProps {
    data: PortfolioHistoryPoint[];
    onTimeRangeChange: (range: TimeRange) => void;
    isLoading: boolean;
}

const formatInr = (value: number) => {
    if (value >= 10000000) {
        return `₹${(value / 10000000).toFixed(2)}Cr`;
    }
    if (value >= 100000) {
        return `₹${(value / 100000).toFixed(2)}L`;
    }
    if (value >= 1000) {
        return `₹${(value / 1000).toFixed(1)}k`;
    }
    return `₹${value}`;
};


// Custom Tooltip Component for better styling and information
const CustomTooltip: React.FC<TooltipProps<number, string>> = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload as PortfolioHistoryPoint & { change?: number; changePercent?: number; };
        const value = payload[0].value as number;
        
        return (
            <div className="bg-navy-dark/80 backdrop-blur-sm p-3 rounded-lg border border-emerald-green text-brand-white shadow-lg animate-fade-in">
                <p className="label text-sm text-slate-light">{data.fullDate || data.name}</p>
                <p className="intro font-bold text-lg">{`₹${value.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`}</p>
                {data.change !== undefined && data.changePercent !== undefined && (
                    <p className={`text-sm font-semibold ${data.change >= 0 ? 'text-emerald-green' : 'text-red-500'}`}>
                        {`${data.change >= 0 ? '+' : ''}₹${Math.abs(data.change).toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})} (${data.change >= 0 ? '+' : ''}${data.changePercent.toFixed(2)}%)`}
                    </p>
                )}
            </div>
        );
    }
    return null;
};

const PortfolioChart: React.FC<PortfolioChartProps> = ({ data, onTimeRangeChange, isLoading }) => {
    const [activeTimeRange, setActiveTimeRange] = useState<TimeRange>('1Y');
    
    // Process data to include change values for the tooltip
    const processedData = useMemo(() => {
        if (!data || data.length === 0) return [];
        return data.map((point, index) => {
            if (index === 0) return { ...point }; // No change info for the first point
            const prevValue = data[index - 1].value;
            const change = point.value - prevValue;
            const changePercent = prevValue === 0 ? 0 : (change / prevValue) * 100;
            return { ...point, change, changePercent };
        });
    }, [data]);

    const handleTimeRangeChange = (range: TimeRange) => {
        setActiveTimeRange(range);
        onTimeRangeChange(range);
    };

    return (
        <Card className="h-96 flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-slate-dark dark:text-brand-white">Portfolio Growth</h3>
                <div className="flex space-x-1 bg-gray-200 dark:bg-navy-dark p-1 rounded-lg">
                    {timeRanges.map((range) => (
                        <button
                            key={range}
                            onClick={() => handleTimeRangeChange(range)}
                            className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors duration-200 ${
                                activeTimeRange === range
                                    ? 'bg-emerald-green text-white shadow-md'
                                    : 'text-slate-dark dark:text-slate-light hover:bg-gray-300 dark:hover:bg-navy-light'
                            }`}
                        >
                            {range}
                        </button>
                    ))}
                </div>
            </div>
            <div className="flex-grow">
                {isLoading ? (
                    <div className="flex items-center justify-center h-full text-slate-dark dark:text-slate-light">
                        Loading chart data...
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={processedData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <defs>
                                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#00c853" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#00c853" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(136, 146, 176, 0.2)" />
                            <XAxis dataKey="name" stroke="#8892b0" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#8892b0" fontSize={12} tickLine={false} axisLine={false} tickFormatter={formatInr} />
                            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#00c853', strokeWidth: 1, strokeDasharray: '3 3' }} />
                            <Area type="monotone" dataKey="value" stroke="#00c853" strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
                            <Brush dataKey="name" height={30} stroke="#00c853" fill="rgba(17, 34, 64, 0.5)" />
                        </AreaChart>
                    </ResponsiveContainer>
                )}
            </div>
        </Card>
    );
};

export default PortfolioChart;