import React, { useState } from 'react';
import { Image, Pressable, Share, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Icon } from '@/components/Icon';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { Btn, Screen } from '@/components/ui';
import { Mascot } from '@/components/Mascot';
import { theme as T } from '@/constants/theme';
import { UNITS } from '@/data/units';
import { currentLevel, league, useProgress } from '@/store/useProgress';
const GOAL = 50;
export default function Profile() {
  const p = useProgress(), [name, setName] = useState(p.name), [edit, setEdit] = useState(false);
  const c = currentLevel(p.done), u = UNITS[Math.floor(c / 5)];
  const lv = Object.keys(p.done).length, perfect = Object.values(p.done).filter(x => x === 3).length;
  const stars = Object.values(p.done).reduce((a, b) => a + b, 0);
  const gx = p.dayXp.d === new Date().toDateString() ? p.dayXp.x : 0;
  const handle = p.name.toLowerCase().replace(/\s+/g, '') || 'teman';
  const pick = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (!r.canceled) p.setPhoto(r.assets[0].uri);
  };
  const share = () => {
    Share.share({ message: `Aku sudah menyelesaikan ${lv} level di Fox English bersama Fox! ${p.xp} XP, streak ${p.streak} hari 🔥` }).catch(() => undefined);
  };
  const B: [string, string, boolean][] = [
    ['🌱', 'Langkah Pertama', lv >= 1], ['🌳', '10 Level', lv >= 10], ['🏔️', 'Setengah Jalan', lv >= 50], ['👑', 'Master Fox', lv >= 100],
    ['⭐', '100 XP', p.xp >= 100], ['🌟', '1000 XP', p.xp >= 1000], ['🔥', 'Streak 7', p.best >= 7], ['🏅', 'Sempurna', perfect >= 1],
    ['🥇', '10 Bintang 3', perfect >= 10], ['✅', '50 Benar', p.cor >= 50], ['🎯', '500 Benar', p.cor >= 500], ['🌍', '20 Unit', lv >= 100],
  ];
  const sum: [string, string][] = [['🔥', `${p.streak} hari`], ['🎓', `Level ${c + 1}`], ['🏅', league(p.xp)], ['⚡', `${p.xp} XP`], ['✅', `${p.cor} benar`], ['🏆', `Streak ${p.best}`]];
  const header = (
    <View style={s.hd}>
      <View style={{ width: 40 }} />
      <Text style={s.hdt} numberOfLines={1}>{p.name}</Text>
      <Pressable hitSlop={12} style={{ width: 40, alignItems: 'flex-end' }} onPress={() => { if (edit) p.setName(name); setEdit(!edit); }}>
        <Icon name={edit ? 'check' : 'gear'} size={26} color={edit ? T.colors.primary : T.colors.muted} />
      </Pressable>
    </View>
  );
  return (
    <Screen header={header} contentStyle={{ padding: 0, paddingBottom: 34 }}>
      <LinearGradient colors={['#2B8DB8', '#1B5F80']} style={s.panel}>
        {p.photo
          ? <Image source={{ uri: p.photo }} style={s.photo} />
          : <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, alignItems: 'center' }}><Mascot size={260} mood="joy" /></View>}
        <Pressable onPress={pick} style={s.plus}><Icon name="camera" size={24} color={T.colors.background} /></Pressable>
      </LinearGradient>

      <View style={s.pad}>
        {edit && (
          <View style={s.card}>
            <Text style={s.label}>NAMA PANGGILAN</Text>
            <TextInput value={name} onChangeText={setName} maxLength={16} style={s.input} placeholder="Nama kamu" placeholderTextColor={T.colors.muted} />
            <View style={s.row2}>
              <Text style={s.gt}>Efek suara</Text>
              <Switch value={p.sound} onValueChange={p.setSound} trackColor={{ false: T.colors.line, true: T.colors.primary }} thumbColor="#fff" />
            </View>
            {p.photo ? <Btn label="PAKAI FOX LAGI" variant="blue" onPress={() => p.setPhoto(null)} /> : null}
          </View>
        )}
        <Text style={s.handle}>@{handle} · BERGABUNG SEJAK {p.joined || new Date().getFullYear()}</Text>

        <View style={s.stats}>
          <View style={s.st}><Text style={{ fontSize: 30 }}>🇺🇸</Text><Text style={s.sl}>Kursus</Text></View>
          <View style={s.st}><Text style={s.sv}>{lv}</Text><Text style={s.sl}>Level</Text></View>
          <View style={s.st}><Text style={s.sv}>{stars}</Text><Text style={s.sl}>Bintang</Text></View>
        </View>

        <View style={s.row}>
          <Pressable onPress={share} style={({ pressed }) => [s.ghost, { flex: 1 }, pressed && { transform: [{ translateY: 2 }], borderBottomWidth: 2 }]}>
            <Icon name="share" size={24} color={T.colors.primary} /><Text style={s.ghostT}>BAGIKAN PROGRES</Text>
          </Pressable>
          <Pressable onPress={pick} style={({ pressed }) => [s.ghost, { width: 62 }, pressed && { transform: [{ translateY: 2 }], borderBottomWidth: 2 }]}>
            <Icon name="image" size={26} color={T.colors.primary} />
          </Pressable>
        </View>

        <View style={s.cont}>
          <View style={s.fox}><Mascot size={118} /></View>
          <Text style={s.ct}>Lanjutkan belajarmu!</Text>
          <Text style={s.cs}>UNIT {Math.floor(c / 5) + 1} · {u.name.toUpperCase()}</Text>
          <Btn label="LANJUTKAN" variant="blue" style={{ marginTop: 22 }} onPress={() => router.push({ pathname: '/lesson', params: { n: String(c) } })} />
        </View>

        <Text style={s.sec}>RINGKASAN</Text>
        <View style={s.grid}>
          {sum.map(([e, v]) => <View key={e} style={s.sm}><Text style={{ fontSize: 26 }}>{e}</Text><Text style={s.smv}>{v}</Text></View>)}
        </View>
        <View style={s.card}>
          <View style={s.row2}><Text style={s.gt}>Target hari ini</Text><Text style={[s.gt, { color: T.colors.gold }]}>{Math.min(gx, GOAL)} / {GOAL} XP</Text></View>
          <View style={s.pb}><View style={[s.pf, { width: `${Math.min(100, (gx / GOAL) * 100)}%` }]} /></View>
        </View>

        <View style={s.row2}><Text style={s.sec}>PENCAPAIAN</Text><Text style={s.sl}>{B.filter(b => b[2]).length}/{B.length}</Text></View>
        <View style={s.grid}>
          {B.map(([e, t, ok]) => (
            <View key={t} style={[s.bd, ok ? { borderColor: T.colors.gold, backgroundColor: '#3A3220' } : { opacity: 0.5 }]}>
              <Text style={{ fontSize: 32 }}>{ok ? e : '🔒'}</Text><Text style={s.bt}>{t}</Text>
            </View>
          ))}
        </View>
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({
  hd: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: T.colors.line },
  hdt: { flex: 1, textAlign: 'center', color: T.colors.ink, fontSize: 21, fontWeight: '900' },
  panel: { height: 270, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  photo: { position: 'absolute', bottom: 40, width: 190, height: 190, borderRadius: 95, borderWidth: 5, borderColor: '#fff' },
  plus: { position: 'absolute', right: 18, bottom: 16, width: 46, height: 46, borderRadius: 23, backgroundColor: '#fff', borderBottomWidth: 4, borderBottomColor: '#BDBDBD', alignItems: 'center', justifyContent: 'center' },
  pad: { paddingHorizontal: 20, gap: 16 },
  handle: { color: T.colors.muted, fontWeight: '800', letterSpacing: 0.8, fontSize: 14 },
  stats: { flexDirection: 'row' }, st: { flex: 1, gap: 2 }, sv: { color: T.colors.ink, fontSize: 28, fontWeight: '900' }, sl: { color: T.colors.muted, fontSize: 15, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 12 }, row2: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ghost: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 58, borderRadius: 16, borderWidth: 2, borderBottomWidth: 4, borderColor: T.colors.line, backgroundColor: T.colors.background },
  ghostT: { color: T.colors.ink, fontWeight: '900', letterSpacing: 1, fontSize: 15 },
  cont: { backgroundColor: T.colors.surface, borderRadius: 24, padding: 20, borderWidth: 2, borderColor: T.colors.line, overflow: 'hidden' },
  fox: { position: 'absolute', right: 6, top: 4 },
  ct: { color: T.colors.ink, fontSize: 22, fontWeight: '900', paddingRight: 120 }, cs: { color: T.colors.muted, fontWeight: '800', letterSpacing: 0.8, marginTop: 8, paddingRight: 120 },
  sec: { color: T.colors.muted, fontSize: 15, fontWeight: '900', letterSpacing: 1.5, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  sm: { width: '48%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }, smv: { color: T.colors.ink, fontSize: 19, fontWeight: '800' },
  card: { backgroundColor: T.colors.surface, borderRadius: 18, padding: 16, gap: 10, borderWidth: 2, borderBottomWidth: 4, borderColor: T.colors.line },
  label: { color: T.colors.muted, fontWeight: '900', letterSpacing: 1, fontSize: 12 },
  input: { borderWidth: 2, borderColor: T.colors.line, borderRadius: 14, padding: 14, fontSize: 18, color: T.colors.ink, backgroundColor: T.colors.background },
  gt: { color: T.colors.ink, fontWeight: '900', fontSize: 16 },
  pb: { height: 14, borderRadius: 8, backgroundColor: T.colors.line, overflow: 'hidden' }, pf: { height: '100%', backgroundColor: T.colors.gold, borderRadius: 8 },
  bd: { width: '31%', flexGrow: 1, borderRadius: 16, borderWidth: 2, borderColor: T.colors.line, padding: 10, alignItems: 'center', backgroundColor: T.colors.surface }, bt: { fontSize: 11, fontWeight: '800', color: T.colors.ink, textAlign: 'center' },
});
