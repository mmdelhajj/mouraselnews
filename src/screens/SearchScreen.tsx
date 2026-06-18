import React, { useState, useCallback, useRef, useMemo } from 'react';
import { View, TextInput, FlatList, ActivityIndicator, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { api, Post } from '../api';
import PostCard from '../components/PostCard';
import { EmptyState } from '../components/States';
import { useTheme, Palette, radius, spacing, fonts } from '../theme';

export default function SearchScreen() {
  const nav = useNavigation<any>();
  const { c, t } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  const [q, setQ] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const ctrl = useRef<AbortController | null>(null);

  const run = useCallback(async () => {
    const term = q.trim();
    if (!term) return;
    ctrl.current?.abort();
    const ac = new AbortController();
    ctrl.current = ac;
    setLoading(true);
    setSearched(true);
    try {
      const r = await api.search(term, 1, ac.signal);
      setPosts(r.data || []);
    } catch (e: any) {
      if (e?.name !== 'AbortError') setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [q]);

  const open = (p: Post) => nav.navigate('Article', { slug: p.id, title: p.title });

  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      <View style={s.barWrap}>
        <View style={s.bar}>
          <Ionicons name="search" size={18} color={c.textMuted} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={t('search.placeholder')}
            placeholderTextColor={c.textMuted}
            style={s.input}
            returnKeyType="search"
            onSubmitEditing={run}
            autoCorrect={false}
          />
          {q.length > 0 && (
            <Pressable onPress={() => setQ('')}>
              <Ionicons name="close-circle" size={18} color={c.textMuted} />
            </Pressable>
          )}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator color={c.primary} style={{ marginTop: 32 }} />
      ) : searched && !posts.length ? (
        <EmptyState text={t('states.noResults')} />
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => <PostCard post={item} onPress={open} />}
          contentContainerStyle={{ paddingVertical: 8 }}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    barWrap: { padding: spacing(3), backgroundColor: c.surface },
    bar: { flexDirection: 'row', alignItems: 'center', gap: spacing(2), backgroundColor: c.primarySoft, borderRadius: radius.lg, paddingHorizontal: spacing(4), height: 46 },
    input: { flex: 1, fontSize: 15, color: c.text, textAlign: 'right', fontFamily: fonts.regular },
  });
