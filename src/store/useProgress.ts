import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Q } from '@/data/engine';
const KEY = 'fox-english-progress-v1';
export type Mis = { q: Q; bx: number; due: number };
type Data = { name: string; photo: string | null; onboarded: boolean; xp: number; streak: number; best: number; last: string; done: Record<number, number>; mis: Record<string, Mis>; dayXp: { d: string; x: number }; cor: number; joined: number; sound: boolean };
type Actions = { hydrated: boolean; hydrate: () => Promise<void>; setName: (n: string) => void; setPhoto: (p: string | null) => void; setSound: (v: boolean) => void; onboard: () => void; finish: (n: number, stars: number, xp: number, correct: number) => void; right: (q: Q) => void; wrong: (q: Q) => void };
const init: Data = { name: 'Teman', photo: null, onboarded: false, xp: 0, streak: 0, best: 0, last: '', done: {}, mis: {}, dayXp: { d: '', x: 0 }, cor: 0, joined: 0, sound: true };
const pick = (s: Data): Data => ({ name: s.name, photo: s.photo, onboarded: s.onboarded, xp: s.xp, streak: s.streak, best: s.best, last: s.last, done: s.done, mis: s.mis, dayXp: s.dayXp, cor: s.cor, joined: s.joined, sound: s.sound });
const mk = (q: Q) => `${q.t}|${q.a}`;
export const currentLevel = (done: Record<number, number>) => { for (let i = 0; i < 100; i++) if (!done[i]) return i; return 99; };
export const league = (xp: number) => [[0, 'Bronze'], [300, 'Silver'], [1000, 'Gold'], [2500, 'Platinum'], [5000, 'Diamond']].filter(x => xp >= (x[0] as number)).pop()![1] as string;
export const useProgress = create<Data & Actions>((set, get) => {
  const commit = (p: Partial<Data>) => { set(p); void AsyncStorage.setItem(KEY, JSON.stringify(pick(get()))); };
  return {
    ...init, hydrated: false,
    hydrate: async () => { try { const raw = await AsyncStorage.getItem(KEY); set({ ...(raw ? { ...init, ...JSON.parse(raw) } : {}), hydrated: true }); } catch { set({ hydrated: true }); } },
    setName: name => commit({ name: name.trim().slice(0, 16) || 'Teman' }),
    setPhoto: photo => commit({ photo }),
    setSound: sound => commit({ sound }),
    onboard: () => commit({ onboarded: true, joined: new Date().getFullYear() }),
    finish: (n, stars, xp, correct) => {
      const s = get(), t = new Date().toDateString(), y = new Date(Date.now() - 864e5).toDateString();
      const streak = s.last === t ? s.streak : s.last === y ? s.streak + 1 : 1;
      const done = n >= 0 ? { ...s.done, [n]: Math.max(s.done[n] ?? 0, stars) } : s.done;
      commit({ done, xp: s.xp + xp, cor: s.cor + correct, streak, best: Math.max(s.best, streak), last: t, dayXp: { d: t, x: (s.dayXp.d === t ? s.dayXp.x : 0) + xp } });
    },
    right: q => { const s = get(), k = mk(q), m = s.mis[k]; if (!m) return; const mis = { ...s.mis }; const bx = m.bx + 1; if (bx >= 3) delete mis[k]; else mis[k] = { ...m, bx, due: Date.now() + 864e5 * (bx === 1 ? 1 : 4) }; commit({ mis }); },
    wrong: q => { const s = get(); commit({ mis: { ...s.mis, [mk(q)]: { q: { ...q, r: undefined }, bx: 0, due: Date.now() + 36e5 } } }); },
  };
});
