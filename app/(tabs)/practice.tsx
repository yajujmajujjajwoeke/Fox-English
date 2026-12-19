import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Appear, Bubble, Card, Screen } from '@/components/ui';
import { Mascot } from '@/components/Mascot';
import { theme as T } from '@/constants/theme';
import { UNITS } from '@/data/units';
import { useProgress } from '@/store/useProgress';
const WORDS = UNITS.flatMap(u => u.words);
export default function Practice() {
  const mis = useProgress(p => p.mis), due = Object.values(mis).filter(m => m.due <= Date.now()).length;
  const [q, setQ] = useState(''), k = q.toLowerCase().trim();
  const list = WORDS.filter(w => !k || w[0].includes(k) || w[1].toLowerCase().includes(k)).slice(0, 40);
  const items: [string, string, string, () => void][] = [
    ['🔁', 'Ulas Kesalahan', due ? `${due} soal siap diulang` : 'Belum ada soal untuk diulas 🎉', () => { if (due) router.push({ pathname: '/lesson', params: { mode: 'rev' } }); }],
    ['🎲', 'Latihan Acak', '8 soal dari semua unit', () => router.push({ pathname: '/lesson', params: { mode: 'mix' } })],
  ];
  return (
    <Screen>
      <View style={s.hero}><Mascot size={140} /><Bubble style={{ flex: 1 }}><Text style={s.title}>Latihan Cepat</Text><Text style={s.sub}>Pilih latihan atau cari kata di kamus.</Text></Bubble></View>
      {items.map(([e, t, d, f], i) => <Appear key={t} delay={120 + i * 110}><Pressable onPress={f}><Card><View style={s.row}><Text style={{ fontSize: 28 }}>{e}</Text><View style={{ flex: 1 }}><Text style={s.name}>{t}</Text><Text style={s.sub}>{d}</Text></View><Text style={s.arrow}>›</Text></View></Card></Pressable></Appear>)}
      <Text style={s.name}>📖 Kamus</Text>
      <TextInput value={q} onChangeText={setQ} placeholder="Cari kata Inggris atau Indonesia…" placeholderTextColor={T.colors.muted} style={s.input} autoCapitalize="none" />
      {list.map(w => <View key={w[0]} style={s.word}><Text style={s.name}>{w[0]}</Text><Text style={s.sub}>{w[1]}</Text></View>)}
    </Screen>
  );
}
const s = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  title: { fontSize: 22, fontWeight: '900', color: T.colors.ink }, name: { fontWeight: '900', fontSize: 16, color: T.colors.ink }, sub: { color: T.colors.muted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 }, arrow: { fontSize: 26, color: T.colors.muted },
  input: { backgroundColor: T.colors.surface, borderWidth: 2, borderColor: T.colors.line, borderRadius: 16, padding: 14, fontSize: 16, color: T.colors.ink },
  word: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: T.colors.surface, borderRadius: 14, padding: 14, borderWidth: 2, borderColor: T.colors.line },
});
