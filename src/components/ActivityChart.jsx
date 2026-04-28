import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-tc-card border border-tc-border rounded-lg px-3 py-2 shadow-xl">
        <p className="text-xs text-tc-text-dim mb-1">{label}</p>
        <p className="text-sm font-semibold text-tc-accent">{payload[0].value} txns</p>
      </div>
    );
  }
  return null;
};

export function ActivityAreaChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={160}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
        <defs>
          <linearGradient id="activityGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
        <XAxis
          dataKey="week"
          tick={{ fill: '#6B7280', fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          interval={2}
        />
        <YAxis tick={{ fill: '#6B7280', fontSize: 10 }} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="txns"
          stroke="#6366F1"
          strokeWidth={2}
          fill="url(#activityGrad)"
          dot={false}
          activeDot={{ r: 4, fill: '#6366F1', stroke: '#111827', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function ActivityBarChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={140}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
        <XAxis
          dataKey="week"
          tick={{ fill: '#6B7280', fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          interval={2}
        />
        <YAxis tick={{ fill: '#6B7280', fontSize: 10 }} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="txns" fill="#6366F1" radius={[3, 3, 0, 0]} maxBarSize={20} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ScoreBreakdownChart({ breakdown = {} }) {
  const data = [
    { name: 'Age', value: breakdown.age ?? 0, max: 20 },
    { name: 'Frequency', value: breakdown.frequency ?? 0, max: 20 },
    { name: 'Consistency', value: breakdown.consistency ?? 0, max: 20 },
    { name: 'Protocols', value: breakdown.protocols ?? 0, max: 20 },
    { name: 'Risk', value: breakdown.risk ?? 0, max: 20 },
  ];

  return (
    <div className="space-y-2.5">
      {data.map(item => (
        <div key={item.name}>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-tc-text-dim">{item.name}</span>
            <span className="text-tc-text font-medium">{item.value}<span className="text-tc-muted">/{item.max}</span></span>
          </div>
          <div className="h-1.5 bg-tc-border rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${(item.value / item.max) * 100}%`,
                background: item.value >= item.max * 0.75 ? '#10B981' : item.value >= item.max * 0.5 ? '#F59E0B' : '#EF4444',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
