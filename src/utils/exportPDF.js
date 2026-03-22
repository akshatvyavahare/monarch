// PDF export — loads jsPDF from CDN at export time (no install needed)
import { formatNumber, formatPercent } from './format.js';

async function loadJsPDF() {
  if (window.jspdf?.jsPDF) return window.jspdf.jsPDF;
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    s.onload = () => resolve(window.jspdf?.jsPDF);
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

export async function exportReportPDF(report) {
  const JsPDF = await loadJsPDF();
  if (!JsPDF) throw new Error('Failed to load PDF library');

  const doc = new JsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210, margin = 18, contentW = W - margin * 2;
  let y = margin;

  const ACCENT = [245, 166, 35];
  const DARK = [13, 15, 20];
  const GRAY = [100, 110, 130];
  const LIGHT_GRAY = [240, 242, 246];

  function heading(text, size = 16, color = DARK) {
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.setFont('helvetica', 'bold');
    doc.text(text, margin, y);
    y += size * 0.5;
  }

  function body(text, size = 10, color = GRAY, maxW = contentW) {
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.setFont('helvetica', 'normal');
    const lines = doc.splitTextToSize(text || '', maxW);
    doc.text(lines, margin, y);
    y += lines.length * (size * 0.45) + 2;
  }

  function label(text) {
    doc.setFontSize(7.5);
    doc.setTextColor(160, 170, 185);
    doc.setFont('helvetica', 'normal');
    doc.text(text.toUpperCase(), margin, y);
    y += 4;
  }

  function divider(color = LIGHT_GRAY) {
    doc.setDrawColor(...color);
    doc.line(margin, y, W - margin, y);
    y += 5;
  }

  function pageCheck(needed = 20) {
    if (y + needed > 280) {
      doc.addPage();
      y = margin;
    }
  }

  function metricBox(x, boxY, w, h, labelText, valueText, valueColor = DARK) {
    doc.setFillColor(...LIGHT_GRAY);
    doc.roundedRect(x, boxY, w, h, 2, 2, 'F');
    doc.setFontSize(7);
    doc.setTextColor(140, 150, 165);
    doc.setFont('helvetica', 'normal');
    doc.text(labelText.toUpperCase(), x + 3, boxY + 5);
    doc.setFontSize(10);
    doc.setTextColor(...valueColor);
    doc.setFont('helvetica', 'bold');
    doc.text(valueText || 'N/A', x + 3, boxY + 11);
  }

  // ── Cover ──
  doc.setFillColor(...DARK);
  doc.rect(0, 0, W, 60, 'F');
  doc.setFillColor(...ACCENT);
  doc.rect(0, 58, W, 2, 'F');

  doc.setFontSize(9);
  doc.setTextColor(...ACCENT);
  doc.setFont('helvetica', 'bold');
  doc.text('MONARCH INTELLIGENCE PLATFORM', margin, 20);

  doc.setFontSize(26);
  doc.setTextColor(255, 255, 255);
  doc.text(report.company?.name || 'Company Report', margin, 36);

  doc.setFontSize(10);
  doc.setTextColor(180, 190, 210);
  doc.setFont('helvetica', 'normal');
  const subtitle = [report.company?.industry, report.company?.headquarters].filter(Boolean).join('  ·  ');
  if (subtitle) doc.text(subtitle, margin, 45);

  doc.setFontSize(8);
  doc.setTextColor(120, 130, 150);
  const dateStr = new Date(report.meta?.generated_at || Date.now()).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  doc.text(`Generated: ${dateStr}`, margin, 54);
  if (report.meta?.ticker) doc.text(`Ticker: ${report.meta.ticker}`, W - margin - 30, 54);

  y = 75;

  // ── Executive Summary ──
  pageCheck(30);
  heading('Executive Summary', 13, DARK);
  y += 2;
  if (report.company?.summary) body(report.company.summary, 10, GRAY);
  divider();

  // ── Key Metrics ──
  pageCheck(40);
  heading('Financial Snapshot', 13, DARK);
  y += 2;
  const fin = report.financials || {};
  const metrics = [
    ['Market Cap', formatNumber(fin.marketCap)],
    ['Revenue', formatNumber(fin.revenue)],
    ['Net Income', formatNumber(fin.netIncome)],
    ['EBITDA', formatNumber(fin.ebitda)],
    ['Free Cash Flow', formatNumber(fin.freeCashFlow)],
    ['P/E Ratio', fin.peRatio ? `${fin.peRatio.toFixed(1)}x` : 'N/A'],
    ['Profit Margin', formatPercent(fin.profitMargin)],
    ['Rev. Growth', formatPercent(fin.revenueGrowth)],
  ];
  const cols = 4, boxW = (contentW - (cols - 1) * 4) / cols, boxH = 15;
  metrics.forEach(([l, v], i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const bx = margin + col * (boxW + 4), by = y + row * (boxH + 4);
    const vColor = l === 'Net Income' || l === 'Free Cash Flow' ? (v.startsWith('-') ? [220, 38, 38] : [22, 163, 74]) : DARK;
    metricBox(bx, by, boxW, boxH, l, v, vColor);
  });
  y += Math.ceil(metrics.length / cols) * (boxH + 4) + 8;
  if (fin.interpretation) { label('AI Interpretation'); body(fin.interpretation, 9.5, GRAY); }
  divider();

  // ── OSINT ──
  pageCheck(35);
  heading('Company Intelligence', 13, DARK);
  y += 2;
  const co = report.company || {};
  const osintItems = [
    ['CEO', co.ceo], ['Founded', co.founded_year], ['Founders', (co.founders||[]).join(', ')],
    ['Headquarters', co.headquarters], ['Business Model', co.business_model],
  ].filter(([,v]) => v);
  osintItems.forEach(([k, v]) => {
    doc.setFontSize(9); doc.setTextColor(...GRAY); doc.setFont('helvetica', 'bold');
    doc.text(`${k}:`, margin, y);
    doc.setFont('helvetica', 'normal'); doc.setTextColor(...DARK);
    const lines = doc.splitTextToSize(String(v), contentW - 40);
    doc.text(lines, margin + 35, y);
    y += Math.max(5, lines.length * 4);
  });
  divider();

  // ── SWOT ──
  pageCheck(70);
  heading('SWOT Analysis', 13, DARK);
  y += 2;
  const swotColors = { strengths: [22,163,74], weaknesses: [220,38,38], opportunities: [37,99,235], threats: [217,119,6] };
  const swotBg = { strengths: [240,253,244], weaknesses: [254,242,242], opportunities: [239,246,255], threats: [255,251,235] };
  const swot = report.swot || {};
  const sqW = (contentW - 8) / 2, sqStartY = y;
  [['Strengths','strengths'],['Weaknesses','weaknesses'],['Opportunities','opportunities'],['Threats','threats']].forEach(([label2, key], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const sx = margin + col * (sqW + 8), sy = sqStartY + row * (sqW * 0.55 + 8);
    const items = (swot[key] || []).slice(0, 4);
    const sqH = 10 + items.length * 6;
    doc.setFillColor(...swotBg[key]);
    doc.roundedRect(sx, sy, sqW, sqH, 3, 3, 'F');
    doc.setFontSize(8); doc.setTextColor(...swotColors[key]); doc.setFont('helvetica', 'bold');
    doc.text(label2.toUpperCase(), sx + 4, sy + 7);
    items.forEach((item, j) => {
      doc.setFontSize(8.5); doc.setTextColor(...GRAY); doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(`• ${item}`, sqW - 8);
      doc.text(lines, sx + 4, sy + 14 + j * 6);
    });
    if (col === 1 && i < 2) sqStartY + (i === 1 ? sqH + 8 : 0);
  });
  y = sqStartY + Math.ceil(4 / 2) * (30 + 8) + 10;
  divider();

  // ── Risks ──
  pageCheck(50);
  heading('Risk Intelligence', 13, DARK);
  y += 2;
  const riskScore = report.market?.risk_score;
  const riskColor2 = riskScore === 'low' ? [22,163,74] : riskScore === 'high' ? [220,38,38] : [217,119,6];
  doc.setFontSize(10); doc.setTextColor(...riskColor2); doc.setFont('helvetica', 'bold');
  doc.text(`Overall Risk: ${(riskScore || 'Unknown').toUpperCase()}`, margin, y); y += 8;
  Object.entries(report.risks || {}).forEach(([cat, items]) => {
    if (!items?.length) return;
    pageCheck(15 + items.length * 6);
    doc.setFontSize(9); doc.setTextColor(...DARK); doc.setFont('helvetica', 'bold');
    doc.text(cat.charAt(0).toUpperCase() + cat.slice(1) + ' Risks', margin, y); y += 5;
    items.forEach(item => { body(`• ${item}`, 9, GRAY); });
    y += 2;
  });
  divider();

  // ── Market & Competitors ──
  pageCheck(30);
  heading('Market Intelligence', 13, DARK);
  y += 2;
  if (report.market?.position) { label('Market Position'); body(report.market.position, 10, GRAY); }
  const direct = report.competitors?.direct || [];
  const indirect = report.competitors?.indirect || [];
  if (direct.length) { label('Direct Competitors'); body(direct.join('  ·  '), 10, DARK); }
  if (indirect.length) { label('Indirect / Adjacent'); body(indirect.join('  ·  '), 10, GRAY); }
  divider();

  // ── News Summary ──
  pageCheck(30);
  heading('News & Sentiment', 13, DARK);
  y += 2;
  const sentiment = report.signals?.sentiment || '';
  const sentCol = sentiment === 'bullish' ? [22,163,74] : sentiment === 'bearish' ? [220,38,38] : [100,110,130];
  doc.setFontSize(10); doc.setTextColor(...sentCol); doc.setFont('helvetica', 'bold');
  doc.text(`Market Sentiment: ${sentiment.toUpperCase() || 'N/A'}`, margin, y); y += 7;
  if (report.ai_insights?.news_summary) { label('AI News Synthesis'); body(report.ai_insights.news_summary, 10, GRAY); }
  (report.news || []).slice(0, 5).forEach(n => {
    pageCheck(12);
    doc.setFontSize(8); doc.setTextColor(...ACCENT); doc.setFont('helvetica', 'normal');
    doc.text(`${n.source}  ${n.date}`, margin, y); y += 4;
    body(`• ${n.title}`, 9, DARK);
  });
  divider();

  // ── Final Verdict ──
  pageCheck(40);
  doc.setFillColor(252, 248, 240);
  const verdictText = report.ai_insights?.final_verdict || '';
  const verdictLines = doc.splitTextToSize(verdictText, contentW - 8);
  const verdictH = 25 + verdictLines.length * 5;
  doc.roundedRect(margin, y, contentW, verdictH, 3, 3, 'F');
  doc.setFontSize(8); doc.setTextColor(...ACCENT); doc.setFont('helvetica', 'bold');
  doc.text('◆  AI ANALYST VERDICT', margin + 4, y + 8);
  doc.setFontSize(9.5); doc.setTextColor(...DARK); doc.setFont('helvetica', 'normal');
  doc.text(verdictLines, margin + 4, y + 16);
  y += verdictH + 8;

  // ── Footer on all pages ──
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7); doc.setTextColor(180, 190, 210); doc.setFont('helvetica', 'normal');
    doc.text(`Monarch Intelligence · ${report.company?.name} · Confidential`, margin, 292);
    doc.text(`Page ${i} of ${pageCount}`, W - margin - 20, 292);
  }

  const filename = `monarch_${(report.company?.name || 'report').toLowerCase().replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
  return filename;
}
