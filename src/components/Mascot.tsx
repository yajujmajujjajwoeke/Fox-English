import React from 'react';
import { Mood, Teacher } from './Teacher';
// Maskot aplikasi: Fox (rubah oranye).
export function Mascot({ size = 90, mood = 'idle', talking = false }: { size?: number; mood?: Mood; talking?: boolean }) {
  return <Teacher size={size} mood={mood} talking={talking} />;
}
