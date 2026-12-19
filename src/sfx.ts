import { Audio } from 'expo-av';
import { useProgress } from '@/store/useProgress';
const SRC = {
  benar: require('../assets/sfx/benar.wav'),
  salah: require('../assets/sfx/salah.wav'),
  selesai: require('../assets/sfx/selesai.wav'),
  tik: require('../assets/sfx/tik.wav'),
};
export type Sfx = keyof typeof SRC;
const cache: Partial<Record<Sfx, Audio.Sound>> = {};
let ready = false;
async function load(name: Sfx): Promise<Audio.Sound> {
  if (!ready) {
    await Audio.setAudioModeAsync({ playsInSilentModeIOS: true, shouldDuckAndroid: true, playThroughEarpieceAndroid: false, staysActiveInBackground: false } as Parameters<typeof Audio.setAudioModeAsync>[0]);
    ready = true;
  }
  let s = cache[name];
  if (!s) { const r = await Audio.Sound.createAsync(SRC[name], { volume: 1 }); s = r.sound; cache[name] = s; }
  return s;
}
// Dipanggil saat aplikasi mulai agar bunyi pertama tidak terlambat.
export function preload(): void { (Object.keys(SRC) as Sfx[]).forEach(n => { load(n).catch(() => undefined); }); }
export async function play(name: Sfx): Promise<void> {
  if (useProgress.getState().sound === false) return;
  try {
    const s = await load(name);
    await s.replayAsync();
  } catch {
    delete cache[name]; // muat ulang pada pemutaran berikutnya
  }
}
