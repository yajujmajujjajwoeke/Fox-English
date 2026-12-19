import { UNITS, Pair } from './units';
export type Q = { t: 'c' | 't' | 'a' | 's' | 'm'; p: string; q?: string; a: string; o?: string[]; b?: string[]; tr?: string; r?: boolean; m?: Pair[] };
export const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
export function shuf<T>(a: T[]): T[] { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }
const ALL: Pair[] = UNITS.flatMap(u => u.words);
const ALLS: Pair[] = UNITS.flatMap(u => u.sents);
const opts = (c: string, side: 0 | 1, w: Pair) => shuf([c, ...shuf(ALL.filter(x => x[side] !== c && x !== w)).slice(0, 3).map(x => x[side])]);
const choose = (w: Pair, side: 0 | 1): Q => side
  ? { t: 'c', p: 'Pilih terjemahan yang benar', q: w[1], a: w[0], o: opts(w[0], 0, w) }
  : { t: 'c', p: 'Pilih terjemahan yang benar', q: w[0], a: w[1], o: opts(w[1], 1, w) };
// Soal cocokkan pasangan: 4 pasang [Inggris, Indonesia], ditampilkan dalam dua kolom acak.
const match = (ws: Pair[]): Q => ({ t: 'm', p: 'Ketuk pasangan yang cocok', a: ws.map(x => x[0]).join(', '), m: ws });
const typed = (w: Pair): Q => ({ t: 't', p: 'Ketik dalam bahasa Inggris:', q: w[1], a: w[0] });
const speak = (a: string, tr: string): Q => ({ t: 's', p: 'Ucapkan dengan lantang:', a, tr });
const arrange = (s: Pair): Q => {
  const ws = s[0].split(' ');
  const ex = shuf(ALLS.flatMap(x => x[0].split(' ')).filter(x => !ws.includes(x))).slice(0, 2);
  return { t: 'a', p: 'Susun kalimat ini ke bahasa Inggris:', q: s[1], a: s[0], b: shuf([...ws, ...ex]) };
};
const R = [
  ['c0', 'c1', 'm', 'c1', 'c0', 'c1'],
  ['c1', 'm', 'c0', 'c1', 't', 't', 't'],
  ['c0', 't', 'a', 'm', 'c1', 't', 'c0', 'a'],
  ['s', 't', 'm', 's', 'a', 't', 'ss', 's'],
  ['c0', 'm', 't', 's', 'c1', 't', 's', 'a', 'ss'],
];
export function buildLevel(n: number): Q[] {
  const u = UNITS[Math.floor(n / 5)], sh = shuf(u.words), ss = shuf(u.sents);
  let wi = 0, si = 0; const out: Q[] = [];
  for (const r of R[n % 5]) {
    if (r === 'm') out.push(match(shuf(u.words).slice(0, 4)));
    else if (r === 'a') out.push(arrange(ss[si++ % 2]));
    else if (r === 'ss') { const t = ss[si++ % 2]; out.push(speak(t[0], t[1])); }
    else {
      const w = sh[wi++ % 6];
      out.push(r === 'c0' ? choose(w, 0) : r === 'c1' ? choose(w, 1) : r === 't' ? typed(w) : speak(w[0], w[1]));
    }
  }
  return out;
}
export const mixQ = (): Q[] => {
  const base = shuf(ALL).slice(0, 8).map((w, i) => (i % 3 === 0 ? choose(w, 0) : i % 3 === 1 ? choose(w, 1) : typed(w)));
  return [...base.slice(0, 3), match(shuf(ALL).slice(8, 12)), ...base.slice(3)];
};
export function judge(q: Q, val: string): boolean {
  if (q.t === 'm') return val === 'ok';
  if (q.t === 's') { const tw = norm(q.a).split(' '), sw = norm(val).split(' '); return tw.filter(w => sw.includes(w)).length / tw.length >= 0.8; }
  return norm(val) === norm(q.a);
}
