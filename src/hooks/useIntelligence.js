import { useState, useCallback } from 'react';
import axios from 'axios';

const API_BASE = '/api';

export function useIntelligence() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stage, setStage] = useState('');

  const fetch = useCallback(async (companyName) => {
    setLoading(true);
    setError(null);
    setReport(null);

    const stages = [
      'Resolving ticker symbol...',
      'Fetching financial data...',
      'Gathering news signals...',
      'Running OSINT analysis...',
      'Synthesizing AI intelligence...',
      'Building report...'
    ];

    let stageIdx = 0;
    const stageInterval = setInterval(() => {
      if (stageIdx < stages.length - 1) {
        setStage(stages[stageIdx++]);
      }
    }, 2500);

    setStage(stages[0]);

    try {
      const { data } = await axios.post(`${API_BASE}/intelligence`, {
        company: companyName
      }, { timeout: 60000 });
      
      setReport(data);
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Failed to generate report';
      setError(msg);
    } finally {
      clearInterval(stageInterval);
      setStage('');
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setReport(null);
    setError(null);
    setStage('');
  }, []);

  return { report, loading, error, stage, fetch, reset };
}
