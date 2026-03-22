export function formatNumber(num, compact = true) {
  if (num === null || num === undefined || isNaN(num)) return 'N/A';
  if (!compact) return num.toLocaleString();
  
  const abs = Math.abs(num);
  if (abs >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `$${(num / 1e3).toFixed(1)}K`;
  return `$${num.toFixed(2)}`;
}

export function formatPercent(num) {
  if (num === null || num === undefined || isNaN(num)) return 'N/A';
  return `${(num * 100).toFixed(1)}%`;
}

export function formatPrice(num, currency = 'USD') {
  if (num === null || num === undefined || isNaN(num)) return 'N/A';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
}

export function sentimentColor(sentiment) {
  if (!sentiment) return '#60a5fa';
  const s = sentiment.toLowerCase();
  if (s === 'bullish') return '#34d399';
  if (s === 'bearish') return '#f87171';
  return '#e8a045';
}

export function riskColor(risk) {
  if (!risk) return '#60a5fa';
  const r = risk.toLowerCase();
  if (r === 'low') return '#34d399';
  if (r === 'high') return '#f87171';
  return '#e8a045';
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function abbreviate(str, max = 20) {
  if (!str) return '';
  return str.length > max ? str.substring(0, max) + '…' : str;
}
