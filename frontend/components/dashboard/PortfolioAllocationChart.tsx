import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, TooltipProps, Legend } from 'recharts';
import Card from '../ui/Card';
import { PortfolioAllocation } from '../../types';

interface PortfolioAllocationChartProps {
    data: PortfolioAllocation[];
    totalValue?: number;
}

const CustomTooltip: React.FC<TooltipProps<number, string>> = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload as PortfolioAllocation;
        const value = payload[0].value as number;
        const percent = payload[0].percent as number * 100;
        
        return (
            <div className="bg-navy-dark/80 backdrop-blur-sm p-3 rounded-lg border border-emerald-green text-brand-white shadow-lg animate-fade-in">
                <p className="label text-sm font-bold text-slate-light">{data.name}</p>
                <p className="intro font-semibold text-lg">{`₹${value.toLocaleString('en-IN')}`}</p>
                <p className="text-sm text-emerald-green">{`${percent.toFixed(2)}% of portfolio`}</p>
            </div>
        );
    }
    return null;
};

const CustomLegend = (props: any) => {
    const { payload } = props;
    return (
        <ul className="flex flex-col space-y-2 text-sm">
            {payload.map((entry: any, index: number) => {
                const { color, value, payload } = entry;
                const { name, percent } = payload;
                return (
                    <li key={`item-${index}`} className="flex items-center justify-between">
                        <div className="flex items-center">
                            <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: color }}></span>
                            <span className="text-slate-dark dark:text-slate-light">{name}</span>
                        </div>
                        <span className="font-semibold text-slate-dark dark:text-brand-white">{(percent * 100).toFixed(1)}%</span>
                    </li>
                );
            })}
        </ul>
    );
};

const PortfolioAllocationChart: React.FC<PortfolioAllocationChartProps> = ({ data, totalValue = 0 }) => {
    return (
        <Card title="Portfolio Allocation">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div className="relative h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius="60%"
                                outerRadius="80%"
                                fill="#8884d8"
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} stroke={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-xs text-slate-dark dark:text-slate-light">Total Value</span>
                        <span className="text-lg font-bold text-slate-dark dark:text-brand-white">
                           {`₹${(totalValue / 100000).toFixed(2)}L`}
                        </span>
                    </div>
                </div>
                <div>
                   <CustomLegend payload={data.map(entry => ({
                       value: entry.name,
                       color: entry.color,
                       payload: { ...entry, percent: entry.value / totalValue }
                   }))} />
                </div>
            </div>
        </Card>
    );
};

export default PortfolioAllocationChart;