// Helpers for the "Can you beat ARIMA?" demo (BeatArima.astro), shared by the server render and the browser script.
export type Dm = { p: number; significant: boolean } | null;
export type Model = { model: string; rmse: number; mape: number; dm: Dm; yhat: number[] };
export type Series = { trainMax: number; abovePct: number; dates: string[]; actual: number[]; models: Model[] };

export const METHODS = [
  { key: '3', label: 'Method 3', detail: '(post-break CV)', note: 'Method 3 final test on the KSE-100: 150 trading days the models never saw.' },
  { key: '2', label: 'Method 2', detail: '(post-break 80/20)', note: 'Method 2 test on the KSE-100: the last 20% of the post-break sample, 300 trading days.' },
] as const;

export const fmt = (v: number, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

// Verdict from the two RMSEs (within 5% counts as "within"). A lower RMSE also reports the Diebold-Mariano result
// from the spreadsheet, or points to the report when the spreadsheet has no test for that pair.
export const verdict = (m: Model, arima: Model) => {
  const d = m.rmse / arima.rmse - 1, p = Math.abs(d) * 100, s = p < 1 ? p.toFixed(1) : String(Math.round(p));
  if (d >= 0) return d <= 0.05 ? `Within ${s}% of ARIMA` : `${s}% worse than ARIMA`;
  const sig = !m.dm ? ' — see the report for significance'
    : m.dm.significant ? ' — a significant difference (Diebold-Mariano test)' : ' — not a significant difference (Diebold-Mariano test)';
  return `${s}% lower RMSE than ARIMA${sig}`;
};

// Chart geometry: x is the trading-day number, y in index points on 5,000-point steps
export const geometry = (s: Series, m: Model) => {
  const arima = s.models[0];
  const all = [...s.actual, ...arima.yhat, ...m.yhat, s.trainMax];
  const y0 = Math.floor(Math.min(...all) / 5000) * 5000, y1 = Math.ceil(Math.max(...all) / 5000) * 5000;
  const N = s.dates.length;
  const x = (i: number) => (i / (N - 1)) * 100;
  const y = (v: number) => ((y1 - v) / (y1 - y0)) * 100;
  const pts = (vals: number[]) => vals.map((v, i) => `${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(' ');
  const step = y1 - y0 > 40000 ? 10000 : 5000;
  const ticks: number[] = [];
  for (let v = Math.ceil(y0 / step) * step; v <= y1; v += step) ticks.push(v);
  // A label at each new month; January also shows the year
  const months = s.dates.flatMap((d, i) => (i === 0 || d.slice(5, 7) !== s.dates[i - 1].slice(5, 7))
    ? [{ x: x(i), label: new Date(d + 'T00:00:00Z').toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }) + (d.slice(5, 7) === '01' ? ` ’${d.slice(2, 4)}` : '') }] : []);
  return { y, pts, ticks, months, maxY: y(s.trainMax) };
};

export const chartLabel = (s: Series, m: Model) =>
  `Line chart of ${s.dates.length} trading days, ${s.dates[0]} to ${s.dates[s.dates.length - 1]}: the actual close, ARIMA and ${m.model}, with the highest price in the training data (${fmt(s.trainMax)}) as a dashed line. ${Math.round(s.abovePct)}% of test days are above it. The data is in the table below.`;
