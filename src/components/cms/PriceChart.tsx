import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { PriceHistory, Product } from '../../types';

interface PriceChartProps {
  history: PriceHistory[];
  products: Product[];
  selectedProductId: string;
  currencySymbol: string;
}

export const PriceChart: React.FC<PriceChartProps> = ({
  history,
  products,
  selectedProductId,
  currencySymbol,
}) => {
  // Format chart data sorted chronologically
  const chartData = useMemo(() => {
    const relevant =
      selectedProductId === 'ALL'
        ? history
        : history.filter((h) => h.product_id === selectedProductId);

    // Sort ascending by date
    const sorted = [...relevant].sort(
      (a, b) => new Date(a.changed_at).getTime() - new Date(b.changed_at).getTime()
    );

    return sorted.map((item) => {
      const dateObj = new Date(item.changed_at);
      const dateLabel = dateObj.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });

      return {
        date: dateLabel,
        fullDate: dateObj.toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        productName: item.product_name || 'Curry Product',
        oldPrice: item.old_price,
        price: item.new_price,
        reason: item.change_reason,
      };
    });
  }, [history, selectedProductId]);

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-neutral-500 text-xs">
        <p>No price change history recorded for this selection yet.</p>
        <p className="text-[11px] text-neutral-600 mt-1">
          Use the "Record Price Change" button above to log price adjustments.
        </p>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-neutral-900 border border-neutral-700 p-3 rounded-xl shadow-2xl text-xs">
          <p className="font-bold text-white mb-1">{data.productName}</p>
          <p className="text-neutral-400 text-[10px] mb-2">{data.fullDate}</p>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-neutral-400">New Price:</span>
            <span className="font-black text-amber-400 text-sm">
              {currencySymbol} {data.price.toLocaleString()}
            </span>
            <span className="text-[10px] text-neutral-500 line-through">
              {currencySymbol} {data.oldPrice.toLocaleString()}
            </span>
          </div>
          <p className="text-[11px] text-neutral-300 bg-neutral-950 p-1.5 rounded border border-neutral-800 mt-1 max-w-xs">
            Reason: {data.reason}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
          <XAxis
            dataKey="date"
            stroke="#737373"
            tick={{ fill: '#a3a3a3', fontSize: 11 }}
            axisLine={{ stroke: '#404040' }}
          />
          <YAxis
            stroke="#737373"
            tick={{ fill: '#a3a3a3', fontSize: 11 }}
            axisLine={{ stroke: '#404040' }}
            tickFormatter={(val) => `${currencySymbol}${val}`}
            domain={['auto', 'auto']}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '11px', color: '#a3a3a3' }} />
          <Line
            type="monotone"
            dataKey="price"
            name="Retail Price (LKR)"
            stroke="#f59e0b"
            strokeWidth={3}
            dot={{ r: 5, fill: '#f59e0b', stroke: '#171717', strokeWidth: 2 }}
            activeDot={{ r: 7, fill: '#fbbf24', stroke: '#ffffff', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
