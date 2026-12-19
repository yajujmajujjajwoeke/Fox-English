import React from 'react';
import { Redirect, Tabs } from 'expo-router';
import { Text } from 'react-native';
import { theme as T } from '@/constants/theme';
import { useProgress } from '@/store/useProgress';
// Emoji dipakai sebagai ikon tab: pasti tampil di semua HP tanpa font ikon.
const icon = (e: string) => ({ focused }: { focused: boolean }) => <Text style={{ fontSize: 24, opacity: focused ? 1 : 0.5 }}>{e}</Text>;
export default function TabLayout() {
  const hydrated = useProgress(s => s.hydrated), on = useProgress(s => s.onboarded);
  if (!hydrated) return null;
  if (!on) return <Redirect href="/welcome" />;
  return (
    <Tabs screenOptions={{ headerShown: false, animation: 'fade', tabBarActiveTintColor: T.colors.primary, tabBarInactiveTintColor: T.colors.muted, tabBarStyle: { height: 70, paddingTop: 8, paddingBottom: 10, borderTopColor: T.colors.line, borderTopWidth: 2, backgroundColor: T.colors.background }, tabBarLabelStyle: { fontWeight: '800', fontSize: 11 } }}>
      <Tabs.Screen name="index" options={{ title: 'Belajar', tabBarIcon: icon('🗺️') }} />
      <Tabs.Screen name="practice" options={{ title: 'Latihan', tabBarIcon: icon('⚡') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: icon('👤') }} />
    </Tabs>
  );
}
