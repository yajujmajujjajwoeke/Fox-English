import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, View } from 'react-native';
const F = {
  idle: require('../../assets/fox/idle.webp'),
  open: require('../../assets/fox/open.webp'),
  blink: require('../../assets/fox/blink.webp'),
  sorrow: require('../../assets/fox/sorrow.webp'),
};
type Frame = keyof typeof F;
export type Mood = 'idle' | 'joy' | 'sorrow';
const KEYS = Object.keys(F) as Frame[];

// Fox: maskot utama. Ukuran gambar eksplisit (bukan absoluteFill) agar tampil benar di APK.
// Gerak: napas + melayang pelan, kedip acak, mulut bergerak saat bicara, lompat kecil saat benar, geleng saat salah.
export function Teacher({ size = 150, talking = false, mood = 'idle', float = true }: { size?: number; talking?: boolean; mood?: Mood; float?: boolean }) {
  const [cur, setCur] = useState<Frame>('idle');
  const bob = useRef(new Animated.Value(0)).current, breathe = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current, shake = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0.85)).current, squash = useRef(new Animated.Value(1)).current;
  useEffect(() => { Animated.spring(pop, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }).start(); }, [pop]);
  useEffect(() => {
    if (!float) return;
    const l = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 5, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(bob, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    const b = Animated.loop(Animated.sequence([
      Animated.timing(breathe, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(breathe, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    l.start(); b.start();
    return () => { l.stop(); b.stop(); };
  }, [bob, breathe, float]);
  // Ekspresi
  useEffect(() => {
    if (talking) return;
    setCur(mood === 'joy' ? 'open' : mood === 'sorrow' ? 'sorrow' : 'idle');
    if (mood === 'joy') Animated.sequence([Animated.timing(hop, { toValue: -16, duration: 150, easing: Easing.out(Easing.quad), useNativeDriver: true }), Animated.spring(hop, { toValue: 0, friction: 4, tension: 120, useNativeDriver: true })]).start();
    if (mood === 'sorrow') Animated.sequence([-7, 7, -5, 5, 0].map(v => Animated.timing(shake, { toValue: v, duration: 60, useNativeDriver: true }))).start();
  }, [mood, talking, hop, shake]);
  // Bicara: mulut membuka-menutup dengan ritme acak
  useEffect(() => {
    if (!talking) return;
    let on = false; let t: ReturnType<typeof setTimeout> | undefined; let alive = true;
    const tick = () => {
      if (!alive) return;
      on = !on; setCur(on ? 'open' : 'idle');
      Animated.spring(squash, { toValue: on ? 1.035 : 1, friction: 6, tension: 200, useNativeDriver: true }).start();
      t = setTimeout(tick, 100 + Math.random() * 90);
    };
    tick();
    return () => { alive = false; if (t) clearTimeout(t); squash.setValue(1); };
  }, [talking, squash]);
  // Kedip
  useEffect(() => {
    if (talking || mood !== 'idle') return;
    let t: ReturnType<typeof setTimeout> | undefined; let t2: ReturnType<typeof setTimeout> | undefined; let alive = true;
    const loop = () => {
      t = setTimeout(() => {
        if (!alive) return;
        setCur('blink'); t2 = setTimeout(() => { if (alive) setCur('idle'); loop(); }, 140);
      }, 2600 + Math.random() * 2400);
    };
    loop();
    return () => { alive = false; if (t) clearTimeout(t); if (t2) clearTimeout(t2); };
  }, [talking, mood]);
  const scale = Animated.multiply(Animated.multiply(pop, squash), breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] }));
  return (
    <View style={{ width: size, height: size, flexShrink: 0 }}>
      <Animated.View style={{ width: size, height: size, transform: [{ translateY: Animated.add(bob, hop) }, { translateX: shake }, { scale }] }}>
        {KEYS.map(k => (
          <Image key={k} source={F[k]} fadeDuration={0} style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, resizeMode: 'contain', opacity: cur === k ? 1 : 0 }} />
        ))}
      </Animated.View>
    </View>
  );
}
