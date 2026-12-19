import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/Icon';
import { theme as T } from '@/constants/theme';
import { Btn, Bubble } from '@/components/ui';
import { Teacher, Mood } from '@/components/Teacher';
import { speechModule, useSpeechEvent } from '@/speech';
import { Q, buildLevel, judge, mixQ, norm, shuf } from '@/data/engine';
import { useProgress } from '@/store/useProgress';
import { play } from '@/sfx';

const ERR: Record<string, string> = {
  'not-allowed': 'Izin mikrofon ditolak. Aktifkan di Pengaturan HP, atau pilih “Lewati”.',
  'service-not-allowed': 'Layanan suara HP belum aktif. Aktifkan Google di pengaturan, atau pilih “Lewati”.',
  'no-speech': 'Tidak ada suara terdengar. Coba lagi.',
  network: 'Pengenalan suara di HP ini butuh internet.',
  'audio-capture': 'Mikrofon tidak ditemukan.',
  'language-not-supported': 'Bahasa Inggris belum tersedia di pengenal suara HP ini.',
};
const CHEERS = ['Mantap!', 'Bagus!', 'Hebat!', 'Luar biasa!', 'Keren banget!', 'Sempurna!'];

// Baris khas Duolingo: karakter di kiri, balon bicara berisi kata/kalimat di kanan.
// Fox hanya dipasang untuk kata pendek (dan dibuat besar). Teks panjang tampil di balon penuh tanpa Fox.
const isShort = (t: string, sub?: string) => t.length <= 16 && t.trim().split(/\s+/).length <= 2 && (!sub || sub.length <= 22);
function Row({ text, sub, mood, talking }: { text: string; sub?: string; mood: Mood; talking: boolean }) {
  if (!isShort(text, sub)) {
    return (
      <Bubble tail="none">
        <Text style={s.bubbleText}>{text}</Text>
        {sub ? <Text style={s.bubbleSub}>{sub}</Text> : null}
      </Bubble>
    );
  }
  return (
    <View style={s.row}>
      <Teacher size={150} talking={talking} mood={mood} />
      <Bubble style={{ flex: 1 }}>
        <Text style={s.bubbleText}>{text}</Text>
        {sub ? <Text style={s.bubbleSub}>{sub}</Text> : null}
      </Bubble>
    </View>
  );
}

function Opt({ label, state, onPress, disabled }: { label: string; state: 'idle' | 'sel' | 'ok' | 'bad'; onPress: () => void; disabled: boolean }) {
  const look = state === 'sel' ? { borderColor: T.colors.primary, backgroundColor: T.colors.primarySoft } : state === 'ok' ? { borderColor: T.colors.green, backgroundColor: T.colors.greenSoft } : state === 'bad' ? { borderColor: T.colors.red, backgroundColor: T.colors.redSoft } : null;
  const col = state === 'sel' ? T.colors.primary : state === 'ok' ? T.colors.green : state === 'bad' ? T.colors.red : T.colors.ink;
  return (
    <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [s.opt, look, pressed && { transform: [{ translateY: 2 }], borderBottomWidth: 2 }]}>
      <Text style={[s.ot, { color: col }]}>{label}</Text>
    </Pressable>
  );
}

// Soal "Ketuk pasangan yang cocok": dua kolom (Indonesia | Inggris), ketuk satu dari tiap kolom.
function Match({ q, locked, onDone }: { q: Q; locked: boolean; onDone: (errors: number) => void }) {
  const pairs = q.m ?? [];
  const [colL] = useState(() => shuf(pairs.map((_, i) => i))), [colR] = useState(() => shuf(pairs.map((_, i) => i)));
  const [sel, setSel] = useState<{ side: 0 | 1; id: number } | null>(null);
  const [got, setGot] = useState<number[]>([]), [wrong, setWrong] = useState<{ side: 0 | 1; id: number }[]>([]), [errs, setErrs] = useState(0);
  const tm = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => { if (tm.current) clearTimeout(tm.current); }, []);
  const tap = (side: 0 | 1, id: number) => {
    if (locked || wrong.length || got.includes(id)) return;
    if (!sel || sel.side === side) { setSel(sel && sel.side === side && sel.id === id ? null : { side, id }); return; }
    if (sel.id === id) {
      const ng = [...got, id]; setGot(ng); setSel(null);
      if (ng.length === pairs.length) onDone(errs); else void play('tik');
    } else {
      setWrong([sel, { side, id }]); setSel(null); setErrs(errs + 1); void play('salah');
      tm.current = setTimeout(() => setWrong([]), 650);
    }
  };
  const col = (side: 0 | 1, ids: number[]) => (
    <View style={{ flex: 1, gap: 12 }}>
      {ids.map(id => {
        const done = got.includes(id), isSel = !!sel && sel.side === side && sel.id === id, isBad = wrong.some(w => w.side === side && w.id === id);
        const look = isBad ? { borderColor: T.colors.red, backgroundColor: T.colors.redSoft } : isSel ? { borderColor: T.colors.primary, backgroundColor: T.colors.primarySoft } : null;
        const colr = isBad ? T.colors.red : isSel ? T.colors.primary : T.colors.ink;
        return (
          <Pressable key={id} disabled={done} onPress={() => tap(side, id)} style={({ pressed }) => [s.mt, look, done && { opacity: 0.3 }, pressed && { transform: [{ translateY: 2 }], borderBottomWidth: 2 }]}>
            <Text style={[s.mtt, { color: colr }]}>{side === 0 ? pairs[id][1] : pairs[id][0]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
  return <View style={{ flexDirection: 'row', gap: 12, marginTop: 24 }}>{col(0, colL)}{col(1, colR)}</View>;
}

function Speak({ onText, locked, onListen }: { onText: (t: string) => void; locked: boolean; onListen: (b: boolean) => void }) {
  const [on, setOn] = useState(false), [msg, setMsg] = useState('Ketuk mik lalu bicara');
  const ring = useRef(new Animated.Value(0)).current;
  useSpeechEvent('start', () => { setOn(true); onListen(true); setMsg('Mendengarkan… ucapkan sekarang'); });
  useSpeechEvent('end', () => { setOn(false); onListen(false); });
  useSpeechEvent('result', e => { const t: string | undefined = e.results?.[0]?.transcript; if (t && e.isFinal) { setMsg(`Terdengar: “${t}”`); onText(t); } });
  useSpeechEvent('error', e => { setOn(false); onListen(false); setMsg(ERR[e.error] ?? 'Mik tidak bisa dipakai. Coba lagi atau pilih “Lewati”.'); });
  useEffect(() => {
    if (!on) { ring.setValue(0); return; }
    const l = Animated.loop(Animated.timing(ring, { toValue: 1, duration: 1000, useNativeDriver: true })); l.start(); return () => l.stop();
  }, [on, ring]);
  useEffect(() => () => { try { speechModule?.abort(); } catch { /* ignore */ } }, []);
  const press = async () => {
    if (!speechModule) { setMsg('Fitur suara butuh APK hasil build (bukan Expo Go). Pilih “Lewati”.'); return; }
    try {
      if (!speechModule.isRecognitionAvailable()) { setMsg('HP ini belum punya layanan pengenal suara. Pilih “Lewati”.'); return; }
      const p = await speechModule.requestPermissionsAsync();
      if (!p.granted) { setMsg(ERR['not-allowed']); return; }
      speechModule.start({ lang: 'en-US', interimResults: false });
    } catch { setMsg('Mik tidak bisa dipakai. Coba lagi atau pilih “Lewati”.'); }
  };
  return (
    <View style={{ alignItems: 'center', marginTop: 28 }}>
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={[s.ring, { opacity: ring.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }), transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] }) }] }]} />
        <Pressable onPress={locked ? undefined : press} style={[s.mic, on && { backgroundColor: T.colors.red, borderBottomColor: T.colors.redDark }]}>
          <Icon name="mic" size={38} color={T.colors.background} />
        </Pressable>
      </View>
      <Text style={s.hint}>{msg}</Text>
    </View>
  );
}

function Arrange({ q, onChange, locked }: { q: Q; onChange: (v: string) => void; locked: boolean }) {
  const [sel, setSel] = useState<number[]>([]); const b = q.b ?? [];
  const set = (x: number[]) => { void play('tik'); setSel(x); onChange(x.map(i => b[i]).join(' ')); };
  return (
    <View>
      <View style={s.ans}>{sel.map(i => <Pressable key={i} disabled={locked} style={s.tile} onPress={() => set(sel.filter(x => x !== i))}><Text style={s.tt}>{b[i]}</Text></Pressable>)}</View>
      <View style={s.bank}>{b.map((w, i) => <Pressable key={i} disabled={locked || sel.includes(i)} style={[s.tile, sel.includes(i) && { opacity: 0.25 }]} onPress={() => set([...sel, i])}><Text style={s.tt}>{w}</Text></Pressable>)}</View>
    </View>
  );
}

function Piece({ i }: { i: number }) {
  const y = useRef(new Animated.Value(-40)).current, { width, height } = Dimensions.get('window');
  useEffect(() => { Animated.timing(y, { toValue: height + 40, duration: 2200 + (i % 5) * 300, delay: (i % 6) * 150, useNativeDriver: true }).start(); }, [y, height, i]);
  return <Animated.Text style={{ position: 'absolute', top: 0, left: (i * 53) % (width - 30), fontSize: 24, transform: [{ translateY: y }, { rotate: `${i * 40}deg` }] }}>{['🎉', '⭐', '✨', '💚', '🎊'][i % 5]}</Animated.Text>;
}

function Stat({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <View style={[s.sc, { borderColor: color }]}>
      <Text style={[s.scl, { backgroundColor: color }]}>{label}</Text>
      <Text style={[s.scv, { color }]}>{value}</Text>
    </View>
  );
}

function Result({ stars, xp, bad, total, title }: { stars: number; xp: number; bad: number; total: number; title: string }) {
  const a = useRef(new Animated.Value(0)).current, b = useRef(new Animated.Value(0)).current, c = useRef(new Animated.Value(0)).current, t = useRef(new Animated.Value(0)).current, cnt = useRef(new Animated.Value(0)).current;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = cnt.addListener(({ value }) => setShown(Math.round(value)));
    Animated.spring(t, { toValue: 1, friction: 4, useNativeDriver: true }).start();
    Animated.stagger(300, [a, b, c].slice(0, stars).map(v => Animated.spring(v, { toValue: 1, friction: 4, useNativeDriver: true }))).start();
    Animated.timing(cnt, { toValue: xp, duration: 1200, useNativeDriver: false }).start();
    return () => cnt.removeListener(id);
  }, [a, b, c, t, cnt, stars, xp]);
  const acc = Math.round((Math.max(0, total - bad) / Math.max(total, 1)) * 100);
  return (
    <View style={{ flex: 1, backgroundColor: T.colors.background }}>
      {Array.from({ length: 18 }).map((_, i) => <Piece key={i} i={i} />)}
      <SafeAreaView style={{ flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center' }}>
        <Teacher size={240} mood="joy" />
        <Animated.Text style={[s.rt, { transform: [{ scale: t }] }]}>{title} selesai!</Animated.Text>
        <View style={{ flexDirection: 'row', gap: 6, marginVertical: 14 }}>{[a, b, c].map((v, i) => <Animated.Text key={i} style={{ fontSize: 52, opacity: i < stars ? v : 0.2, transform: [{ scale: i < stars ? v : 1 }] }}>⭐</Animated.Text>)}</View>
        <View style={{ flexDirection: 'row', gap: 12, alignSelf: 'stretch' }}>
          <Stat color={T.colors.gold} label="TOTAL XP" value={`⚡ ${shown}`} />
          <Stat color={T.colors.green} label="AKURASI" value={`🎯 ${acc}%`} />
        </View>
        <Text style={s.rs}>Salah {bad}x{stars < 3 ? ' · Ulangi level untuk 3 bintang' : ' · Sempurna!'}</Text>
        <Btn label="LANJUTKAN" onPress={() => router.back()} style={{ alignSelf: 'stretch', marginTop: 22 }} />
      </SafeAreaView>
    </View>
  );
}

export default function Lesson() {
  const { n, mode } = useLocalSearchParams<{ n?: string; mode?: string }>();
  const lvl = mode ? -1 : Number(n ?? 0);
  const insets = useSafeAreaInsets();
  const init = useMemo<Q[]>(() => mode === 'rev'
    ? Object.values(useProgress.getState().mis).filter(m => m.due <= Date.now()).slice(0, 10).map(m => ({ ...m.q, r: undefined }))
    : mode === 'mix' ? mixQ() : buildLevel(lvl), [mode, lvl]);
  const total = init.length;
  const [queue, setQueue] = useState<Q[]>(init), [step, setStep] = useState(0), [ok, setOk] = useState(0), [bad, setBad] = useState(0), [combo, setCombo] = useState(0);
  const [val, setVal] = useState(''), [res, setRes] = useState<boolean | null>(null), [fin, setFin] = useState<{ stars: number; xp: number } | null>(null), [cheer, setCheer] = useState('');
  const [talk, setTalk] = useState(false), [listening, setListening] = useState(false);
  const prog = useRef(new Animated.Value(0)).current, enter = useRef(new Animated.Value(0)).current, slide = useRef(new Animated.Value(1)).current;
  useEffect(() => { Animated.timing(prog, { toValue: ok / Math.max(total, 1), duration: 350, useNativeDriver: false }).start(); }, [ok, total, prog]);
  useEffect(() => { if (total === 0) router.back(); }, [total]);
  useEffect(() => { enter.setValue(0); Animated.spring(enter, { toValue: 1, friction: 8, tension: 70, useNativeDriver: true }).start(); }, [step, enter]);
  useEffect(() => { if (res === null) return; slide.setValue(0); Animated.spring(slide, { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }).start(); }, [res, slide]);
  // Fox "membacakan" soal setiap kali soal baru muncul.
  useEffect(() => { setTalk(true); const id = setTimeout(() => setTalk(false), 1400); return () => clearTimeout(id); }, [step]);
  const q = queue[0];
  if (fin) return <Result stars={fin.stars} xp={fin.xp} bad={bad} total={total} title={lvl >= 0 ? `Level ${lvl + 1}` : 'Latihan'} />;
  if (!q) return null;
  const check = (v?: string) => {
    const good = judge(q, v ?? val); setRes(good); void play(good ? 'benar' : 'salah');
    if (good) { setCombo(combo + 1); setCheer(CHEERS[Math.min(combo, CHEERS.length - 1)]); useProgress.getState().right(q); }
    else { setBad(bad + 1); setCombo(0); setCheer(''); useProgress.getState().wrong(q); }
  };
  const next = () => {
    const rest = queue.slice(1); let nq = rest, nok = ok;
    if (res) nok = ok + 1; else if (!q.r) nq = [...rest, { ...q, r: true }]; else nok = ok + 1; // salah: diulang 1x saja
    setOk(nok); setQueue(nq); setVal(''); setRes(null); setCheer(''); setStep(step + 1);
    if (!nq.length) {
      const stars = bad === 0 ? 3 : bad <= 2 ? 2 : 1, xp = total * 10 + stars * 5;
      useProgress.getState().finish(lvl, stars, xp, Math.max(0, total - bad)); setFin({ stars, xp }); void play('selesai');
    }
  };
  const finishMatch = (errors: number) => {
    setRes(true); void play('benar');
    if (errors > 0) { setBad(bad + 1); setCombo(0); setCheer('Selesai!'); }
    else { setCombo(combo + 1); setCheer(CHEERS[Math.min(combo, CHEERS.length - 1)]); }
  };
  const mood: Mood = res === true ? 'joy' : res === false ? 'sorrow' : 'idle';
  const talking = talk || listening;
  // Kata di balon: soal pilihan ganda lama (tersimpan di Ulas Kesalahan) belum punya field q.
  const old = q.t === 'c' && !q.q ? q.p.match(/“(.+)”/) : null;
  const title = old ? 'Pilih terjemahan yang benar' : q.p;
  const hasFoot = res !== null || (q.t !== 's' && q.t !== 'm');
  return (
    <View style={{ flex: 1, backgroundColor: T.colors.background }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={s.top}>
            <Pressable onPress={() => router.back()} hitSlop={12}><Icon name="close" size={32} color={T.colors.muted} /></Pressable>
            <View style={{ flex: 1 }}>
              <Text style={[s.combo, { opacity: combo >= 2 ? 1 : 0 }]}>KOMBO x{Math.max(combo, 2)}</Text>
              <View style={s.bar}>
                <Animated.View style={[s.fill, { backgroundColor: combo >= 2 ? T.colors.gold : T.colors.primary, width: prog.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
                <View style={s.shine} />
              </View>
            </View>
          </View>
          <Animated.ScrollView key={step} style={{ flex: 1, opacity: enter.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }} contentContainerStyle={{ padding: 20, paddingBottom: 30 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={s.h}>{title}</Text>
            {q.t === 'c' && (
              <>
                <Row text={q.q ?? (old ? old[1] : '')} mood={mood} talking={talking} />
                <View style={{ marginTop: 30 }}>
                  {q.o!.map(o => {
                    const picked = val === o, right = norm(o) === norm(q.a);
                    const st = res !== null ? (picked ? (res ? 'ok' : 'bad') : !res && right ? 'ok' : 'idle') : picked ? 'sel' : 'idle';
                    return <Opt key={o} label={o} state={st} disabled={res !== null} onPress={() => { void play('tik'); setVal(o); }} />;
                  })}
                </View>
              </>
            )}
            {q.t === 't' && (
              <>
                <Row text={q.q ?? ''} mood={mood} talking={talking} />
                <TextInput style={s.input} value={val} onChangeText={setVal} editable={res === null} autoCapitalize="none" autoCorrect={false} placeholder="Tulis di sini…" placeholderTextColor={T.colors.muted} onSubmitEditing={() => { if (val.trim() && res === null) check(); }} />
              </>
            )}
            {q.t === 'a' && (
              <>
                <Row text={q.q ?? ''} mood={mood} talking={talking} />
                <Arrange q={q} onChange={setVal} locked={res !== null} />
              </>
            )}
            {q.t === 'm' && (
              <>
                <Match q={q} locked={res !== null} onDone={finishMatch} />
              </>
            )}
            {q.t === 's' && (
              <>
                <Row text={q.a} sub={q.tr} mood={mood} talking={talking} />
                <Speak locked={res !== null} onListen={setListening} onText={t => { setVal(t); check(t); }} />
                <Pressable onPress={() => check(q.a)} disabled={res !== null}><Text style={s.skip}>LEWATI (TANPA MIKROFON)</Text></Pressable>
              </>
            )}
          </Animated.ScrollView>
          {hasFoot && (
            <Animated.View style={[s.foot, res === true && s.footOk, res === false && s.footBad, { paddingBottom: Math.max(insets.bottom, 12) + 8, opacity: slide.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1], extrapolate: 'clamp' }), transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [36, 0] }) }] }]}>
              {res !== null && (
                <View style={s.fbRow}>
                  <View style={[s.badge, { backgroundColor: res ? T.colors.green : T.colors.red }]}><Icon name={res ? 'check' : 'close'} size={24} color={T.colors.background} stroke={3} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.fb, { color: res ? T.colors.green : T.colors.red }]}>{res ? cheer : 'Jawaban benar:'}</Text>
                    {!res && <Text style={s.fbAns}>{q.a}</Text>}
                    {!res && <Text style={s.fbNote}>{q.r ? 'Tidak apa-apa, kita lanjut!' : 'Tenang, soal ini muncul sekali lagi.'}</Text>}
                  </View>
                  {res && <Text style={s.xpTag}>+10 XP</Text>}
                </View>
              )}
              {res === null ? <Btn label="PERIKSA" disabled={!val.trim()} onPress={() => check()} /> : <Btn label="LANJUTKAN" variant={res ? 'green' : 'red'} onPress={next} />}
            </Animated.View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'flex-end', gap: 14, paddingHorizontal: 16, paddingTop: 6, paddingBottom: 8 },
  combo: { color: T.colors.gold, fontWeight: '900', fontSize: 17, marginBottom: 2, marginLeft: 4 },
  bar: { height: 18, borderRadius: 9, backgroundColor: T.colors.line, overflow: 'hidden', justifyContent: 'center' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 9 },
  shine: { height: 4, marginHorizontal: 10, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.28)', marginTop: -5 },
  h: { fontSize: 26, fontWeight: '900', color: T.colors.ink, marginBottom: 18, marginTop: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  bubbleText: { fontSize: 22, fontWeight: '700', color: T.colors.ink }, bubbleSub: { color: T.colors.muted, marginTop: 4, fontSize: 15 },
  opt: { borderWidth: 2, borderBottomWidth: 4, borderColor: T.colors.line, borderRadius: 16, paddingVertical: 16, paddingHorizontal: 14, marginVertical: 6, backgroundColor: T.colors.background, alignItems: 'center' },
  ot: { fontSize: 19, fontWeight: '700' },
  input: { borderWidth: 2, borderColor: T.colors.line, borderRadius: 16, padding: 16, fontSize: 19, backgroundColor: T.colors.surface, color: T.colors.ink, marginTop: 26 },
  ans: { minHeight: 64, flexDirection: 'row', flexWrap: 'wrap', gap: 8, borderTopWidth: 2, borderBottomWidth: 2, borderColor: T.colors.line, paddingVertical: 10, marginVertical: 22 },
  bank: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  tile: { paddingVertical: 11, paddingHorizontal: 15, borderWidth: 2, borderBottomWidth: 4, borderColor: T.colors.line, borderRadius: 14, backgroundColor: T.colors.surface },
  tt: { fontSize: 18, fontWeight: '700', color: T.colors.ink },
  mt: { minHeight: 76, borderWidth: 2, borderBottomWidth: 4, borderColor: T.colors.line, borderRadius: 16, backgroundColor: T.colors.background, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  mtt: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  mic: { width: 88, height: 88, borderRadius: 44, backgroundColor: T.colors.primary, borderBottomWidth: 6, borderBottomColor: T.colors.primaryDark, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 88, height: 88, borderRadius: 44, backgroundColor: T.colors.red },
  hint: { textAlign: 'center', color: T.colors.muted, marginTop: 14, paddingHorizontal: 10 },
  skip: { textAlign: 'center', color: T.colors.muted, fontWeight: '800', letterSpacing: 1, marginTop: 22 },
  foot: { paddingHorizontal: 18, paddingTop: 16, borderTopWidth: 2, borderColor: T.colors.line, gap: 14 },
  footOk: { backgroundColor: '#1E3328', borderColor: '#1E3328' }, footBad: { backgroundColor: T.colors.redSoft, borderColor: T.colors.redSoft },
  fbRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  fb: { fontSize: 24, fontWeight: '900' }, fbAns: { color: T.colors.red, fontSize: 16, fontWeight: '700', marginTop: 2 }, fbNote: { color: T.colors.red, opacity: 0.8, marginTop: 2 },
  xpTag: { color: T.colors.green, fontWeight: '900', fontSize: 16 },
  rt: { fontSize: 30, fontWeight: '900', color: T.colors.gold, marginTop: 6, textAlign: 'center' },
  rs: { color: T.colors.muted, marginTop: 14, fontWeight: '700' },
  sc: { flex: 1, borderWidth: 2, borderRadius: 16, overflow: 'hidden', backgroundColor: T.colors.background },
  scl: { color: T.colors.background, fontWeight: '900', fontSize: 12, textAlign: 'center', paddingVertical: 5, letterSpacing: 1 },
  scv: { fontSize: 24, fontWeight: '900', textAlign: 'center', paddingVertical: 14 },
});
