import React from 'react';
import { View, StyleSheet, ViewProps } from 'react-native';
import { useThemeColor } from '@/hooks/use-theme-color';

export function Card({ style, ...props }: ViewProps) {
  const backgroundColor = useThemeColor({}, 'card') || '#fff';
  return <View style={[styles.card, { backgroundColor }, style]} {...props} />;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
});
