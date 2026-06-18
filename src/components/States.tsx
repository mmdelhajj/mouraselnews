import React, { useMemo } from 'react';
import { View, Text, ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Palette, radius, spacing, fonts } from '../theme';

export function Loading() {
  const { c } = useTheme();
  return (
    <View style={[styles.center, { backgroundColor: c.surface }]}>
      <ActivityIndicator size="large" color={c.primary} />
    </View>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  const { c, t } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  return (
    <View style={[styles.center, { backgroundColor: c.surface }]}>
      <Ionicons name="cloud-offline-outline" size={48} color={c.textMuted} />
      <Text style={s.msg}>{t('states.error')}</Text>
      <Pressable style={s.btn} onPress={onRetry}>
        <Text style={s.btnText}>{t('states.retry')}</Text>
      </Pressable>
    </View>
  );
}

export function EmptyState({ text }: { text: string }) {
  const { c } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  return (
    <View style={[styles.center, { backgroundColor: c.surface }]}>
      <Ionicons name="newspaper-outline" size={48} color={c.textMuted} />
      <Text style={s.msg}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing(8), gap: spacing(3) },
});

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    msg: { fontSize: 16, color: c.textMuted, textAlign: 'center', fontFamily: fonts.medium },
    btn: { backgroundColor: c.primary, paddingHorizontal: spacing(6), paddingVertical: spacing(2.5), borderRadius: radius.md },
    btnText: { color: '#fff', fontFamily: fonts.bold, fontSize: 15 },
  });
