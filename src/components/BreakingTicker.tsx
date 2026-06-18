import React, { useMemo } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Post } from '../api';
import { useTheme, Palette, radius, spacing, fonts } from '../theme';

export default function BreakingTicker({ posts, onPress }: { posts: Post[]; onPress: (p: Post) => void }) {
  const { c, t } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  if (!posts.length) return null;
  return (
    <View style={s.wrap}>
      <View style={s.badge}>
        <Ionicons name="flash" size={14} color="#fff" />
        <Text style={s.badgeText}>{t('breaking')}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', paddingHorizontal: spacing(3) }}>
        {posts.map((p, i) => (
          <Pressable key={p.id} onPress={() => onPress(p)} style={s.item}>
            {i > 0 && <View style={s.dot} />}
            <Text numberOfLines={1} style={s.itemText}>
              {p.title}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    wrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: c.primarySoft, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: c.border, height: 42 },
    badge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: c.breaking, paddingHorizontal: spacing(3), height: '100%', borderBottomLeftRadius: radius.sm },
    badgeText: { color: '#fff', fontFamily: fonts.bold, fontSize: 13 },
    item: { flexDirection: 'row', alignItems: 'center', maxWidth: 280 },
    itemText: { color: c.text, fontSize: 13.5, fontFamily: fonts.medium },
    dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: c.breaking, marginHorizontal: spacing(3) },
  });
