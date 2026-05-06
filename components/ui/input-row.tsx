import React from 'react';
import { View, StyleSheet, Text, ViewProps } from 'react-native';
import { ThemedText } from '@/components/themed-text';

export function InputRow({ children, style, ...props }: ViewProps) {
  return (
    <View style={[styles.row, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, marginBottom: 8 },
});
