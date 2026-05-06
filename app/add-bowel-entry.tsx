import React, { useState, useCallback, useRef, useEffect } from 'react';
import { View, StyleSheet, TextInput, Pressable, Platform } from 'react-native';
import { saveBowelEntry } from '@/storage';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Alert } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

type BristolType = {
  id: number;
  label: string;
  description: string;
  color: string;
};

const BRISTOL_TYPES: BristolType[] = [
  { id: 1, label: 'Typ 1', description: 'Hårda klumpar', color: '#B6845E' },
  { id: 2, label: 'Typ 2', description: 'Klumpig korv', color: '#B89160' },
  { id: 3, label: 'Typ 3', description: 'Korv med sprickor', color: '#C49A6C' },
  { id: 4, label: 'Typ 4', description: 'Slät korv (idealisk)', color: '#A8B79B' },
  { id: 5, label: 'Typ 5', description: 'Mjuka klumpar', color: '#C8BA84' },
  { id: 6, label: 'Typ 6', description: 'Mosig konsistens', color: '#D6A85C' },
  { id: 7, label: 'Typ 7', description: 'Vätska, ingen fast form', color: '#DDB56A' },
];

function BristolCard({ item, selected, onPress }: { item: BristolType; selected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [
      styles.card,
      selected ? styles.cardSelected : null,
      pressed ? { opacity: 0.9 } : null,
    ]}>
      <View style={[styles.circle, { backgroundColor: item.color }]} />
      <ThemedText style={styles.cardTitle}>{item.label}</ThemedText>
      <ThemedText style={styles.cardDesc}>{item.description}</ThemedText>
    </Pressable>
  );
}

function formatDisplayDate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} kl ${hh}:${mm}`;
}

export default function AddBowelEntryScreen() {
  const router = useRouter();
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState<null | 'date' | 'time'>(null);
  const [bristolType, setBristolType] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const webInputRef = useRef<HTMLInputElement | null>(null);

  // Reset bristol selection when screen is focused so previous choice doesn't persist
  useFocusEffect(
    useCallback(() => {
      setBristolType(null);
      return () => {};
    }, [])
  );

  async function onSave() {
    if (!bristolType || bristolType < 1 || bristolType > 7) {
      Alert.alert('Välj Bristol-typ', 'Vänligen välj en Bristol-typ innan du sparar.');
      return;
    }
    await saveBowelEntry({ date: date.toISOString(), bristol: bristolType, notes });
    router.push('/');
  }

  // Web fallback: create a hidden input[type=datetime-local] to open native browser picker
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const input = document.createElement('input');
    input.type = 'datetime-local';
    input.style.position = 'absolute';
    input.style.left = '-9999px';
    document.body.appendChild(input);
    webInputRef.current = input;
    const onChange = () => {
      if (!input.value) return;
      // input.value is like '2026-05-06T22:41'
      const d = new Date(input.value);
      if (!isNaN(d.getTime())) setDate(d);
    };
    input.addEventListener('change', onChange);
    return () => {
      input.removeEventListener('change', onChange);
      document.body.removeChild(input);
      webInputRef.current = null;
    };
  }, []);

  // Layout rows as requested
  const rows = [
    [1, 2],
    [3, 4],
    [5, 6],
    [7],
  ];

  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        <ThemedText type="title">Lägg till toalettbesök</ThemedText>

        <View style={styles.row}>
          <ThemedText>Datum & tid</ThemedText>
          <Pressable
            style={styles.input}
            onPress={() => {
              if (Platform.OS === 'web' && webInputRef.current) {
                webInputRef.current.click();
                return;
              }
              setShowPicker('date');
            }}>
            <ThemedText>{formatDisplayDate(date)}</ThemedText>
          </Pressable>

          {showPicker === 'date' && (
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(_e, selected) => {
                if (selected) {
                  const newDate = new Date(date);
                  newDate.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
                  setDate(newDate);
                  // after choosing date, open time picker
                  setShowPicker('time');
                } else {
                  setShowPicker(null);
                }
              }}
            />
          )}

          {showPicker === 'time' && (
            <DateTimePicker
              value={date}
              mode="time"
              is24Hour={true}
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(_e, selected) => {
                setShowPicker(null);
                if (selected) {
                  const newDate = new Date(date);
                  newDate.setHours(selected.getHours(), selected.getMinutes());
                  setDate(newDate);
                }
              }}
            />
          )}
        </View>

        <View style={styles.section}>
          <ThemedText type="subtitle">Bristol stool-typ</ThemedText>
          <ThemedText style={styles.helpText}>Välj den typ som bäst beskriver konsistensen</ThemedText>

          <View style={styles.grid}>
            {rows.map((row, rIdx) => (
              <View key={rIdx} style={styles.rowHorizontal}>
                {row.map((id) => {
                  const item = BRISTOL_TYPES.find((b) => b.id === id)!;
                  return (
                    <View key={id} style={styles.cell}>
                      <BristolCard
                        item={item}
                        selected={bristolType === id}
                        onPress={() => setBristolType(id)}
                      />
                    </View>
                  );
                })}
                {/* For rows with a single item, leave the right cell empty to keep left alignment */}
                {row.length === 1 ? <View style={[styles.cell, { backgroundColor: 'transparent' }]} /> : null}
              </View>
            ))}
          </View>
        </View>

        <View style={styles.row}>
          <ThemedText>Anteckningar</ThemedText>
          <TextInput style={[styles.input, { height: 100 }]} multiline value={notes} onChangeText={setNotes} />
        </View>

        <Pressable style={styles.saveButton} onPress={onSave}>
          <ThemedText style={styles.saveButtonText}>Spara toalettbesök</ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, backgroundColor: '#FBF9F4', flex: 1 },
  content: { width: '100%', maxWidth: 900, alignSelf: 'center' },
  row: { gap: 8 },
  input: { backgroundColor: '#FFFFFF', padding: 8, borderRadius: 8, borderColor: '#E5DED5', borderWidth: 1 },
  section: { gap: 8 },
  helpText: { color: '#55786C' },
  grid: { marginTop: 8, gap: 8 },
  rowHorizontal: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  cell: { flex: 1 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    height: 100,
    borderWidth: 1,
    borderColor: '#E5DED5',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  cardSelected: {
    borderColor: '#80A98A',
    backgroundColor: '#F0F6F1',
  },
  circle: { width: 28, height: 28, borderRadius: 14, marginBottom: 6 },
  cardTitle: { fontWeight: '700', color: '#1F2F35' },
  cardDesc: { fontSize: 12, color: '#55786C', textAlign: 'center' },
  saveButton: {
    backgroundColor: '#80A98A',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    marginBottom: 32,
    width: '100%',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
