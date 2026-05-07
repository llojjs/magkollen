import React, { memo, useRef, useEffect } from 'react';
import { View, StyleSheet, Animated, LayoutChangeEvent, PanResponder } from 'react-native';

export default memo(function SliderBar({
  min = 0,
  max = 10,
  value,
  onChange,
  disabled = false,
}: {
  min?: number;
  max?: number;
  value: number;
  onChange: (n: number) => void;
  disabled?: boolean;
}) {
  const widthRef = useRef(0);
  const animatedFill = useRef(new Animated.Value(0)).current;
  const animatedThumb = useRef(new Animated.Value(0)).current;

  function updateValueFromX(x: number) {
    const w = Math.max(1, widthRef.current);
    const ratio = Math.max(0, Math.min(1, x / w));
    const v = Math.round(min + ratio * (max - min));
    animatedFill.setValue(((v - min) / (max - min)) * Math.max(0, widthRef.current));
    animatedThumb.setValue(((v - min) / (max - min)) * Math.max(0, widthRef.current - 20));
    onChange(v);
  }

  // Reflect incoming `value` prop in the visual position (fill + thumb).
  useEffect(() => {
    const w = Math.max(1, widthRef.current);
    const range = Math.max(1, max - min);
    const clamped = Math.max(min, Math.min(max, value));
    const ratio = (clamped - min) / range;
    const fillW = ratio * w;
    const thumbX = ratio * Math.max(0, w - 20);
    animatedFill.setValue(fillW);
    animatedThumb.setValue(thumbX);
  }, [value, min, max, animatedFill, animatedThumb]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onMoveShouldSetPanResponder: () => !disabled,
      onPanResponderGrant: (evt) => {
        if (!disabled) updateValueFromX(evt.nativeEvent.locationX);
      },
      onPanResponderMove: (evt) => {
        if (!disabled) updateValueFromX(evt.nativeEvent.locationX);
      },
      onPanResponderRelease: () => {},
    })
  ).current;

  return (
    <View
      onLayout={(e: LayoutChangeEvent) => {
        widthRef.current = e.nativeEvent.layout.width;
        // update visuals when layout changes
        const w = Math.max(1, widthRef.current);
        const range = Math.max(1, max - min);
        const clamped = Math.max(min, Math.min(max, value));
        const ratio = (clamped - min) / range;
        animatedFill.setValue(ratio * w);
        animatedThumb.setValue(ratio * Math.max(0, w - 20));
      }}
      style={styles.container}
      {...panResponder.panHandlers}
    >
  <View style={[styles.track, disabled ? styles.trackDisabled : null]} pointerEvents="none" />
  <Animated.View style={[styles.fill, { width: animatedFill }, disabled ? styles.fillDisabled : null]} pointerEvents="none" />
  <Animated.View style={[styles.thumb, { transform: [{ translateX: animatedThumb }] }, disabled ? styles.thumbDisabled : null]} pointerEvents="none" />
    </View>
  );
});

const styles = StyleSheet.create({
  container: { marginTop: 10, height: 28, justifyContent: 'center' },
  track: { height: 12, borderRadius: 12, backgroundColor: '#E5EFE8' },
  fill: { position: 'absolute', left: 0, top: 10, height: 12, borderRadius: 12, backgroundColor: '#80A98A' },
  thumb: { position: 'absolute', top: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: '#80A98A' },
  trackDisabled: { backgroundColor: '#EEE6E0' },
  fillDisabled: { backgroundColor: '#CFCFCF' },
  thumbDisabled: { backgroundColor: '#CFCFCF' },
});
