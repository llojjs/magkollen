import React, { useState } from 'react';
import { View, StyleSheet, TextInput, Pressable, ScrollView, Platform, Text } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { saveDailyInfo, loadDailyInfo, DailyInfo } from '@/storage';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import Stepper from '@/components/ui/stepper';
import SliderBar from '@/components/ui/sliderbar';

export default function DailyInfoScreen() {
  const router = useRouter();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  // Numbers for easier math with steppers/sliders
  const [coffee, setCoffee] = useState<number>(0);
  const [water, setWater] = useState<number>(0);
  const [alcohol, setAlcohol] = useState<number>(0);
  const [otherDrinks, setOtherDrinks] = useState<Array<{ id: string; name: string; amount: number }>>([]);
  const [newDrinkName, setNewDrinkName] = useState<string>('');
  const [showAddInput, setShowAddInput] = useState<boolean>(false);
  const [stress, setStress] = useState<number>(0);
  const [sleepHours, setSleepHours] = useState<number>(0);
  const [exercise, setExercise] = useState<boolean>(false);
  const [foodNotes, setFoodNotes] = useState<string>('');

  // NOTE: We intentionally do not auto-load saved values when opening this screen
  // to keep the form empty when the user returns. Loading previous entries
  // should be explicit (future enhancement).

  async function onSave() {
    const info: DailyInfo = {
      date,
      coffee,
      water,
      alcohol,
      otherDrinks: otherDrinks.length ? otherDrinks : undefined,
      stress,
      sleepHours,
      exercise,
      foodNotes,
    };
    await saveDailyInfo(info);
    router.push('/');
  }

  return (
    <ThemedView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <MaterialIcons name="arrow-back-ios" size={18} color="#55786C" />
          </Pressable>
          <Text style={styles.headerTitle}>Daglig info</Text>
        </View>

        {/* Date field */}
        <Text style={styles.label}>Datum</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.dateInput}
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#B6B1AA"
          />
        </View>

        {/* Dryck */}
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

          {/* Custom / andra drycker (direkt synliga) */}
          <View style={{ marginTop: 12 }}>
              {/* Existing custom drinks appear above the add-controls */}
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

              {/* Add new drink controls; collapse after add */}
              <Text style={[styles.label, { marginBottom: 8, marginTop: 12 }]}>Lägg till annan dryck</Text>
              {showAddInput ? (
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <TextInput
                    style={[styles.dateInput, { flex: 1 }]}
                    value={newDrinkName}
                    onChangeText={setNewDrinkName}
                    placeholder="Skriv namn på drycken"
                    placeholderTextColor="#B6B1AA"
                  />
                  <Pressable
                    onPress={() => {
                      if (!newDrinkName.trim()) return;
                      setOtherDrinks((d) => [...d, { id: String(Date.now()), name: newDrinkName.trim(), amount: 1 }]);
                      setNewDrinkName('');
                      setShowAddInput(false);
                    }}
                    style={styles.addButton}
                  >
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

        {/* Välmående */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Välmående</Text>

          <View style={styles.rowWithBar}>
            <Text style={styles.rowLabel}>Stress</Text>
            <Text style={styles.valueLabel}>{stress}/10</Text>
          </View>
          <SliderBar min={0} max={10} value={stress} onChange={setStress} />

          <View style={styles.rowWithBar}>
            <Text style={styles.rowLabel}>Sömn</Text>
            <Text style={styles.valueLabel}>{sleepHours}h</Text>
          </View>
          <SliderBar min={0} max={24} value={sleepHours} onChange={setSleepHours} />

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Motion idag?</Text>
            <Pressable onPress={() => setExercise(!exercise)} style={styles.switchWrap}>
              <View
                style={[
                  styles.switchTrack,
                  { backgroundColor: exercise ? '#80A98A' : '#DDD6CE' },
                ]}
              >
                <View style={[styles.switchThumb, { left: exercise ? 22 : 2 }]} />
              </View>
            </Pressable>
          </View>
        </View>

        {/* Mat */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Mat</Text>
          <Text style={[styles.label, { marginTop: 12 }]}>Matanteckningar</Text>
          <TextInput
            multiline
            value={foodNotes}
            onChangeText={setFoodNotes}
            placeholder="Skriv vad du åt idag..."
            placeholderTextColor="#B6B1AA"
            style={styles.textArea}
          />
        </View>

        <Pressable style={styles.saveButton} onPress={onSave}>
          <Text style={styles.saveButtonText}>Spara daglig info</Text>
        </Pressable>

        <View style={{ height: 48 }} />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FBF9F4' },
  content: {
    width: '100%',
    maxWidth: 920,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5DED5',
    marginBottom: 12,
  },
  backButton: { padding: 6, marginRight: 6 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#1F2F35' },
  label: { color: '#55786C', marginTop: 8, marginBottom: 6 },

  inputRow: { marginBottom: 8 },
  dateInput: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5DED5',
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    color: '#1F2F35',
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#E5DED5',
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1F2F35' },

  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 },
  rowLabel: { color: '#1F2F35', fontSize: 15 },
  valueLabel: { color: '#1F2F35', fontWeight: '700' },

  stepperRow: { flexDirection: 'row', alignItems: 'center' },
  stepperButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E5EFE8',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 6,
  },
  addButton: {
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E5EFE8',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  pressed: { opacity: 0.8 },
  stepperIcon: { color: '#55786C', fontSize: 18, lineHeight: 18 },
  stepperValue: { minWidth: 28, textAlign: 'center', color: '#1F2F35', fontWeight: '700' },

  switchWrap: { padding: 6 },
  switchTrack: {
    width: 46,
    height: 26,
    borderRadius: 16,
    padding: 2,
    position: 'relative',
  },
  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    position: 'absolute',
    top: 2,
  },

  rowWithBar: { marginTop: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sliderContainer: {
    marginTop: 10,
    height: 28,
    justifyContent: 'center',
  },
  sliderTrack: {
    height: 12,
    borderRadius: 12,
    backgroundColor: '#E5EFE8',
  },
  sliderFill: {
    position: 'absolute',
    left: 0,
    top: 10,
    height: 12,
    borderRadius: 12,
    backgroundColor: '#80A98A',
  },
  sliderThumb: {
    position: 'absolute',
    top: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#80A98A',
  },

  textArea: {
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5DED5',
    borderRadius: 14,
    padding: 14,
    minHeight: 100,
    textAlignVertical: 'top',
    color: '#1F2F35',
  },

  saveButton: {
    marginTop: 18,
    backgroundColor: '#80A98A',
    borderRadius: 18,
    paddingVertical: Platform.select({ ios: 16, default: 16 }),
    alignItems: 'center',
  },
  saveButtonText: { color: '#FFFFFF', fontWeight: '700' },
});
