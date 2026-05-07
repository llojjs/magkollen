import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TextInput, Pressable, ScrollView, Text } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { saveDailyInfo, loadDailyInfo, DailyInfo } from '@/storage';
import { useRouter } from 'expo-router';
import Stepper from '@/components/ui/stepper';

export default function DailyDrinksScreen() {
  const router = useRouter();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const [coffee, setCoffee] = useState<number>(0);
  const [water, setWater] = useState<number>(0);
  const [alcohol, setAlcohol] = useState<number>(0);
  const [otherDrinks, setOtherDrinks] = useState<Array<{ id: string; name: string; amount: number }>>([]);
  const [newDrinkName, setNewDrinkName] = useState<string>('');
  const [showAddInput, setShowAddInput] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      const all = await loadDailyInfo();
      const dateKey = date.slice(0, 10);
      const existing = all.find((d) => d.date.slice(0, 10) === dateKey);
      if (existing) {
        if (typeof existing.coffee === 'number') setCoffee(existing.coffee);
        if (typeof existing.water === 'number') setWater(existing.water);
        if (typeof existing.alcohol === 'number') setAlcohol(existing.alcohol);
        if (Array.isArray(existing.otherDrinks)) setOtherDrinks(existing.otherDrinks as any);
      }
    })();
  }, [date]);

  async function onSave() {
    // merge with any existing daily info for this date
    const all = await loadDailyInfo();
    const dateKey = date.slice(0, 10);
    const existing = all.find((d) => d.date.slice(0, 10) === dateKey);
    const merged: DailyInfo = {
      date,
      coffee: coffee ?? existing?.coffee ?? 0,
      water: water ?? existing?.water ?? 0,
      alcohol: alcohol ?? existing?.alcohol ?? 0,
      otherDrinks: otherDrinks.length ? otherDrinks : existing?.otherDrinks,
      stress: existing?.stress ?? 0,
      sleepHours: existing?.sleepHours ?? 0,
      exercise: existing?.exercise ?? false,
      foodNotes: existing?.foodNotes,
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
          <Text style={styles.cardTitle}>Dryck</Text>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Kaffe (koppar)</Text>
            <Stepper value={coffee} onChange={setCoffee} />
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Vatten (glas)</Text>
            <Stepper value={water} onChange={setWater} />
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Alkohol (enheter)</Text>
            <Stepper value={alcohol} onChange={setAlcohol} />
          </View>

          <View style={{ marginTop: 12 }}>
            {otherDrinks.map((drink) => (
              <View key={drink.id} style={[styles.row, { marginTop: 12 }]}> 
                <Text style={styles.rowLabel}>{drink.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Stepper
                    value={drink.amount}
                    onChange={(n) => {
                      if (n <= 0) {
                        setOtherDrinks((d) => d.filter((x) => x.id !== drink.id));
                      } else {
                        setOtherDrinks((d) => d.map((x) => (x.id === drink.id ? { ...x, amount: n } : x)));
                      }
                    }}
                  />
                </View>
              </View>
            ))}

            <Text style={[styles.label, { marginBottom: 8, marginTop: 12 }]}>Lägg till annan dryck</Text>
            {showAddInput ? (
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <TextInput style={[styles.dateInput, { flex: 1 }]} value={newDrinkName} onChangeText={setNewDrinkName} placeholder="Skriv namn på drycken" placeholderTextColor="#B6B1AA" />
                <Pressable onPress={() => {
                  if (!newDrinkName.trim()) return;
                  setOtherDrinks((d) => [...d, { id: String(Date.now()), name: newDrinkName.trim(), amount: 1 }]);
                  setNewDrinkName('');
                  setShowAddInput(false);
                }} style={styles.addButton}>
                  <Text style={{ color: '#55786C', fontWeight: '700' }}>Lägg till</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable onPress={() => setShowAddInput(true)} style={{ alignSelf: 'flex-start' }}>
                <Text style={{ color: '#55786C', fontWeight: '700' }}>+ Lägg till ny</Text>
              </Pressable>
            )}
          </View>
        </View>

        <Pressable style={styles.saveButton} onPress={onSave}>
          <Text style={styles.saveButtonText}>Spara dryck</Text>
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
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 },
  rowLabel: { color: '#1F2F35', fontSize: 15 },
  addButton: { height: 36, borderRadius: 18, backgroundColor: '#E5EFE8', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  saveButton: { marginTop: 18, backgroundColor: '#80A98A', borderRadius: 18, paddingVertical: 16, alignItems: 'center' },
  saveButtonText: { color: '#FFFFFF', fontWeight: '700' },
});
