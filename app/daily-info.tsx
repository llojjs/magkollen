import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TextInput, Button, Switch } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { saveDailyInfo, loadDailyInfo, DailyInfo } from '@/storage';
import { useRouter } from 'expo-router';

export default function DailyInfoScreen() {
  const router = useRouter();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [coffee, setCoffee] = useState('0');
  const [water, setWater] = useState('0');
  const [alcohol, setAlcohol] = useState('0');
  const [otherCaffeine, setOtherCaffeine] = useState(false);
  const [stress, setStress] = useState('5');
  const [sleepHours, setSleepHours] = useState('8');
  const [exercise, setExercise] = useState(false);
  const [foodNotes, setFoodNotes] = useState('');

  useEffect(() => {
    (async () => {
      const all = await loadDailyInfo();
      const existing = all.find((d) => d.date.slice(0, 10) === date);
      if (existing) {
        setCoffee(String(existing.coffee));
        setWater(String(existing.water));
        setAlcohol(String(existing.alcohol));
        setOtherCaffeine(Boolean(existing.otherCaffeine));
        setStress(String(existing.stress));
        setSleepHours(String(existing.sleepHours));
        setExercise(Boolean(existing.exercise));
        setFoodNotes(existing.foodNotes || '');
      }
    })();
  }, [date]);

  async function onSave() {
    const info: DailyInfo = {
      date,
      coffee: Number(coffee) || 0,
      water: Number(water) || 0,
      alcohol: Number(alcohol) || 0,
      otherCaffeine,
      stress: Number(stress) || 0,
      sleepHours: Number(sleepHours) || 0,
      exercise,
      foodNotes,
    };
    await saveDailyInfo(info);
    router.push('/');
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Logga daglig info</ThemedText>
      <ThemedText>Datum (YYYY-MM-DD)</ThemedText>
      <TextInput style={styles.input} value={date} onChangeText={setDate} />

      <ThemedText>Kaffe, antal koppar</ThemedText>
      <TextInput style={styles.input} keyboardType="numeric" value={coffee} onChangeText={setCoffee} />

      <ThemedText>Vatten, antal glas</ThemedText>
      <TextInput style={styles.input} keyboardType="numeric" value={water} onChangeText={setWater} />

      <ThemedText>Alkohol, antal enheter</ThemedText>
      <TextInput style={styles.input} keyboardType="numeric" value={alcohol} onChangeText={setAlcohol} />

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <ThemedText>Annan koffein</ThemedText>
        <Switch value={otherCaffeine} onValueChange={setOtherCaffeine} />
      </View>

      <ThemedText>Stress (0–10)</ThemedText>
      <TextInput style={styles.input} keyboardType="numeric" value={stress} onChangeText={setStress} />

      <ThemedText>Sömn, timmar</ThemedText>
      <TextInput style={styles.input} keyboardType="numeric" value={sleepHours} onChangeText={setSleepHours} />

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <ThemedText>Motion idag</ThemedText>
        <Switch value={exercise} onValueChange={setExercise} />
      </View>

      <ThemedText>Matanteckningar</ThemedText>
      <TextInput style={[styles.input, { height: 100 }]} multiline value={foodNotes} onChangeText={setFoodNotes} />

      <View style={{ marginTop: 12 }}>
        <Button title="Spara daglig info" onPress={onSave} />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 8 },
  input: { backgroundColor: '#fff', padding: 8, borderRadius: 8 },
});
