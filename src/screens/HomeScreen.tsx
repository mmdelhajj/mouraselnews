import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, RefreshControl, ActivityIndicator, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api, Post } from '../api';
import { usePagedPosts } from '../usePagedPosts';
import PostCard from '../components/PostCard';
import FeaturedCard from '../components/FeaturedCard';
import BreakingTicker from '../components/BreakingTicker';
import CategoryChips from '../components/CategoryChips';
import { ErrorState } from '../components/States';
import { PostListSkeleton } from '../components/Skeleton';
import { useTheme, Palette, spacing, fonts } from '../theme';

export default function HomeScreen() {
  const nav = useNavigation<any>();
  const { c, t } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  const [breaking, setBreaking] = useState<Post[]>([]);
  const fetcher = useCallback((p: number, signal: AbortSignal) => api.latest(p, signal), []);
  const list = usePagedPosts(fetcher);

  useEffect(() => {
    const ac = new AbortController();
    api.breaking(ac.signal).then((r) => setBreaking(r.data || [])).catch(() => {});
    return () => ac.abort();
  }, []);

  const open = (p: Post) => nav.navigate('Article', { slug: p.id, title: p.title });

  if (list.loading) return <PostListSkeleton featured />;
  if (list.error && !list.posts.length) return <ErrorState onRetry={list.retry} />;

  const featured = list.posts[0];
  const rest = list.posts.slice(1);

  return (
    <FlatList
      data={rest}
      keyExtractor={(p) => p.id}
      renderItem={({ item }) => <PostCard post={item} onPress={open} />}
      ListHeaderComponent={
        <View>
          <BreakingTicker posts={breaking} onPress={open} />
          <CategoryChips />
          {featured && <FeaturedCard post={featured} onPress={open} />}
          <Text style={s.section}>{t('home.latest')}</Text>
        </View>
      }
      onEndReached={list.loadMore}
      onEndReachedThreshold={0.6}
      refreshControl={<RefreshControl refreshing={list.refreshing} onRefresh={list.refresh} tintColor={c.primary} />}
      ListFooterComponent={list.loadingMore ? <ActivityIndicator color={c.primary} style={{ margin: 20 }} /> : <View style={{ height: 12 }} />}
      style={{ backgroundColor: c.surface }}
    />
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    section: {
      fontSize: 18,
      fontFamily: fonts.bold,
      color: c.text,
      textAlign: 'right',
      paddingHorizontal: spacing(4),
      paddingTop: spacing(4),
      paddingBottom: spacing(1),
    },
  });
