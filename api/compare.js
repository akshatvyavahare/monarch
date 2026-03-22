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
const TTL = 60 * 60 * 1000;
function getCached(k) { const e = cache.get(k); if (!e) return null; if (Date.now()-e.ts>TTL){cache.delete(k);return null;} return e.value; }
function setCached(k,v) { cache.set(k,{value:v,ts:Date.now()}); }

const YF_HEADERS = { 'User-Agent': 'Mozilla/5.0' };

async function searchTicker(name) {
  try {
    const _r = await get(`https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(name)}&quotesCount=5&newsCount=0`, { headers: YF_HEADERS, timeout: 8000 });
    const data = _r.data;
    const eq = (data?.quotes||[]).find(q=>q.quoteType==='EQUITY')||data?.quotes?.[0];
    return eq?.symbol||null;
  } catch { return null; }
}

async function getFinancials(ticker) {
  try {
    const mods = 'financialData,summaryDetail,assetProfile,defaultKeyStatistics';
    const _r = await get(`https://query2.finance.yahoo.com/v10/finance/quoteSummary/${ticker}?modules=${mods}`, { headers: YF_HEADERS, timeout: 10000 });
    const data = _r.data;
    return data?.quoteSummary?.result?.[0] || {};
  } catch { return {}; }
}

function parse(s) {
  const fd=s.financialData||{},sd=s.summaryDetail||{},ks=s.defaultKeyStatistics||{},ap=s.assetProfile||{};
  const r=v=>v?.raw??v??null;
  return {
    marketCap: r(fd.marketCap)||r(sd.marketCap), revenue: r(fd.totalRevenue),
    netIncome: r(ks.netIncomeToCommon), ebitda: r(fd.ebitda),
    grossProfit: r(fd.grossProfits), freeCashFlow: r(fd.freeCashflow),
    revenueGrowth: r(fd.revenueGrowth), profitMargin: r(fd.profitMargins),
    operatingMargin: r(fd.operatingMargins), returnOnEquity: r(fd.returnOnEquity),
    returnOnAssets: r(fd.returnOnAssets), peRatio: r(sd.trailingPE)||r(ks.forwardPE),
    eps: r(ks.trailingEps), debtToEquity: r(fd.debtToEquity),
    currentPrice: r(fd.currentPrice), employees: r(ap.fullTimeEmployees),
    industry: ap.industry||null, sector: ap.sector||null,
    country: ap.country||null, currency: fd.financialCurrency||'USD',
    website: ap.website||null, description: ap.longBusinessSummary||null,
  };
}

async function getCompanyData(name) {
  const ticker = await searchTicker(name);
  if (!ticker) return { name, ticker: null, financials: parse({}) };
  const raw = await getFinancials(ticker);
  return { name, ticker, financials: parse(raw) };
}

async function generateComparison(company1, company2, data1, data2) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('ANTHROPIC_API_KEY not set');

  const prompt = `You are a senior financial analyst. Compare "${company1}" vs "${company2}" comprehensively.

${company1} financials: ${JSON.stringify(data1.financials)}
${company2} financials: ${JSON.stringify(data2.financials)}

Return ONLY raw JSON (no markdown):
{
  "summary": "3-4 sentence high-level comparison",
  "winner_overall": "${company1} or ${company2} or Tied",
  "winner_reasoning": "2 sentences explaining why",
  "dimensions": [
    {"dimension": "Revenue Scale", "winner": "", "reasoning": "", "score_a": 0, "score_b": 0},
    {"dimension": "Profitability", "winner": "", "reasoning": "", "score_a": 0, "score_b": 0},
    {"dimension": "Growth Rate", "winner": "", "reasoning": "", "score_a": 0, "score_b": 0},
    {"dimension": "Financial Health", "winner": "", "reasoning": "", "score_a": 0, "score_b": 0},
    {"dimension": "Market Position", "winner": "", "reasoning": "", "score_a": 0, "score_b": 0},
    {"dimension": "Innovation", "winner": "", "reasoning": "", "score_a": 0, "score_b": 0},
    {"dimension": "Risk Profile", "winner": "", "reasoning": "", "score_a": 0, "score_b": 0},
    {"dimension": "Shareholder Value", "winner": "", "reasoning": "", "score_a": 0, "score_b": 0}
  ],
  "strengths_a": ["s1","s2","s3"],
  "strengths_b": ["s1","s2","s3"],
  "risks_a": ["r1","r2"],
  "risks_b": ["r1","r2"],
  "investment_take": "2-3 sentence investment perspective on both",
  "consultant_take": "2-3 sentence strategic/operational perspective"
}
score_a and score_b are 0-100 for that dimension. Be specific and data-driven.`;

  const resp = await post('https://api.anthropic.com/v1/messages',
    { model: 'claude-sonnet-4-20250514', max_tokens: 2000, messages: [{ role: 'user', content: prompt }] },
    { headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' }, timeout: 45000 }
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
  const { company1, company2 } = body;
  if (!company1||!company2) return res.status(400).json({error:'Two company names required'});

  const cacheKey = `compare:${company1.toLowerCase()}:${company2.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached) return res.json({...cached, cached:true});

  try {
    const [data1, data2] = await Promise.all([getCompanyData(company1), getCompanyData(company2)]);
    const ai = await generateComparison(company1, company2, data1, data2);
    const result = { company1: data1, company2: data2, comparison: ai, generated_at: new Date().toISOString() };
    setCached(cacheKey, result);
    res.json(result);
  } catch(err) {
    console.error('Compare error:', err.message);
    res.status(500).json({error: err.message});
  }
}
