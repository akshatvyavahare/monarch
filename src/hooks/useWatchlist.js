import { useState, useCallback, useEffect } from 'react';

const WATCHLIST_KEY = 'monarch_watchlist';
const HISTORY_KEY = 'monarch_history';
const SNAPSHOTS_KEY = 'monarch_snapshots';

function load(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState(() => load(WATCHLIST_KEY, []));
  const [history, setHistory] = useState(() => load(HISTORY_KEY, []));
  const [snapshots, setSnapshots] = useState(() => load(SNAPSHOTS_KEY, {}));

  useEffect(() => save(WATCHLIST_KEY, watchlist), [watchlist]);
  useEffect(() => save(HISTORY_KEY, history), [history]);
  useEffect(() => save(SNAPSHOTS_KEY, snapshots), [snapshots]);

  const addToWatchlist = useCallback((company, meta = {}) => {
    setWatchlist(prev => {
      if (prev.find(w => w.company.toLowerCase() === company.toLowerCase())) return prev;
      return [...prev, { company, ticker: meta.ticker || null, added: new Date().toISOString(), lastAnalyzed: new Date().toISOString(), meta }];
    });
  }, []);

  const removeFromWatchlist = useCallback((company) => {
    setWatchlist(prev => prev.filter(w => w.company.toLowerCase() !== company.toLowerCase()));
  }, []);

  const isWatched = useCallback((company) => {
    return watchlist.some(w => w.company.toLowerCase() === company.toLowerCase());
  }, [watchlist]);

  const addToHistory = useCallback((company, meta = {}) => {
    setHistory(prev => {
      const filtered = prev.filter(h => h.company.toLowerCase() !== company.toLowerCase());
      return [{ company, ticker: meta.ticker || null, analyzedAt: new Date().toISOString(), ...meta }, ...filtered].slice(0, 20);
    });
  }, []);

  const saveSnapshot = useCallback((company, report) => {
    setSnapshots(prev => {
      const key = company.toLowerCase().replace(/\s+/g, '_');
      const existing = prev[key] || [];
      const snap = {
        date: new Date().toISOString(),
        marketCap: report?.financials?.marketCap,
        revenue: report?.financials?.revenue,
        netIncome: report?.financials?.netIncome,
        riskScore: report?.market?.risk_score,
        sentiment: report?.signals?.sentiment,
        verdict: report?.ai_insights?.final_verdict?.slice(0, 150),
      };
      return { ...prev, [key]: [...existing, snap].slice(-6) }; // keep last 6 snapshots
    });
  }, []);

  const getSnapshots = useCallback((company) => {
    const key = company.toLowerCase().replace(/\s+/g, '_');
    return snapshots[key] || [];
  }, [snapshots]);

  const clearHistory = useCallback(() => setHistory([]), []);

  return { watchlist, history, addToWatchlist, removeFromWatchlist, isWatched, addToHistory, saveSnapshot, getSnapshots, clearHistory };
}
