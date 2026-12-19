import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, ScrollView, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme as T } from '@/constants/theme';

export function Screen({ children, contentStyle, header }: { children: React.ReactNode; contentStyle?: StyleProp<ViewStyle>; header?: React.ReactNode }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: T.colors.background }} edges={['top']}>
      {header}
      <ScrollView contentContainerStyle={[s.content, contentStyle]} showsVerticalScrollIndicator={false}>{children}</ScrollView>
    </SafeAreaView>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

// Balon bicara ala Duolingo: karakter di sebelah kiri, ekor menunjuk ke karakter.
export function Bubble({ children, style, tail = 'left' }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; tail?: 'left' | 'bottom' | 'none' }) {
  return (
    <View style={[s.bubble, style]}>
      {tail !== 'none' && <View style={tail === 'left' ? s.tailL : s.tailB} />}
      {children}
    </View>
  );
}

// Muncul halus: naik sedikit sambil memudar masuk. Dipakai agar layar terasa mulus.
export function Appear({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 380, delay, useNativeDriver: true }).start(); }, [v, delay]);
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }]}>{children}</Animated.View>;
}

type Look = { bg: string; bd: string; fg: string };
const V: Record<'green' | 'red' | 'blue' | 'gold' | 'white', Look> = {
  green: { bg: T.colors.primary, bd: T.colors.primaryDark, fg: T.colors.background },
  red: { bg: T.colors.red, bd: T.colors.redDark, fg: T.colors.background },
  blue: { bg: T.colors.blue, bd: T.colors.blueDark, fg: T.colors.background },
  gold: { bg: T.colors.gold, bd: T.colors.goldDark, fg: T.colors.background },
  white: { bg: '#FFFFFF', bd: '#BDBDBD', fg: T.colors.primaryDark },
};
export function Btn({ label, onPress, disabled, variant = 'green', style }: { label: string; onPress: () => void; disabled?: boolean; variant?: keyof typeof V; style?: StyleProp<ViewStyle> }) {
  const c = V[variant];
  return (
    <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [s.btn, { backgroundColor: disabled ? T.colors.line : c.bg, borderBottomColor: disabled ? '#2B3A42' : c.bd, borderBottomWidth: pressed ? 2 : 5, transform: [{ translateY: pressed ? 3 : 0 }] }, style]}>
      <Text style={[s.bt, { color: disabled ? '#5B6F78' : c.fg }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  content: { padding: 18, paddingBottom: 34, gap: 16 },
  card: { backgroundColor: T.colors.surface, borderRadius: T.radius.lg, padding: 16, borderWidth: 2, borderBottomWidth: 4, borderColor: T.colors.line },
  btn: { borderRadius: 16, paddingVertical: 15, paddingHorizontal: 22, alignItems: 'center' },
  bt: { fontWeight: '900', fontSize: 16, letterSpacing: 1 },
  bubble: { borderWidth: 2, borderColor: T.colors.line, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 18, backgroundColor: T.colors.background, justifyContent: 'center' },
  tailL: { position: 'absolute', left: -9, top: 30, width: 16, height: 16, backgroundColor: T.colors.background, borderLeftWidth: 2, borderBottomWidth: 2, borderColor: T.colors.line, transform: [{ rotate: '45deg' }] },
  tailB: { position: 'absolute', bottom: -9, alignSelf: 'center', width: 16, height: 16, backgroundColor: T.colors.background, borderRightWidth: 2, borderBottomWidth: 2, borderColor: T.colors.line, transform: [{ rotate: '45deg' }] },
});
