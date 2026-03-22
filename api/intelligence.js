const https = require('https');
const http = require('http');

// ─── Cache ──────────────────────────────────────────────────────────────────
const cache = new Map();
const TTL = 60 * 60 * 1000;
function getCached(k) { const e = cache.get(k); if (!e) return null; if (Date.now() - e.ts > TTL) { cache.delete(k); return null; } return e.value; }
function setCached(k, v) { cache.set(k, { value: v, ts: Date.now() }); }

// ─── HTTP helper (replaces axios) ───────────────────────────────────────────
function request(url, options = {}) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    const opts = { ...options, headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json', ...(options.headers || {}) } };
    const req = lib.request(url, opts, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(data) }); }
        catch { resolve({ status: res.statusCode, data: {} }); }
      });
    });
    req.on('error', reject);
    req.setTimeout(options.timeout || 10000, () => { req.destroy(); reject(new Error('Timeout')); });
    if (options.body) req.write(options.body);
    req.end();
  });
}

function get(url, timeout = 10000) {
  return request(url, { method: 'GET', timeout });
}

function post(url, body, headers = {}, timeout = 45000) {
  const bodyStr = JSON.stringify(body);
  return request(url, {
    method: 'POST', timeout,
    headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(bodyStr), ...headers },
    body: bodyStr
  });
}

// ─── Yahoo Finance ───────────────────────────────────────────────────────────
async function searchTicker(name) {
  try {
    const r = await get(`https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(name)}&quotesCount=5&newsCount=0`);
    const eq = (r.data?.quotes || []).find(q => q.quoteType === 'EQUITY') || r.data?.quotes?.[0];
    return eq?.symbol || null;
  } catch { return null; }
}

async function getFinancialSummary(ticker) {
  try {
    const mods = 'financialData,summaryDetail,assetProfile,defaultKeyStatistics,incomeStatementHistory';
    const r = await get(`https://query2.finance.yahoo.com/v10/finance/quoteSummary/${ticker}?modules=${mods}`);
    return r.data?.quoteSummary?.result?.[0] || {};
  } catch { return {}; }
}

async function getStockHistory(ticker) {
  try {
    const end = Math.floor(Date.now() / 1000), start = end - 180 * 86400;
    const r = await get(`https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?period1=${start}&period2=${end}&interval=1wk`);
    const chart = r.data?.chart?.result?.[0];
    if (!chart) return [];
    const ts = chart.timestamp || [], closes = chart.indicators?.quote?.[0]?.close || [];
    return ts.map((t, i) => ({ date: new Date(t * 1000).toISOString().split('T')[0], price: closes[i] ? +closes[i].toFixed(2) : null })).filter(d => d.price !== null);
  } catch { return []; }
}

async function getRevenueHistory(ticker) {
  try {
    const r = await get(`https://query2.finance.yahoo.com/v10/finance/quoteSummary/${ticker}?modules=incomeStatementHistory`);
    const stmts = r.data?.quoteSummary?.result?.[0]?.incomeStatementHistory?.incomeStatementHistory || [];
    return stmts.map(s => ({ year: new Date(s.endDate?.raw * 1000).getFullYear(), revenue: s.totalRevenue?.raw || 0, netIncome: s.netIncome?.raw || 0 })).reverse();
  } catch { return []; }
}

function parseFinancials(s) {
  const fd = s.financialData || {}, sd = s.summaryDetail || {}, ks = s.defaultKeyStatistics || {}, ap = s.assetProfile || {};
  const r = v => v?.raw ?? v ?? null;
  return {
    currentPrice: r(fd.currentPrice), marketCap: r(fd.marketCap) || r(sd.marketCap),
    revenue: r(fd.totalRevenue), revenueGrowth: r(fd.revenueGrowth), grossProfit: r(fd.grossProfits),
    ebitda: r(fd.ebitda), netIncome: r(ks.netIncomeToCommon), eps: r(ks.trailingEps),
    peRatio: r(sd.trailingPE) || r(ks.forwardPE), debtToEquity: r(fd.debtToEquity),
    freeCashFlow: r(fd.freeCashflow), returnOnEquity: r(fd.returnOnEquity), returnOnAssets: r(fd.returnOnAssets),
    operatingMargin: r(fd.operatingMargins), profitMargin: r(fd.profitMargins),
    currency: fd.financialCurrency || 'USD', industry: ap.industry || null, sector: ap.sector || null,
    country: ap.country || null, city: ap.city || null, employees: r(ap.fullTimeEmployees),
    website: ap.website || null, description: ap.longBusinessSummary || null,
  };
}

// ─── GNews ───────────────────────────────────────────────────────────────────
async function fetchNews(name) {
  const key = process.env.GNEWS_API_KEY;
  if (!key || key === 'your_gnews_api_key_here') return [];
  try {
    const r = await get(`https://gnews.io/api/v4/search?q=${encodeURIComponent(name)}&lang=en&max=8&apikey=${key}`, 8000);
    return (r.data?.articles || []).map(a => ({ title: a.title, source: a.source?.name || 'Unknown', date: a.publishedAt?.split('T')[0] || '', url: a.url, description: a.description || '' }));
  } catch { return []; }
}

// ─── Anthropic AI ─────────────────────────────────────────────────────────────
async function generateIntelligence(companyName, financials, news, ticker) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('ANTHROPIC_API_KEY is not set. Add it in Vercel → Settings → Environment Variables.');

  const newsCtx = news.length > 0
    ? `Recent news:\n${news.map(n => `- "${n.title}" (${n.source}, ${n.date})`).join('\n')}`
    : `No live news. Use training knowledge about ${companyName}.`;

  const prompt = `You are a world-class financial intelligence analyst. Analyze "${companyName}" (ticker: ${ticker || 'unknown'}).

Financial data:
${JSON.stringify(financials, null, 2)}

${newsCtx}

Return ONLY raw JSON (no markdown, no code blocks, no extra text before or after):

{
  "company_summary": "2-3 sentence executive summary",
  "osint": {
    "founded_year": "year",
    "founders": ["names"],
    "ceo": "name",
    "headquarters": "city, country",
    "industry": "industry",
    "sector": "sector",
    "subsidiaries": ["list"],
    "geographic_presence": ["regions"],
    "public_footprint": "brief description",
    "business_model": "brief description"
  },
  "competitors": { "direct": ["c1","c2","c3","c4"], "indirect": ["c1","c2","c3"] },
  "market_position": "1-2 sentences",
  "market_share_estimate": [
    {"name":"${companyName}","value":0},
    {"name":"Competitor 1","value":0},
    {"name":"Competitor 2","value":0},
    {"name":"Competitor 3","value":0},
    {"name":"Others","value":0}
  ],
  "swot": {
    "strengths": ["s1","s2","s3","s4"],
    "weaknesses": ["w1","w2","w3"],
    "opportunities": ["o1","o2","o3"],
    "threats": ["t1","t2","t3"]
  },
  "risks": {
    "financial": ["r1","r2"],
    "market": ["r1","r2"],
    "regulatory": ["r1","r2"],
    "technology": ["r1","r2"]
  },
  "risk_score": "low|medium|high",
  "hiring_signal": "1-2 sentences",
  "expansion_signals": "1-2 sentences",
  "news_summary": "2-3 sentences",
  "sentiment": "bullish|neutral|bearish",
  "sentiment_reasoning": "1-2 sentences",
  "final_verdict": "3-4 sentence analyst conclusion",
  "key_metrics_interpretation": "2-3 sentences"
}

market_share_estimate values must sum to 100. Be specific.`;

  const resp = await post(
    'https://api.anthropic.com/v1/messages',
    { model: 'claude-sonnet-4-20250514', max_tokens: 2000, messages: [{ role: 'user', content: prompt }] },
    { 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    50000
  );

  if (resp.status !== 200) throw new Error(`Anthropic API error ${resp.status}: ${JSON.stringify(resp.data)}`);

  const text = resp.data?.content?.[0]?.text || '';
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(cleaned);
}

// ─── Handler ──────────────────────────────────────────────────────────────────
module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  // Safe body parsing — handles both pre-parsed object and raw string
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  if (!body || typeof body !== 'object') body = {};

  const company = body.company;
  if (!company || typeof company !== 'string' || !company.trim()) {
    return res.status(400).json({ error: 'Company name is required', received: JSON.stringify(body) });
  }

  const name = company.trim();
  const cached = getCached(name.toLowerCase());
  if (cached) return res.json({ ...cached, cached: true });

  try {
    const [ticker, news] = await Promise.all([searchTicker(name), fetchNews(name)]);

    let financialRaw = {}, stockHistory = [], revenueHistory = [];
    if (ticker) {
      [financialRaw, stockHistory, revenueHistory] = await Promise.all([
        getFinancialSummary(ticker), getStockHistory(ticker), getRevenueHistory(ticker)
      ]);
    }

    const financials = parseFinancials(financialRaw);
    const ai = await generateIntelligence(name, financials, news, ticker);

    const compChart = [];
    if (financials.marketCap) compChart.push({ name, marketCap: financials.marketCap, type: 'subject' });
    (ai.competitors?.direct || []).slice(0, 4).forEach(comp => {
      const sub = (ai.market_share_estimate || []).find(s => s.name.toLowerCase() === name.toLowerCase());
      const cs = (ai.market_share_estimate || []).find(s => s.name === comp);
      const ratio = sub?.value > 0 && cs?.value > 0 ? cs.value / sub.value : 0.6;
      compChart.push({ name: comp, marketCap: financials.marketCap ? Math.round(financials.marketCap * ratio) : null, estimatedShare: cs?.value || null, type: 'competitor' });
    });

    const report = {
      meta: { company: name, ticker: ticker || null, generated_at: new Date().toISOString(), cached: false },
      company: { name, ticker, summary: ai.company_summary, ...ai.osint },
      financials: { ...financials, interpretation: ai.key_metrics_interpretation },
      stock: { current_price: financials.currentPrice, currency: financials.currency, history: stockHistory },
      market: { position: ai.market_position, share_estimate: ai.market_share_estimate, risk_score: ai.risk_score },
      competitors: ai.competitors, swot: ai.swot, risks: ai.risks, news,
      signals: { hiring: ai.hiring_signal, expansion: ai.expansion_signals, sentiment: ai.sentiment, sentiment_reasoning: ai.sentiment_reasoning },
      ai_insights: { news_summary: ai.news_summary, final_verdict: ai.final_verdict, sentiment: ai.sentiment },
      charts: { revenue_trend: revenueHistory, stock_history: stockHistory, market_share: ai.market_share_estimate, competitor_comparison: compChart }
    };

    setCached(name.toLowerCase(), report);
    res.json(report);
  } catch (err) {
    console.error('Error:', err.message);
    res.status(500).json({ error: err.message || 'Failed to generate report' });
  }
};
