import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TextInput, Pressable, ScrollView, Text } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { saveDailyInfo, loadDailyInfo, DailyInfo } from '@/storage';
import { useRouter } from 'expo-router';

export default function DailyFoodScreen() {
  const router = useRouter();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [foodNotes, setFoodNotes] = useState<string>('');

  useEffect(() => {
    (async () => {
      const all = await loadDailyInfo();
      const dateKey = date.slice(0, 10);
      const existing = all.find((d) => d.date.slice(0, 10) === dateKey);
      if (existing && existing.foodNotes) setFoodNotes(existing.foodNotes);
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
      stress: existing?.stress ?? 0,
      sleepHours: existing?.sleepHours ?? 0,
      exercise: existing?.exercise ?? false,
      foodNotes: foodNotes ?? existing?.foodNotes,
    };
    await saveDailyInfo(merged);
    router.push('/');
  }

  return (
    <ThemedView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.label}>Datum</Text>
        <TextInput style={styles.dateInput} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" placeholderTextColor="#B6B1AA" />

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Mat</Text>
          <Text style={[styles.label, { marginTop: 12 }]}>Matanteckningar</Text>
          <TextInput multiline value={foodNotes} onChangeText={setFoodNotes} placeholder="Skriv vad du åt idag..." placeholderTextColor="#B6B1AA" style={styles.textArea} />
        </View>

        <Pressable style={styles.saveButton} onPress={onSave}>
          <Text style={styles.saveButtonText}>Spara mat</Text>
        </Pressable>

        <View style={{ height: 48 }} />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FBF9F4' },
  content: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 40, alignSelf: 'center', width: '100%', maxWidth: 1000 },
  label: { color: '#55786C', marginTop: 8, marginBottom: 6 },
  dateInput: { backgroundColor: '#FFFFFF', borderColor: '#E5DED5', borderWidth: 1, borderRadius: 14, padding: 14, color: '#1F2F35' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 20, marginTop: 14, borderWidth: 1, borderColor: '#E5DED5' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1F2F35' },
  textArea: { marginTop: 8, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5DED5', borderRadius: 14, padding: 14, minHeight: 100, textAlignVertical: 'top', color: '#1F2F35' },
  saveButton: { marginTop: 18, backgroundColor: '#80A98A', borderRadius: 18, paddingVertical: 16, alignItems: 'center' },
  saveButtonText: { color: '#FFFFFF', fontWeight: '700' },
});
