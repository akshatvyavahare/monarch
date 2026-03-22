import React from 'react';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  BarChart, Bar
} from 'recharts';
import Section from './Section.jsx';

const COLORS = ['#f5a623','#60a5fa','#4ade80','#a78bfa','#f87171','#fbbf24'];

const TIP = {
  contentStyle: { background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 8, fontFamily: "'DM Mono',monospace", fontSize: 12, color: 'var(--text1)' },
  itemStyle: { color: 'var(--text1)' },
  labelStyle: { color: 'var(--text2)' }
};

const TICK = { fontFamily: "'DM Mono',monospace", fontSize: 10, fill: 'var(--text3)' };

export function MarketShareChart({ data }) {
  if (!data || data.length === 0) return null;
  const total = data.reduce((s, d) => s + (d.value || 0), 0);
  if (total === 0) return null;
  return (
    <Section title="Market Share" accent="var(--accent)" subtitle="Estimated distribution">
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px 8px' }}>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={65} outerRadius={105} paddingAngle={3} dataKey="value">
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />)}
            </Pie>
            <Tooltip {...TIP} formatter={v => [`${v}%`, 'Est. Share']} />
            <Legend wrapperStyle={{ fontFamily: "'DM Mono',monospace", fontSize: 11, color: 'var(--text2)' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Section>
  );
}

export function StockChart({ data, ticker, currency = 'USD' }) {
  if (!data || data.length < 2) return null;
  const first = data[0]?.price, last = data[data.length-1]?.price;
  const change = first ? ((last - first) / first * 100).toFixed(1) : null;
  const isUp = change >= 0;
  const lineColor = isUp ? '#4ade80' : '#f87171';
  return (
    <Section title={`Stock Price${ticker ? ` — ${ticker}` : ''}`} accent="var(--blue)" subtitle="6-month history">
      {change !== null && (
        <div style={{ marginBottom: 12 }}>
          <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 12, color: lineColor, background: `${lineColor}15`, border: `1px solid ${lineColor}30`, padding: '4px 10px', borderRadius: 6 }}>
            {isUp ? '▲' : '▼'} {Math.abs(change)}% over 6 months
          </span>
        </div>
      )}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px 8px' }}>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="date" tickFormatter={d => d.slice(5)} tick={TICK} axisLine={false} tickLine={false} />
            <YAxis domain={['auto','auto']} tick={TICK} tickFormatter={v => `$${v.toFixed(0)}`} axisLine={false} tickLine={false} width={52} />
            <Tooltip {...TIP} formatter={v => [`$${v}`, 'Price']} />
            <Line type="monotone" dataKey="price" stroke={lineColor} strokeWidth={2} dot={false} activeDot={{ r: 4, fill: lineColor }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Section>
  );
}

export function RevenueChart({ data }) {
  if (!data || data.length < 2) return null;
  const formatted = data.map(d => ({ ...d, revenueB: d.revenue ? +(d.revenue/1e9).toFixed(2) : 0, netIncomeB: d.netIncome ? +(d.netIncome/1e9).toFixed(2) : 0 }));
  return (
    <Section title="Revenue Trend" accent="var(--green)" subtitle="Historical revenue vs net income ($B)">
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px 8px' }}>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={formatted} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="year" tick={TICK} axisLine={false} tickLine={false} />
            <YAxis tick={TICK} tickFormatter={v => `$${v}B`} axisLine={false} tickLine={false} width={52} />
            <Tooltip {...TIP} formatter={v => [`$${v}B`]} />
            <Legend wrapperStyle={{ fontFamily: "'DM Mono',monospace", fontSize: 11, color: 'var(--text2)' }} />
            <Bar dataKey="revenueB" name="Revenue" fill="#60a5fa" radius={[3,3,0,0]} />
            <Bar dataKey="netIncomeB" name="Net Income" fill="#4ade80" radius={[3,3,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Section>
  );
}

export function CompetitorChart({ data, companyName }) {
  if (!data || data.length === 0) return null;
  const chartData = data.filter(d => d.marketCap).map(d => ({ name: d.name.length > 13 ? d.name.slice(0,13)+'…' : d.name, marketCap: +(d.marketCap/1e9).toFixed(1), type: d.type }));
  if (chartData.length < 2) return null;
  return (
    <Section title="Competitor Comparison" accent="var(--purple)" subtitle="Est. market cap ($B)">
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px 8px' }}>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
            <XAxis type="number" tick={TICK} tickFormatter={v => `$${v}B`} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="name" width={90} tick={{ ...TICK, fill: 'var(--text2)' }} axisLine={false} tickLine={false} />
            <Tooltip {...TIP} formatter={v => [`$${v}B`, 'Market Cap']} />
            <Bar dataKey="marketCap" name="Market Cap" radius={[0,3,3,0]}>
              {chartData.map((e, i) => <Cell key={i} fill={e.type === 'subject' ? '#f5a623' : 'rgba(96,165,250,0.55)'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Section>
  );
}
