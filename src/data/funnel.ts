// Growth-funnel model for the GenImage case study demo. Illustrative defaults, not GenImage data.
export const RATES = [
  { key: 'install', label: 'Visitors who install', to: 'Installs', min: 1, max: 100, def: 20 },
  { key: 'create', label: 'Installs that make a first creation', to: 'First creation', min: 1, max: 100, def: 40 },
  { key: 'paid', label: 'First creators who pay', to: 'Paid', min: 1, max: 100, def: 5 },
  { key: 'retain', label: 'Payers still paying after 30 days', to: 'Still paying after 30 days', min: 1, max: 100, def: 60 },
] as const;
export const VISITORS = { min: 10000, max: 1000000, step: 10000, def: 100000 };

export type Inputs = { visitors: number; rates: number[] }; // rates in %, same order as RATES

export const stages = ({ visitors, rates }: Inputs) =>
  rates.reduce<number[]>((acc, r) => [...acc, acc[acc.length - 1] * (r / 100)], [visitors]);
export const paying = (i: Inputs) => stages(i)[RATES.length];

// "+10%" for every lever: 10% more visitors, or 10 more percentage points on a rate (capped at 100%).
// A relative +10% on any rate would add exactly the same users as +10% visitors, so it could never pick a lever.
export const levers = (i: Inputs) => {
  const base = paying(i);
  const out = [{ label: '10% more visitors', from: i.visitors, to: i.visitors * 1.1, gain: paying({ ...i, visitors: i.visitors * 1.1 }) - base, isRate: false }];
  RATES.forEach((r, k) => {
    const to = Math.min(100, i.rates[k] + 10);
    const rates = i.rates.map((v, j) => (j === k ? to : v));
    out.push({ label: r.label, from: i.rates[k], to, gain: paying({ ...i, rates }) - base, isRate: true });
  });
  return out.sort((a, b) => b.gain - a.gain);
};
export const DEFAULTS: Inputs = { visitors: VISITORS.def, rates: RATES.map((r) => r.def) };

export const fmtN = (v: number) => Math.round(v).toLocaleString('en-US');
export const leverSentence = (l: ReturnType<typeof levers>[number]) => l.isRate
  ? `${l.label}: ${l.from}% → ${l.to}% adds ${fmtN(l.gain)} paying users.`
  : `${l.label} adds ${fmtN(l.gain)} paying users.`;
// The biggest-lever note; names a tie instead of silently picking one
export const leverNote = (lv: ReturnType<typeof levers>) => {
  const ties = lv.slice(1).filter((l) => Math.round(l.gain) === Math.round(lv[0].gain) && lv[0].gain > 0);
  return leverSentence(lv[0]) + (ties.length ? ` Tied with: ${ties.map((l) => l.label.toLowerCase()).join(', ')}.` : '');
};
