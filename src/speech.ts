/* eslint-disable @typescript-eslint/no-explicit-any */
// Dibungkus agar aplikasi tidak crash di Expo Go (modul native tidak tersedia di sana).
let mod: any = null;
try { mod = require('expo-speech-recognition'); } catch { mod = null; }
export const speechModule: any = mod ? mod.ExpoSpeechRecognitionModule : null;
export const useSpeechEvent: (name: string, cb: (e: any) => void) => void = mod ? mod.useSpeechRecognitionEvent : () => {};
