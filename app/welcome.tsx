import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bubble, Btn } from '@/components/ui';
import { Teacher } from '@/components/Teacher';
import { theme as T } from '@/constants/theme';
import { useProgress } from '@/store/useProgress';
// Layar sambutan: hitam + oranye (identitas Fox English). Isi aplikasi memakai abu gelap.
export default function Welcome() {
  const [talk, setTalk] = useState(true);
  const fox = useRef(new Animated.Value(0)).current, up = useRef(new Animated.Value(0)).current, glow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(fox, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }).start();
    Animated.timing(up, { toValue: 1, duration: 650, delay: 250, useNativeDriver: true }).start();
    const g = Animated.loop(Animated.sequence([Animated.timing(glow, { toValue: 1, duration: 2200, useNativeDriver: true }), Animated.timing(glow, { toValue: 0, duration: 2200, useNativeDriver: true })]));
    g.start();
    const id = setTimeout(() => setTalk(false), 2800);
    return () => { clearTimeout(id); g.stop(); };
  }, [fox, up, glow]);
  const rise = (d: number) => ({ opacity: up, transform: [{ translateY: up.interpolate({ inputRange: [0, 1], outputRange: [d, 0] }) }] });
  return (
    <View style={{ flex: 1, backgroundColor: '#0B0B0B' }}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={s.center}>
          <Animated.Text style={[s.brand, rise(-14)]}>Fox English</Animated.Text>
          <Animated.View style={[{ alignSelf: 'stretch' }, rise(10)]}>
            <Bubble tail="bottom" style={s.bub}><Text style={s.bt}>Hai! Aku Fox, teman belajar bahasa Inggrismu. Yuk belajar bareng!</Text></Bubble>
          </Animated.View>
          <View style={{ marginTop: 18, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={[s.glow, { opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }), transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.06] }) }] }]} />
            <Animated.View style={{ transform: [{ scale: fox }] }}><Teacher size={270} talking={talk} /></Animated.View>
          </View>
        </View>
        <Animated.View style={[s.panel, rise(30)]}>
          <Text style={s.h}>Belajar bahasa Inggris, gratis dan seru!</Text>
          <Text style={s.p}>100 level dengan soal pilih arti, susun kata, ketik, dan bicara bersama Fox.</Text>
          <Btn label="MULAI BELAJAR" onPress={() => { useProgress.getState().onboard(); router.replace('/'); }} />
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}
const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  brand: { color: T.colors.primary, fontSize: 36, fontWeight: '900', marginBottom: 22, letterSpacing: 0.5 },
  bub: { alignSelf: 'stretch' }, bt: { color: T.colors.ink, fontSize: 19, fontWeight: '700', textAlign: 'center' },
  glow: { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: 'rgba(255,138,0,0.14)' },
  panel: { paddingHorizontal: 24, paddingBottom: 20, gap: 12 },
  h: { color: T.colors.ink, fontSize: 24, fontWeight: '900', textAlign: 'center' }, p: { color: T.colors.muted, textAlign: 'center', marginBottom: 8 },
});
