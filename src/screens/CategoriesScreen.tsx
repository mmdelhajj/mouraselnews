import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, Pressable, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { api, Category } from '../api';
import { Loading, ErrorState } from '../components/States';
import { useTheme, Palette, radius, spacing, fonts, shadow } from '../theme';

function tint(hex: string | null | undefined, fallback: string) {
  if (!hex) return fallback;
  const h = hex.replace('#', '');
  if (h.length !== 6) return fallback;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},0.14)`;
}

export default function CategoriesScreen() {
  const nav = useNavigation<any>();
  const { c } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    const ac = new AbortController();
    api
      .categories(ac.signal)
      .then((r) => setCats((r.data || []).filter((x) => x.show_on_menu === '1')))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
    return () => ac.abort();
  }, []);

  useEffect(() => load(), [load]);

  if (loading) return <Loading />;
  if (error) return <ErrorState onRetry={load} />;

  return (
    <FlatList
      data={cats}
      keyExtractor={(x) => x.id}
      numColumns={2}
      contentContainerStyle={{ padding: spacing(3) }}
      columnWrapperStyle={{ gap: spacing(3) }}
      ItemSeparatorComponent={() => <View style={{ height: spacing(3) }} />}
      renderItem={({ item }) => {
        const color = item.color || c.primary;
        return (
          <Pressable
            style={({ pressed }) => [s.tile, { backgroundColor: tint(item.color, c.primarySoft) }, pressed && { opacity: 0.7 }]}
            onPress={() => nav.navigate('Category', { slug: item.name_slug, title: item.name })}
          >
            <View style={[s.icon, { backgroundColor: color }]}>
              <Ionicons name="newspaper" size={18} color="#fff" />
            </View>
            <Text numberOfLines={2} style={s.name}>
              {item.name}
            </Text>
            <View style={s.arrow}>
              <Ionicons name="chevron-back" size={16} color={color} />
            </View>
          </Pressable>
        );
      }}
      style={{ backgroundColor: c.surface }}
    />
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    tile: { flex: 1, borderRadius: radius.lg, padding: spacing(4), minHeight: 104, justifyContent: 'space-between' },
    icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', ...shadow },
    name: { fontSize: 16, fontFamily: fonts.bold, color: c.text, textAlign: 'right', marginTop: spacing(2) },
    arrow: { position: 'absolute', bottom: spacing(3), left: spacing(3) },
  });
