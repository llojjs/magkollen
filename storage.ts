import AsyncStorage from '@react-native-async-storage/async-storage';

export type BowelEntry = {
  id?: string;
  date: string; // ISO
  bristol: number; // 1-7
  notes?: string;
};

export type DailyInfo = {
  date: string; // ISO date (YYYY-MM-DD)
  coffee: number;
  water: number;
  alcohol: number;
  // otherCaffeine removed in favor of an explicit list of otherDrinks
  otherDrinks?: Array<{
    id?: string;
    name: string;
    amount: number;
  }>;
  wellbeingSaved?: boolean;
  stress: number; // 0-10
  sleepHours: number;
  exercise: boolean;
  foodNotes?: string;
};

const KEY_BOWEL = '@magkollen_bowel_entries';
const KEY_DAILY = '@magkollen_daily_info';

export async function loadBowelEntries(): Promise<BowelEntry[]> {
  const json = await AsyncStorage.getItem(KEY_BOWEL);
  return json ? JSON.parse(json) : [];
}

export async function saveBowelEntry(entry: BowelEntry) {
  const all = await loadBowelEntries();
  const newEntry = { ...entry, id: `${Date.now()}` };
  all.push(newEntry);
  await AsyncStorage.setItem(KEY_BOWEL, JSON.stringify(all));
  return newEntry;
}

export async function clearBowelEntries() {
  await AsyncStorage.removeItem(KEY_BOWEL);
}

export async function loadDailyInfo(): Promise<DailyInfo[]> {
  const json = await AsyncStorage.getItem(KEY_DAILY);
  return json ? JSON.parse(json) : [];
}

export async function saveDailyInfo(info: DailyInfo) {
  const all = await loadDailyInfo();
  // normalize date to YYYY-MM-DD
  const dateKey = info.date.slice(0, 10);
  const filtered = all.filter((d) => d.date.slice(0, 10) !== dateKey);
  filtered.push(info);
  await AsyncStorage.setItem(KEY_DAILY, JSON.stringify(filtered));
}

export async function clearDailyInfo() {
  await AsyncStorage.removeItem(KEY_DAILY);
}
