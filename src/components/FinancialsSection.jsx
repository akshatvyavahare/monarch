import React from 'react';
import Section from './Section.jsx';
import MetricCard from './MetricCard.jsx';
import { formatNumber, formatPercent, formatPrice } from '../utils/format.js';

export default function FinancialsSection({ financials, stock }) {
  if (!financials) return null;
  const metrics = [
    { label: 'Market Cap',       value: formatNumber(financials.marketCap) },
    { label: 'Revenue (TTM)',     value: formatNumber(financials.revenue) },
    { label: 'Net Income',        value: formatNumber(financials.netIncome),     color: financials.netIncome > 0 ? 'var(--green)' : 'var(--red)' },
    { label: 'EBITDA',            value: formatNumber(financials.ebitda) },
    { label: 'Free Cash Flow',    value: formatNumber(financials.freeCashFlow),  color: financials.freeCashFlow > 0 ? 'var(--green)' : 'var(--red)' },
    { label: 'Gross Profit',      value: formatNumber(financials.grossProfit) },
    { label: 'P/E Ratio',         value: financials.peRatio ? `${financials.peRatio.toFixed(1)}x` : 'N/A' },
    { label: 'EPS',               value: financials.eps ? `$${financials.eps.toFixed(2)}` : 'N/A' },
    { label: 'Profit Margin',     value: formatPercent(financials.profitMargin), color: financials.profitMargin > 0.15 ? 'var(--green)' : null },
    { label: 'Operating Margin',  value: formatPercent(financials.operatingMargin) },
    { label: 'Return on Equity',  value: formatPercent(financials.returnOnEquity) },
    { label: 'Return on Assets',  value: formatPercent(financials.returnOnAssets) },
    { label: 'Revenue Growth',    value: formatPercent(financials.revenueGrowth), color: financials.revenueGrowth > 0 ? 'var(--green)' : 'var(--red)' },
    { label: 'Debt / Equity',     value: financials.debtToEquity ? `${financials.debtToEquity.toFixed(2)}x` : 'N/A' },
    { label: 'Employees',         value: financials.employees ? financials.employees.toLocaleString() : 'N/A' },
    { label: 'Currency',          value: financials.currency || 'USD' },
  ];
  return (
    <Section title="Financial Intelligence" accent="var(--blue)" subtitle="Key metrics and performance indicators">
      {financials.interpretation && (
        <div style={{ background: 'var(--blue2)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px 20px', marginBottom: 18 }}>
          <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--blue)', letterSpacing: '0.1em', marginBottom: 8 }}>AI INTERPRETATION</div>
          <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.7, fontFamily: "'Syne',sans-serif" }}>{financials.interpretation}</p>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px,1fr))', gap: 12 }}>
        {metrics.map((m, i) => <MetricCard key={i} label={m.label} value={m.value} color={m.color} />)}
      </div>
    </Section>
  );
}
