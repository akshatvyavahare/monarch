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
const TTL = 4 * 60 * 60 * 1000;
function getCached(k) { const e=cache.get(k); if(!e)return null; if(Date.now()-e.ts>TTL){cache.delete(k);return null;} return e.value; }
function setCached(k,v) { cache.set(k,{value:v,ts:Date.now()}); }

// USPTO PatentsView API - completely free
async function fetchPatents(companyName) {
  try {
    const cleanName = companyName.replace(/['"]/g,'').trim();
    // Search by assignee name
    const payload = {
      q: { _contains: { assignee_organization: cleanName } },
      f: ['patent_id','patent_title','patent_date','patent_type','uspc_sequence','uspc_mainclass_id','uspc_mainclass_title','assignee_organization'],
      o: { per_page: 25, sort: [{ patent_date: 'desc' }] }
    };

    const _r = await post('https://api.patentsview.org/patents/query',
    const data = _r.data;
      payload,
      { headers: { 'Content-Type': 'application/json' }, timeout: 12000 }
    );

    const patents = data?.patents || [];
    const total = data?.total_patent_count || 0;

    // Aggregate by tech category
    const categories = {};
    patents.forEach(p => {
      const cls = p.uspc_mainclass_title || 'Uncategorized';
      categories[cls] = (categories[cls] || 0) + 1;
    });

    const topCategories = Object.entries(categories)
      .sort((a,b) => b[1]-a[1])
      .slice(0,8)
      .map(([name,count]) => ({ name, count }));

    // Year distribution
    const byYear = {};
    patents.forEach(p => {
      const yr = p.patent_date?.split('-')[0];
      if (yr) byYear[yr] = (byYear[yr]||0)+1;
    });
    const yearTrend = Object.entries(byYear).sort().map(([year,count]) => ({ year: +year, count }));

    return {
      total_found: total,
      recent_patents: patents.slice(0,10).map(p => ({
        id: p.patent_id,
        title: p.patent_title,
        date: p.patent_date,
        type: p.patent_type,
        category: p.uspc_mainclass_title
      })),
      top_categories: topCategories,
      year_trend: yearTrend,
    };
  } catch(e) {
    console.warn('USPTO fetch failed:', e.message);
    return { total_found: 0, recent_patents: [], top_categories: [], year_trend: [] };
  }
}

async function analyzePatents(companyName, patentData) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || patentData.total_found === 0) return {
    summary: patentData.total_found === 0 ? `No USPTO patent data found for ${companyName}. This may be a private company or use a different legal entity name.` : 'Analysis unavailable',
    innovation_score: 'unknown', rd_focus: [], moat_assessment: '', trend: 'unknown'
  };

  const prompt = `Analyze the patent portfolio for "${companyName}".
Total patents found: ${patentData.total_found}
Top technology categories: ${JSON.stringify(patentData.top_categories)}
Year trend: ${JSON.stringify(patentData.year_trend)}
Recent patents (sample): ${JSON.stringify(patentData.recent_patents?.slice(0,5))}

Return ONLY raw JSON:
{
  "summary": "2-3 sentences on what the patent portfolio reveals about R&D strategy",
  "innovation_score": "low|medium|high|very_high",
  "rd_focus": ["area1","area2","area3"],
  "moat_assessment": "2 sentences on IP moat strength",
  "trend": "accelerating|steady|declining",
  "strategic_implication": "2 sentences for investors/analysts"
}`;

  try {
    const resp = await post('https://api.anthropic.com/v1/messages',
      { model: 'claude-sonnet-4-20250514', max_tokens: 600, messages: [{ role:'user', content: prompt }] },
      { headers: { 'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01' }, timeout: 20000 }
    );
    const text = resp.data?.content?.[0]?.text||'';
    return JSON.parse(text.replace(/```json\n?/g,'').replace(/```\n?/g,'').trim());
  } catch { return { summary: 'Analysis unavailable', innovation_score: 'unknown', rd_focus: [], moat_assessment: '' }; }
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
  const { company } = body;
  if (!company) return res.status(400).json({error:'Company name required'});

  const cacheKey = `patents:${company.toLowerCase().replace(/\s+/g,'_')}`;
  const cached = getCached(cacheKey);
  if (cached) return res.json({...cached,cached:true});

  try {
    const patentData = await fetchPatents(company);
    const analysis = await analyzePatents(company, patentData);
    const result = { company, ...patentData, analysis, generated_at: new Date().toISOString() };
    setCached(cacheKey, result);
    res.json(result);
  } catch(err) {
    res.status(500).json({error: err.message});
  }
}
