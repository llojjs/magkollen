import React, { useEffect, useState, type ComponentProps } from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { loadBowelEntries, loadDailyInfo } from '@/storage';
import { useRouter } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

function formatTime(d: string) {
  try {
    const date = new Date(d);
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  } catch {
    return '';
  }
}

function Greeting() {
  const h = new Date().getHours();
  const name = 'aa';
  const emoji = '🌿';
  const text = h < 12 ? `God morgon, ${name} ${emoji}` : h < 18 ? `God dag, ${name} ${emoji}` : `God kväll, ${name} ${emoji}`;
  return <ThemedText style={styles.greeting}>{text}</ThemedText>;
}

function HomeActionCard({
  title,
  bg,
  onPress,
  iconName,
  iconColor = '#55786C',
}: {
  title: string;
  bg: string;
  onPress: () => void;
  iconName: ComponentProps<typeof MaterialIcons>['name'];
  iconColor?: string;
}) {
  return (
    <Pressable style={[styles.actionCard, { backgroundColor: bg }]} onPress={onPress}>
      <View style={styles.iconCircle}>
        <MaterialIcons name={iconName} size={22} color={iconColor} />
      </View>
      <View style={styles.actionTitleWrap}>
        <ThemedText style={styles.actionTitle}>{title}</ThemedText>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const [bowelsToday, setBowelsToday] = useState(0);
  const [hasDaily, setHasDaily] = useState(false);
  const [latest, setLatest] = useState<any | null>(null);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      const b = await loadBowelEntries();
      const d = await loadDailyInfo();
      const today = new Date().toISOString().slice(0, 10);
      const todays = b.filter((x) => x.date.slice(0, 10) === today);
      setBowelsToday(todays.length);
      const sorted = b.sort((a, b) => (a.date < b.date ? 1 : -1));
      setLatest(sorted.length ? sorted[0] : null);
      setHasDaily(d.some((x) => x.date.slice(0, 10) === today));
    })();
  }, []);

  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        <Greeting />
        <ThemedText type="title" style={styles.headline}>
          Hur har magen varit idag?
        </ThemedText>

        <View style={styles.overviewCard}>
          <ThemedText style={styles.overviewTitle}>Dagens översikt</ThemedText>
          <View style={styles.overviewRow}>
            <View style={styles.overviewLeft}>
              <ThemedText style={styles.bigNumber}>{bowelsToday}</ThemedText>
              <ThemedText style={styles.smallLabel}>Toalettbesök</ThemedText>
            </View>
            <View style={styles.divider} />
            <View style={styles.overviewRight}>
              <View style={[styles.checkCircle, { backgroundColor: hasDaily ? '#80A98A' : '#E5DED5' }]} />
              <ThemedText style={styles.smallLabel}>Daglig info</ThemedText>
            </View>
          </View>

          {latest && latest.date && latest.date.slice(0, 10) === new Date().toISOString().slice(0, 10) && (
            <View style={styles.latestRow}>
              <View style={styles.latestBadge}>
                <ThemedText style={styles.latestLabel}>Senaste besök</ThemedText>
                <ThemedText>
                  {`kl ${formatTime(latest.date)} · Bristol ${latest.bristol} ${latest.notes ? `· ${latest.notes}` : ''}`}
                </ThemedText>
              </View>
            </View>
          )}
        </View>

        <View style={styles.actionsGrid}>
          <HomeActionCard
            title="Lägg till toalettbesök"
            bg="#E5EFE8"
            onPress={() => router.push('/add-bowel-entry')}
            iconName="add-circle"
            iconColor="#55786C"
          />
          <HomeActionCard title="Logga dryck" bg="#E6D7CC" onPress={() => router.push('/daily-drinks')} iconName="local-cafe" iconColor="#55786C" />
          <HomeActionCard title="Logga mat" bg="#F3E6DD" onPress={() => router.push('/daily-food')} iconName="restaurant" iconColor="#55786C" />
          <HomeActionCard title="Logga välmående" bg="#E5EFE8" onPress={() => router.push('/daily-wellbeing')} iconName="favorite-border" iconColor="#55786C" />
          <HomeActionCard title="Visa historik" bg="#EFEAE1" onPress={() => router.push('/history')} iconName="history" iconColor="#55786C" />
          <HomeActionCard title="Visa analys" bg="#E5EFE8" onPress={() => router.push('/insights')} iconName="trending-up" iconColor="#55786C" />
        </View>

        <ThemedText style={styles.tip}>Tips: Logga regelbundet för att upptäcka mönster över tid.</ThemedText>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FBF9F4' },
  content: { padding: 16, alignSelf: 'center', width: '100%', maxWidth: 1000, gap: 12 },
  greeting: { color: '#55786C', fontSize: 14, marginBottom: 4 },
  headline: { color: '#1F2F35' },
  overviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderColor: '#E5DED5',
    borderWidth: 1,
    marginTop: 8,
  },
  overviewTitle: { fontWeight: '700', marginBottom: 8, color: '#1F2F35' },
  overviewRow: { flexDirection: 'row', alignItems: 'center' },
  overviewLeft: { flex: 1, alignItems: 'flex-start' },
  overviewRight: { flex: 1, alignItems: 'center' },
  bigNumber: { fontSize: 36, fontWeight: '700', color: '#1F2F35' },
  smallLabel: { color: '#55786C' },
  divider: { width: 1, backgroundColor: '#E5DED5', height: 56, marginHorizontal: 12 },
  latestRow: { marginTop: 12 },
  latestBadge: { backgroundColor: '#E5EFE8', padding: 10, borderRadius: 10 },
  latestLabel: { fontSize: 12, color: '#55786C' },
  checkCircle: { width: 24, height: 24, borderRadius: 12, marginBottom: 6 },
  actionsGrid: { marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
  actionCard: {
    width: '48%',
    borderRadius: 22,
    height: 130,
    padding: 20,
    justifyContent: 'flex-end',
  },
  iconCircle: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#FFFFFF', position: 'absolute', top: 16, left: 16, alignItems: 'center', justifyContent: 'center' },
  actionTitleWrap: { },
  actionTitle: { color: '#1F2F35', fontWeight: '700', fontSize: 16 },
  tip: { textAlign: 'center', fontStyle: 'italic', color: '#55786C', marginTop: 18 },
});
