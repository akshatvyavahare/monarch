const https = require('https');
const http = require('http');

function request(url, options = {}) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    const opts = { ...options, headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json', ...(options.headers || {}) } };
    const req = lib.request(url, opts, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => { try { resolve({ status: res.statusCode, data: JSON.parse(data) }); } catch { resolve({ status: res.statusCode, data: {} }); } });
    });
    req.on('error', reject);
    req.setTimeout(options.timeout || 10000, () => { req.destroy(); reject(new Error('Timeout')); });
    if (options.body) req.write(options.body);
    req.end();
  });
}
function get(url, timeout = 10000) { return request(url, { method: 'GET', timeout }); }
function post(url, body, headers = {}, timeout = 45000) {
  const bodyStr = JSON.stringify(body);
  return request(url, { method: 'POST', timeout, headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(bodyStr), ...headers }, body: bodyStr });
}


const cache = new Map();
const TTL = 2 * 60 * 60 * 1000;
function getCached(k) { const e=cache.get(k); if(!e)return null; if(Date.now()-e.ts>TTL){cache.delete(k);return null;} return e.value; }
function setCached(k,v) { cache.set(k,{value:v,ts:Date.now()}); }

// Wikipedia for company OSINT enrichment
async function fetchWikipedia(name) {
  try {
    const _r = await get(
    const data = _r.data;
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name)}`,
      { timeout: 6000 }
    );
    return { extract: data?.extract||'', thumbnail: data?.thumbnail?.source||null };
  } catch { return { extract: '', thumbnail: null }; }
}

// Yahoo Finance for sector peers (free)
async function getSectorPeers(ticker) {
  try {
    if (!ticker) return [];
    const _r = await get(
    const data = _r.data;
      `https://query2.finance.yahoo.com/v6/finance/recommendationsbysymbol/${ticker}`,
      { headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 8000 }
    );
    const recs = data?.finance?.result?.[0]?.recommendedSymbols || [];
    return recs.slice(0,6).map(r => r.symbol);
  } catch { return []; }
}

// Get peer financials for benchmarking
async function getPeerFinancials(peers) {
  const results = {};
  await Promise.allSettled(peers.slice(0,4).map(async ticker => {
    try {
      const _r = await get(
      const data = _r.data;
        `https://query2.finance.yahoo.com/v10/finance/quoteSummary/${ticker}?modules=financialData,summaryDetail,defaultKeyStatistics`,
        { headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 8000 }
      );
      const r = data?.quoteSummary?.result?.[0];
      if (r) {
        const fd=r.financialData||{},sd=r.summaryDetail||{},ks=r.defaultKeyStatistics||{};
        const v=x=>x?.raw??x??null;
        results[ticker] = {
          revenue: v(fd.totalRevenue), profitMargin: v(fd.profitMargins),
          revenueGrowth: v(fd.revenueGrowth), peRatio: v(sd.trailingPE)||v(ks.forwardPE),
          marketCap: v(fd.marketCap)||v(sd.marketCap), returnOnEquity: v(fd.returnOnEquity),
        };
      }
    } catch {}
  }));
  return results;
}

async function generateDeepDive(company, ticker, wiki, peers, peerData, financials) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('ANTHROPIC_API_KEY not set');

  const prompt = `You are a top-tier management consultant and ESG analyst. Perform a deep intelligence analysis of "${company}".

Wikipedia summary: ${wiki.extract?.slice(0,500)||'Not available'}
Industry peers: ${JSON.stringify(Object.keys(peerData))}
Peer financial benchmarks: ${JSON.stringify(peerData)}
Subject financials: ${JSON.stringify(financials)}

Return ONLY raw JSON:
{
  "esg": {
    "overall_score": "A|B|C|D (estimated)",
    "environmental": {
      "score": "A|B|C|D",
      "assessment": "2 sentences",
      "key_initiatives": ["i1","i2"],
      "risks": ["r1"]
    },
    "social": {
      "score": "A|B|C|D",
      "assessment": "2 sentences",
      "key_initiatives": ["i1","i2"],
      "risks": ["r1"]
    },
    "governance": {
      "score": "A|B|C|D",
      "assessment": "2 sentences",
      "strengths": ["s1"],
      "risks": ["r1"]
    },
    "esg_summary": "2 sentences overall ESG positioning"
  },
  "supply_chain": {
    "risk_level": "low|medium|high|critical",
    "key_dependencies": ["dep1","dep2","dep3"],
    "geographic_concentration": ["country1","country2"],
    "vulnerabilities": ["v1","v2"],
    "resilience_score": "strong|moderate|fragile",
    "analysis": "3 sentences on supply chain structure"
  },
  "industry_benchmark": {
    "revenue_vs_peers": "above|inline|below",
    "margin_vs_peers": "above|inline|below",
    "growth_vs_peers": "above|inline|below",
    "valuation_vs_peers": "premium|fair|discount",
    "overall_standing": "leader|challenger|laggard",
    "analysis": "3 sentences comparing to industry peers"
  },
  "custom_persona": {
    "vc_view": "2 sentences: would a VC invest?",
    "ma_view": "2 sentences: M&A target or acquirer?",
    "short_seller_view": "2 sentences: vulnerabilities a short seller would highlight",
    "analyst_consensus": "bullish|neutral|bearish with one sentence"
  },
  "earnings_signals": {
    "revenue_quality": "high|medium|low",
    "margin_trajectory": "expanding|stable|compressing",
    "cash_generation": "strong|adequate|weak",
    "key_watch_items": ["w1","w2","w3"],
    "summary": "2 sentences on earnings quality and trajectory"
  }
}`;

  const resp = await post('https://api.anthropic.com/v1/messages',
    { model: 'claude-sonnet-4-20250514', max_tokens: 2500, messages: [{ role:'user', content: prompt }] },
    { headers: { 'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01' }, timeout: 45000 }
  );
  const text = resp.data?.content?.[0]?.text||'';
  return JSON.parse(text.replace(/```json\n?/g,'').replace(/```\n?/g,'').trim());
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
  if (req.method==='OPTIONS') return res.status(200).end();
  if (req.method!=='POST') return res.status(405).json({error:'Method not allowed'});

    let body = req.body;
  if(typeof body === 'string') { try { body=JSON.parse(body); } catch { body={}; } }
  if(!body) body={};
  const { company, ticker, financials } = body;
  if (!company) return res.status(400).json({error:'Company required'});

  const cacheKey = `deepdive:${company.toLowerCase().replace(/\s+/g,'_')}`;
  const cached = getCached(cacheKey);
  if (cached) return res.json({...cached,cached:true});

  try {
    const [wiki, peers] = await Promise.all([fetchWikipedia(company), getSectorPeers(ticker)]);
    const peerData = peers.length > 0 ? await getPeerFinancials(peers) : {};
    const deepdive = await generateDeepDive(company, ticker, wiki, peers, peerData, financials||{});

    const result = {
      company, ticker, wiki_summary: wiki.extract?.slice(0,300),
      peers, peer_benchmarks: peerData, deepdive,
      generated_at: new Date().toISOString()
    };
    setCached(cacheKey, result);
    res.json(result);
  } catch(err) {
    console.error('Deepdive error:', err.message);
    res.status(500).json({error: err.message});
  }
}
