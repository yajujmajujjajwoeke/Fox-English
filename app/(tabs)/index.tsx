import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/ui';
import { Mascot } from '@/components/Mascot';
import { theme as T } from '@/constants/theme';
import { UNITS } from '@/data/units';
import { currentLevel, useProgress } from '@/store/useProgress';
const ICON = ['📖', '✏️', '🧩', '🎤', '🎁'], OFF = [0, 40, 60, 40, 0];
function Node({ n, i, d, lock, cur }: { n: number; i: number; d: number; lock: boolean; cur: boolean }) {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!cur) return;
    const l = Animated.loop(Animated.sequence([Animated.timing(pulse, { toValue: 1.08, duration: 700, useNativeDriver: true }), Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true })]));
    l.start(); return () => l.stop();
  }, [cur, pulse]);
  const chest = i === 4, bg = lock ? T.colors.line : chest ? T.colors.gold : T.colors.primary, bd = lock ? '#2B3A42' : chest ? T.colors.goldDark : T.colors.primaryDark;
  return (
    <Animated.View style={{ alignItems: 'center', marginVertical: 9, transform: [{ translateX: OFF[i] }, { scale: pulse }] }}>
      {cur && <View style={s.bubble}><Text style={s.bt}>MULAI</Text></View>}
      {cur && <View style={s.fox}><Mascot size={110} /></View>}
      <Pressable disabled={lock} onPress={() => router.push({ pathname: '/lesson', params: { n: String(n) } })} style={[s.node, { backgroundColor: bg, borderBottomColor: bd }]}>
        <Text style={[s.ni, lock && { opacity: 0.55 }]}>{lock ? '🔒' : d && i < 4 ? '✓' : ICON[i]}</Text>
      </Pressable>
      {d ? <Text style={{ fontSize: 12, marginTop: 2 }}>{'⭐'.repeat(d)}</Text> : null}
    </Animated.View>
  );
}
export default function Learn() {
  const done = useProgress(p => p.done), streak = useProgress(p => p.streak), xp = useProgress(p => p.xp), c = currentLevel(done);
  const header = (
    <View style={s.hd}>
      <View style={s.chip}><Text style={[s.chipT, { color: T.colors.orange }]}>🔥 {streak}</Text></View>
      <View style={s.chip}><Text style={[s.chipT, { color: T.colors.blue }]}>💎 {xp}</Text></View>
      <Text style={s.lv}>Level {c + 1}/100</Text>
    </View>
  );
  return (
    <Screen header={header}>
      {UNITS.map((u, ui) => (
        <View key={u.name}>
          <View style={s.ub}>
            <View><Text style={s.us}>UNIT {ui + 1} · LEVEL {ui * 5 + 1}–{ui * 5 + 5}</Text><Text style={s.un}>{u.name}</Text></View>
            <Text style={{ fontSize: 32 }}>{u.emoji}</Text>
          </View>
          <View style={{ alignItems: 'center', paddingVertical: 8 }}>
            {[0, 1, 2, 3, 4].map(i => { const n = ui * 5 + i, d = done[n] ?? 0; return <Node key={n} n={n} i={i} d={d} lock={n > c && !d} cur={n === c} />; })}
          </View>
        </View>
      ))}
    </Screen>
  );
}
const s = StyleSheet.create({
  hd: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 6 },
  chip: { backgroundColor: T.colors.surface, borderRadius: 14, borderWidth: 2, borderColor: T.colors.line, paddingVertical: 7, paddingHorizontal: 14 }, chipT: { fontWeight: '900', fontSize: 16 },
  lv: { marginLeft: 'auto', color: T.colors.muted, fontWeight: '800' },
  ub: { backgroundColor: T.colors.banner, borderBottomWidth: 5, borderBottomColor: T.colors.bannerDark, borderRadius: 18, padding: 14, paddingHorizontal: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  us: { color: 'rgba(255,255,255,0.85)', fontWeight: '800', fontSize: 12, letterSpacing: 0.5 }, un: { color: '#fff', fontSize: 20, fontWeight: '900' },
  node: { width: 72, height: 66, borderRadius: 36, borderBottomWidth: 7, alignItems: 'center', justifyContent: 'center' }, ni: { fontSize: 28, color: '#fff', fontWeight: '900' },
  bubble: { backgroundColor: T.colors.background, borderWidth: 2, borderColor: T.colors.line, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 3, marginBottom: 5 }, bt: { color: T.colors.primary, fontWeight: '900', fontSize: 13, letterSpacing: 1 },
  fox: { position: 'absolute', left: -122, top: 0 },
});
