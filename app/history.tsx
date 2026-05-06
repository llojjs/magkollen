import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { loadBowelEntries, loadDailyInfo, BowelEntry, DailyInfo } from '@/storage';

export default function HistoryScreen() {
  const [bowels, setBowels] = useState<BowelEntry[]>([]);
  const [dailies, setDailies] = useState<DailyInfo[]>([]);

  useEffect(() => {
    (async () => {
      const b = await loadBowelEntries();
      const d = await loadDailyInfo();
      setBowels(b.sort((a, b) => (a.date < b.date ? 1 : -1)));
      setDailies(d.sort((a, b) => (a.date < b.date ? 1 : -1)));
    })();
  }, []);

  const grouped: Record<string, { bowels: BowelEntry[]; daily?: DailyInfo }> = {};
  bowels.forEach((b) => {
    const day = b.date.slice(0, 10);
    grouped[day] = grouped[day] || { bowels: [] };
    grouped[day].bowels.push(b);
  });
  dailies.forEach((d) => {
    const day = d.date.slice(0, 10);
    grouped[day] = grouped[day] || { bowels: [] };
    grouped[day].daily = d;
  });

  const days = Object.keys(grouped).sort((a, b) => (a < b ? 1 : -1));

  return (
    <ThemedView style={styles.container}>
      <ScrollView>
        <ThemedText type="title">Historik</ThemedText>
        {days.map((day) => (
          <ThemedView key={day} style={styles.card}>
            <ThemedText type="subtitle">{day}</ThemedText>
            {grouped[day].daily && (
              <ThemedText>Daglig info: Kaffe {grouped[day].daily?.coffee} glas, Stress {grouped[day].daily?.stress}</ThemedText>
            )}
            {grouped[day].bowels.map((b) => (
              <ThemedText key={b.id}>{new Date(b.date).toLocaleTimeString()} — Bristol {b.bristol} {b.notes ? `— ${b.notes}` : ''}</ThemedText>
            ))}
          </ThemedView>
        ))}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12 },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 8, marginBottom: 10 },
});
