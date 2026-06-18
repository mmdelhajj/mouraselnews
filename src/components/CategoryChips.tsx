import React, { useEffect, useState, useMemo } from 'react';
import { ScrollView, Pressable, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api, Category } from '../api';
import { useTheme, Palette, radius, spacing, fonts } from '../theme';

// Horizontal quick-nav chips of the menu categories.
export default function CategoryChips() {
  const nav = useNavigation<any>();
  const { c } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  const [cats, setCats] = useState<Category[]>([]);

  useEffect(() => {
    const ac = new AbortController();
    api
      .categories(ac.signal)
      .then((r) => setCats((r.data || []).filter((x) => x.show_on_menu === '1')))
      .catch(() => {});
    return () => ac.abort();
  }, []);

  if (!cats.length) return null;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row} style={s.wrap}>
      {cats.map((cat) => (
        <Pressable
          key={cat.id}
          style={({ pressed }) => [s.chip, pressed && { opacity: 0.7 }]}
          onPress={() => nav.navigate('Category', { slug: cat.name_slug, title: cat.name })}
        >
          <Text style={s.chipText}>{cat.name}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    wrap: { backgroundColor: c.bg, maxHeight: 56 },
    row: { paddingHorizontal: spacing(3), paddingVertical: spacing(2.5), gap: spacing(2), alignItems: 'center' },
    chip: { backgroundColor: c.primarySoft, paddingHorizontal: spacing(4), paddingVertical: spacing(2), borderRadius: radius.xl },
    chipText: { color: c.primaryDark, fontFamily: fonts.bold, fontSize: 13.5 },
  });
