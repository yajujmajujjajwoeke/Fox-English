import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { theme as T } from '@/constants/theme';
import { useProgress } from '@/store/useProgress';
import { preload } from '@/sfx';
export default function RootLayout() {
  const hydrate = useProgress(s => s.hydrate);
  useEffect(() => { void hydrate(); preload(); }, [hydrate]);
  return (<><StatusBar style="light" /><Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: T.colors.background } }}><Stack.Screen name="lesson" options={{ gestureEnabled: false, animation: 'fade_from_bottom' }} /></Stack></>);
}
