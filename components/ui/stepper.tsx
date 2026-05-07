import React, { memo } from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';

export default memo(function Stepper({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <View style={styles.row}>
      <Pressable onPress={() => onChange(Math.max(0, value - 1))} style={({ pressed }) => [styles.btn, pressed && styles.pressed]}>
        <Text style={styles.icon}>−</Text>
      </Pressable>
      <Text style={styles.value}>{String(value)}</Text>
      <Pressable onPress={() => onChange(value + 1)} style={({ pressed }) => [styles.btn, pressed && styles.pressed]}>
        <Text style={styles.icon}>＋</Text>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  btn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E5EFE8',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 6,
  },
  pressed: { opacity: 0.8 },
  icon: { color: '#55786C', fontSize: 18, lineHeight: 18 },
  value: { minWidth: 28, textAlign: 'center', color: '#1F2F35', fontWeight: '700' },
});
