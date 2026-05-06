import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { loadBowelEntries, loadDailyInfo } from '@/storage';

function avg(arr: number[]) {
  if (!arr.length) return 0;
  return Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10;
}

export default function InsightsScreen() {
  const [bowels, setBowels] = useState<any[]>([]);
  const [dailies, setDailies] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      setBowels(await loadBowelEntries());
      setDailies(await loadDailyInfo());
    })();
  }, []);

  const total = bowels.length;
  const avgBristol = avg(bowels.map((b) => b.bristol));
  const loose = bowels.filter((b) => b.bristol >= 6).length;

  // merge bowels with daily by day
  const dayMap: Record<string, { bowels: any[]; daily?: any }> = {};
  bowels.forEach((b) => {
    const day = b.date.slice(0, 10);
    dayMap[day] = dayMap[day] || { bowels: [] };
    dayMap[day].bowels.push(b);
  });
  dailies.forEach((d) => {
    const day = d.date.slice(0, 10);
    dayMap[day] = dayMap[day] || { bowels: [] };
    dayMap[day].daily = d;
  });

  const combined = Object.values(dayMap);

  const bristolByStress = (min: number, max: number) => {
    const arr: number[] = [];
    combined.forEach((c) => {
      if (c.daily && c.daily.stress >= min && c.daily.stress <= max) {
        c.bowels.forEach((b: any) => arr.push(b.bristol));
      }
    });
    return avg(arr);
  };

  const bristolByCoffee = (rule: (n: number) => boolean) => {
    const arr: number[] = [];
    combined.forEach((c) => {
      if (c.daily && rule(c.daily.coffee)) {
        c.bowels.forEach((b: any) => arr.push(b.bristol));
      }
    });
    return avg(arr);
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView>
        <ThemedText type="title">Analys</ThemedText>
        <ThemedText>Totalt antal toalettbesök: {total}</ThemedText>
        <ThemedText>Genomsnittlig Bristol-typ: {avgBristol}</ThemedText>
        <ThemedText>Antal lösa toalettbesök (6–7): {loose}</ThemedText>

        <ThemedText type="subtitle">Stress</ThemedText>
        <ThemedText> låg (0–3): {bristolByStress(0, 3)}</ThemedText>
        <ThemedText> medel (4–6): {bristolByStress(4, 6)}</ThemedText>
        <ThemedText> hög (7–10): {bristolByStress(7, 10)}</ThemedText>

        <ThemedText type="subtitle">Kaffe</ThemedText>
        <ThemedText> 0 koppar: {bristolByCoffee((n) => n === 0)}</ThemedText>
        <ThemedText> 1–2 koppar: {bristolByCoffee((n) => n >= 1 && n <= 2)}</ThemedText>
        <ThemedText> 3+ koppar: {bristolByCoffee((n) => n >= 3)}</ThemedText>

        <ThemedText type="subtitle">Disclaimer</ThemedText>
        <ThemedText>
          Denna app är endast för personlig loggning och mönsteranalys. Den ersätter inte medicinsk
          rådgivning.
        </ThemedText>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12 },
});
