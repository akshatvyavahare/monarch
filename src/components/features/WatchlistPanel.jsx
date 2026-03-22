import React, { useState } from 'react';

export default function WatchlistPanel({ watchlist, history, onSearch, onRemove, isWatched, onAdd, currentCompany }) {
  const [tab, setTab] = useState('watchlist');

  return (
    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
        {[['watchlist','◈ Watchlist'],['history','◉ History']].map(([id,label]) => (
          <button key={id} onClick={() => setTab(id)} style={{ flex: 1, padding: '10px', background: tab===id ? 'var(--accent2)' : 'none', border: 'none', borderBottom: tab===id ? '2px solid var(--accent)' : '2px solid transparent', color: tab===id ? 'var(--accent)' : 'var(--text2)', cursor: 'pointer', fontFamily: "'DM Mono',monospace", fontSize: 10, letterSpacing: '0.08em' }}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'watchlist' && (
        <div>
          {/* Add current company */}
          {currentCompany && !isWatched(currentCompany) && (
            <button onClick={() => onAdd(currentCompany)} style={{ width: '100%', padding: '10px 14px', background: 'var(--accent3)', border: 'none', borderBottom: '1px solid var(--border)', color: 'var(--accent)', cursor: 'pointer', fontFamily: "'DM Mono',monospace", fontSize: 10, letterSpacing: '0.07em', textAlign: 'left' }}>
              + Add "{currentCompany}" to watchlist
            </button>
          )}
          {watchlist.length === 0 ? (
            <div style={{ padding: '20px 14px', fontFamily: "'DM Mono',monospace", fontSize: 11, color: 'var(--text3)', textAlign: 'center' }}>
              No companies watched yet.<br/>Analyze a company to add it.
            </div>
          ) : (
            <div>
              {watchlist.map((w, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', padding: '10px 14px', borderBottom: '1px solid var(--border)', gap: 8 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text1)', fontFamily: "'Syne',sans-serif", whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{w.company}</div>
                    {w.ticker && <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 9, color: 'var(--accent)', letterSpacing: '0.08em' }}>{w.ticker}</div>}
                  </div>
                  <button onClick={() => onSearch(w.company)} style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', color: 'var(--text2)', borderRadius: 5, padding: '4px 8px', cursor: 'pointer', fontFamily: "'DM Mono',monospace", fontSize: 9, letterSpacing: '0.05em' }}>
                    Analyze
                  </button>
                  <button onClick={() => onRemove(w.company)} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 14, padding: '2px 4px' }}>×</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'history' && (
        <div>
          {history.length === 0 ? (
            <div style={{ padding: '20px 14px', fontFamily: "'DM Mono',monospace", fontSize: 11, color: 'var(--text3)', textAlign: 'center' }}>No analysis history yet.</div>
          ) : (
            history.map((h, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', padding: '10px 14px', borderBottom: '1px solid var(--border)', gap: 8 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text1)', fontFamily: "'Syne',sans-serif", overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.company}</div>
                  <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 9, color: 'var(--text3)' }}>{new Date(h.analyzedAt).toLocaleDateString()}</div>
                </div>
                <button onClick={() => onSearch(h.company)} style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', color: 'var(--text2)', borderRadius: 5, padding: '4px 8px', cursor: 'pointer', fontFamily: "'DM Mono',monospace", fontSize: 9 }}>
                  Re-run
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
