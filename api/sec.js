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
const TTL = 2 * 60 * 60 * 1000; // 2hr cache for filings
function getCached(k) { const e=cache.get(k); if(!e)return null; if(Date.now()-e.ts>TTL){cache.delete(k);return null;} return e.value; }
function setCached(k,v) { cache.set(k,{value:v,ts:Date.now()}); }

const SEC_HEADERS = { 'User-Agent': 'Monarch Intelligence monarch@example.com', 'Accept': 'application/json' };

// Search company in SEC EDGAR
async function searchEdgar(name) {
  try {
    const _r = await get(
    const data = _r.data;
      `https://efts.sec.gov/LATEST/search-index?q=%22${encodeURIComponent(name)}%22&dateRange=custom&startdt=2020-01-01&forms=10-K,10-Q,8-K&hits.hits._source=period_of_report,entity_name,file_date,form_type,period_of_report`,
      { headers: SEC_HEADERS, timeout: 10000 }
    );
    return data?.hits?.hits || [];
  } catch { return []; }
}

// Get CIK number from company name
async function getCIK(name) {
  try {
    const _r = await get(
    const data = _r.data;
      `https://company-search.api.edgar-online.com/companies?q=${encodeURIComponent(name)}&size=5`,
      { headers: SEC_HEADERS, timeout: 8000 }
    );
    return data?.data?.[0]?.cik || null;
  } catch {
    // Try alternative EDGAR search
    try {
      const _r = await get(
      const data = _r.data;
        `https://www.sec.gov/cgi-bin/browse-edgar?company=${encodeURIComponent(name)}&CIK=&type=10-K&dateb=&owner=include&count=5&search_text=&action=getcompany&output=atom`,
        { headers: { ...SEC_HEADERS, 'Accept': 'application/xml' }, timeout: 8000 }
      );
      const match = data?.match(/CIK=(\d+)/);
      return match?.[1] || null;
    } catch { return null; }
  }
}

// Get recent filings for a ticker using SEC EDGAR full-text search
async function getRecentFilings(ticker, companyName) {
  try {
    // Search by company name for recent filings
    const _r = await get(
    const data = _r.data;
      `https://efts.sec.gov/LATEST/search-index?q=%22${encodeURIComponent(companyName)}%22&forms=10-K,10-Q,8-K&dateRange=custom&startdt=${new Date(Date.now()-365*24*60*60*1000).toISOString().split('T')[0]}`,
      { headers: SEC_HEADERS, timeout: 10000 }
    );
    const hits = data?.hits?.hits || [];
    return hits.slice(0,10).map(h => ({
      form: h._source?.form_type || h.fields?.form_type?.[0] || 'Unknown',
      date: h._source?.period_of_report || h.fields?.period_of_report?.[0] || '',
      filed: h._source?.file_date || h.fields?.file_date?.[0] || '',
      company: h._source?.entity_name || h.fields?.entity_name?.[0] || companyName,
      url: h._id ? `https://www.sec.gov/Archives/edgar/data/${h._source?.entity_id}/${h._id.replace(/-/g,'/')}.txt` : null
    }));
  } catch { return []; }
}

// Get key financial data from EDGAR XBRL API (free)
async function getEdgarFinancials(ticker) {
  try {
    // Try to get CIK mapping from SEC's company facts
    const tickerMap = await get('https://www.sec.gov/files/company_tickers.json', { headers: SEC_HEADERS, timeout: 8000 });
    const companies = Object.values(tickerMap.data || {});
    const match = companies.find(c => c.ticker?.toLowerCase() === ticker?.toLowerCase());
    if (!match?.cik_str) return null;

    const cik = String(match.cik_str).padStart(10, '0');
    const { data: facts } = await get(
      `https://data.sec.gov/api/xbrl/companyfacts/CIK${cik}.json`,
      { headers: SEC_HEADERS, timeout: 12000 }
    );

    const us_gaap = facts?.facts?.['us-gaap'] || {};
    const getLatest = (key) => {
      const concept = us_gaap[key];
      if (!concept?.units?.USD) return null;
      const annual = concept.units.USD.filter(v => v.form === '10-K' && v.val > 0);
      annual.sort((a,b) => new Date(b.end) - new Date(a.end));
      return annual.slice(0, 4).map(v => ({ year: new Date(v.end).getFullYear(), value: v.val, period: v.end }));
    };

    return {
      cik,
      revenues: getLatest('Revenues') || getLatest('RevenueFromContractWithCustomerExcludingAssessedTax'),
      netIncome: getLatest('NetIncomeLoss'),
      assets: getLatest('Assets'),
      liabilities: getLatest('Liabilities'),
      equity: getLatest('StockholdersEquity'),
      operatingIncome: getLatest('OperatingIncomeLoss'),
      rd_expense: getLatest('ResearchAndDevelopmentExpense'),
    };
  } catch { return null; }
}

async function analyzeFilings(companyName, filings, edgarData) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return { summary: 'AI analysis unavailable', signals: [], red_flags: [], filing_health: 'unknown' };

  const prompt = `You are an expert SEC filing analyst. Analyze the following SEC data for "${companyName}".

Recent filings: ${JSON.stringify(filings.slice(0,8))}
EDGAR XBRL financial history: ${JSON.stringify(edgarData)}

Return ONLY raw JSON:
{
  "summary": "3-4 sentence analysis of what the filings reveal",
  "revenue_trend": "improving|declining|stable|volatile",
  "filing_frequency": "regular|irregular",
  "key_signals": ["signal1","signal2","signal3"],
  "red_flags": ["flag1","flag2"],
  "balance_sheet_health": "strong|moderate|weak",
  "rd_intensity": "high|medium|low|none",
  "recent_8k_themes": "summary of major events from 8-K filings if any",
  "analyst_note": "2-3 sentence professional commentary on financial trajectory"
}`;

  try {
    const resp = await post('https://api.anthropic.com/v1/messages',
      { model: 'claude-sonnet-4-20250514', max_tokens: 1000, messages: [{ role:'user', content: prompt }] },
      { headers: { 'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01' }, timeout: 30000 }
    );
    const text = resp.data?.content?.[0]?.text||'';
    return JSON.parse(text.replace(/```json\n?/g,'').replace(/```\n?/g,'').trim());
  } catch { return { summary: 'Analysis unavailable', signals: [], red_flags: [], filing_health: 'unknown' }; }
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
  const { company, ticker } = body;
  if (!company) return res.status(400).json({error:'Company name required'});

  const cacheKey = `sec:${company.toLowerCase().replace(/\s+/g,'_')}`;
  const cached = getCached(cacheKey);
  if (cached) return res.json({...cached, cached:true});

  try {
    const [filings, edgarData] = await Promise.all([
      getRecentFilings(ticker, company),
      ticker ? getEdgarFinancials(ticker) : Promise.resolve(null)
    ]);

    const analysis = await analyzeFilings(company, filings, edgarData);
    const result = { company, ticker, filings, edgar_financials: edgarData, analysis, generated_at: new Date().toISOString() };
    setCached(cacheKey, result);
    res.json(result);
  } catch(err) {
    console.error('SEC error:', err.message);
    res.status(500).json({error: err.message});
  }
}
