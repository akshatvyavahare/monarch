import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage.jsx';
import ReportPage from './components/ReportPage.jsx';
import CompareView from './components/features/CompareView.jsx';
import { useIntelligence } from './hooks/useIntelligence.js';
import { useWatchlist } from './hooks/useWatchlist.js';
import { usePersona } from './hooks/usePersona.js';

export default function App() {
  const { report, loading, error, stage, fetch, reset } = useIntelligence();
  const watchlistHook = useWatchlist();
  const { activePersona, setActivePersona } = usePersona();
  const [view, setView] = useState('landing'); // 'landing' | 'report' | 'compare'

  // Theme
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('monarch-theme') || 'dark'; } catch { return 'dark'; }
  });
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('monarch-theme', theme); } catch {}
  }, [theme]);
  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  // When a report loads, save to watchlist + history + snapshot
  useEffect(() => {
    if (report) {
      setView('report');
      const { company, meta } = report;
      watchlistHook.addToHistory(company?.name, { ticker: meta?.ticker });
      watchlistHook.saveSnapshot(company?.name, report);
    }
  }, [report]);

  const handleBack = () => { reset(); setView('landing'); };

  if (view === 'compare') {
    return <CompareView onBack={() => setView('landing')} theme={theme} />;
  }

  if (view === 'report' && report) {
    return (
      <ReportPage
        report={report}
        onBack={handleBack}
        theme={theme}
        toggleTheme={toggleTheme}
        watchlistHook={watchlistHook}
        persona={activePersona}
        setPersona={setActivePersona}
      />
    );
  }

  return (
    <LandingPage
      onSearch={fetch}
      loading={loading}
      error={error}
      stage={stage}
      theme={theme}
      toggleTheme={toggleTheme}
      onCompare={() => setView('compare')}
      watchlistHook={watchlistHook}
    />
  );
}
