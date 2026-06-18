import React, { useEffect, useRef, useMemo } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';
import { useTheme, Palette, radius, spacing } from '../theme';

function useShimmer() {
  const v = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(v, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  return v;
}

export function Box({ style }: { style?: ViewStyle | ViewStyle[] }) {
  const { c } = useTheme();
  const opacity = useShimmer();
  return <Animated.View style={[{ backgroundColor: c.skeleton, borderRadius: radius.sm, opacity }, style as any]} />;
}

export function PostListSkeleton({ featured = false }: { featured?: boolean }) {
  const { c } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  return (
    <View style={s.wrap}>
      {featured && <Box style={s.featured} />}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <View key={i} style={s.card}>
          <Box style={s.thumb} />
          <View style={s.lines}>
            <Box style={{ width: 70, height: 12, marginBottom: 8 }} />
            <Box style={{ width: '100%', height: 14, marginBottom: 6 }} />
            <Box style={{ width: '80%', height: 14, marginBottom: 10 }} />
            <Box style={{ width: 60, height: 11 }} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function ArticleSkeleton() {
  const { c } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Box style={{ width: '100%', height: 240, borderRadius: 0 }} />
      <View style={{ padding: spacing(4) }}>
        <Box style={{ width: 90, height: 22, marginBottom: 14, borderRadius: radius.sm }} />
        <Box style={{ width: '100%', height: 22, marginBottom: 10 }} />
        <Box style={{ width: '70%', height: 22, marginBottom: 20 }} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Box key={i} style={{ width: i % 3 === 2 ? '60%' : '100%', height: 14, marginBottom: 12 }} />
        ))}
      </View>
    </View>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    wrap: { backgroundColor: c.surface, paddingTop: spacing(2) },
    featured: { height: 210, marginHorizontal: spacing(4), marginVertical: spacing(2), borderRadius: radius.xl },
    card: { flexDirection: 'row', backgroundColor: c.card, marginHorizontal: spacing(4), marginVertical: spacing(1.5), borderRadius: radius.lg, padding: spacing(2.5), gap: spacing(3) },
    thumb: { width: 116, height: 92, borderRadius: radius.md },
    lines: { flex: 1, justifyContent: 'center' },
  });
