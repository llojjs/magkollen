import React, { memo, useRef } from 'react';
import { View, StyleSheet, Animated, LayoutChangeEvent, PanResponder } from 'react-native';

export default memo(function SliderBar({
  min = 0,
  max = 10,
  value,
  onChange,
}: {
  min?: number;
  max?: number;
  value: number;
  onChange: (n: number) => void;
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

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        updateValueFromX(evt.nativeEvent.locationX);
      },
      onPanResponderMove: (evt) => {
        updateValueFromX(evt.nativeEvent.locationX);
      },
      onPanResponderRelease: () => {},
    })
  ).current;

  return (
    <View
      onLayout={(e: LayoutChangeEvent) => {
        widthRef.current = e.nativeEvent.layout.width;
      }}
      style={styles.container}
      {...panResponder.panHandlers}
    >
      <View style={styles.track} pointerEvents="none" />
      <Animated.View style={[styles.fill, { width: animatedFill }]} pointerEvents="none" />
      <Animated.View style={[styles.thumb, { transform: [{ translateX: animatedThumb }] }]} pointerEvents="none" />
    </View>
  );
});

const styles = StyleSheet.create({
  container: { marginTop: 10, height: 28, justifyContent: 'center' },
  track: { height: 12, borderRadius: 12, backgroundColor: '#E5EFE8' },
  fill: { position: 'absolute', left: 0, top: 10, height: 12, borderRadius: 12, backgroundColor: '#80A98A' },
  thumb: { position: 'absolute', top: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: '#80A98A' },
});
