import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, ScrollView, Text } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { saveDailyInfo, loadDailyInfo, DailyInfo } from '@/storage';
import { useRouter } from 'expo-router';
import SliderBar from '@/components/ui/sliderbar';

export default function DailyWellbeingScreen() {
  const router = useRouter();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [stress, setStress] = useState<number>(0);
  const [sleepHours, setSleepHours] = useState<number>(0);
  const [exercise, setExercise] = useState<boolean>(false);
  const [locked, setLocked] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      const all = await loadDailyInfo();
      const dateKey = date.slice(0, 10);
      const existing = all.find((d) => d.date.slice(0, 10) === dateKey);
      if (existing) {
        // prefill values and lock if wellbeing already saved
        if (typeof existing.stress === 'number') setStress(existing.stress);
        if (typeof existing.sleepHours === 'number') setSleepHours(existing.sleepHours);
        if (typeof existing.exercise === 'boolean') setExercise(existing.exercise);
        if (existing.wellbeingSaved) {
          setLocked(true);
        }
      }
    })();
  }, [date]);

  async function onSave() {
    const all = await loadDailyInfo();
    const dateKey = date.slice(0, 10);
    const existing = all.find((d) => d.date.slice(0, 10) === dateKey);
    const merged: DailyInfo = {
      date,
      coffee: existing?.coffee ?? 0,
      water: existing?.water ?? 0,
      alcohol: existing?.alcohol ?? 0,
      otherDrinks: existing?.otherDrinks,
      stress: stress ?? existing?.stress ?? 0,
      sleepHours: sleepHours ?? existing?.sleepHours ?? 0,
      exercise: exercise ?? existing?.exercise ?? false,
      wellbeingSaved: true,
      foodNotes: existing?.foodNotes,
    };
    await saveDailyInfo(merged);
    router.push('/');
  }

  return (
    <ThemedView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.label}>Datum</Text>
        <Text style={styles.dateInput}>{date}</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Välmående</Text>

          <View style={styles.rowWithBar}>
            <Text style={styles.rowLabel}>Stress</Text>
            <Text style={styles.valueLabel}>{stress}/10</Text>
          </View>
          <SliderBar min={0} max={10} value={stress} onChange={(v) => { if (!locked) setStress(v); }} disabled={locked} />

          <View style={styles.rowWithBar}>
            <Text style={styles.rowLabel}>Sömn</Text>
            <Text style={styles.valueLabel}>{sleepHours}h</Text>
          </View>
          <SliderBar min={0} max={24} value={sleepHours} onChange={(v) => { if (!locked) setSleepHours(v); }} disabled={locked} />

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Motion idag?</Text>
            <Pressable onPress={() => { if (!locked) setExercise(!exercise); }} style={styles.switchWrap}>
              <View style={[styles.switchTrack, { backgroundColor: exercise ? '#80A98A' : '#DDD6CE' }]}>
                <View style={[styles.switchThumb, { left: exercise ? 22 : 2 }]} />
              </View>
            </Pressable>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
          {locked ? (
            <Pressable style={[styles.saveButton, { backgroundColor: '#E5DED5' }]} onPress={() => setLocked(false)}>
              <Text style={styles.saveButtonText}>Redigera</Text>
            </Pressable>
          ) : (
            <Pressable style={styles.saveButton} onPress={onSave}>
              <Text style={styles.saveButtonText}>Spara välmående</Text>
            </Pressable>
          )}
        </View>

        <View style={{ height: 48 }} />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FBF9F4' },
  content: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 40, alignSelf: 'center', width: '100%', maxWidth: 1000 },
  label: { color: '#55786C', marginTop: 8, marginBottom: 6 },
  dateInput: { color: '#1F2F35', padding: 12 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 20, marginTop: 14, borderWidth: 1, borderColor: '#E5DED5' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1F2F35' },
  rowWithBar: { marginTop: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { color: '#1F2F35', fontSize: 15 },
  valueLabel: { color: '#1F2F35', fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 },
  switchWrap: { padding: 6 },
  switchTrack: { width: 46, height: 26, borderRadius: 16, padding: 2, position: 'relative' },
  switchThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFFFFF', position: 'absolute', top: 2 },
  saveButton: { marginTop: 18, backgroundColor: '#80A98A', borderRadius: 18, paddingVertical: 16, alignItems: 'center' },
  saveButtonText: { color: '#FFFFFF', fontWeight: '700' },
});
