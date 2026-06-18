import React, { useCallback } from 'react';
import { View, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api, Post } from '../api';
import { usePagedPosts } from '../usePagedPosts';
import PostCard from '../components/PostCard';
import { ErrorState, EmptyState } from '../components/States';
import { PostListSkeleton } from '../components/Skeleton';
import { useTheme } from '../theme';

export default function CategoryScreen() {
  const nav = useNavigation<any>();
  const { params } = useRoute<any>();
  const { c, t } = useTheme();
  const slug: string = params.slug;
  const fetcher = useCallback((p: number, signal: AbortSignal) => api.category(slug, p, signal), [slug]);
  const list = usePagedPosts(fetcher);
  const open = (p: Post) => nav.navigate('Article', { slug: p.id, title: p.title });

  if (list.loading) return <PostListSkeleton />;
  if (list.error && !list.posts.length) return <ErrorState onRetry={list.retry} />;
  if (!list.posts.length) return <EmptyState text={t('states.noCategoryPosts')} />;

  return (
    <FlatList
      data={list.posts}
      keyExtractor={(p) => p.id}
      renderItem={({ item }) => <PostCard post={item} onPress={open} />}
      contentContainerStyle={{ paddingVertical: 8 }}
      onEndReached={list.loadMore}
      onEndReachedThreshold={0.6}
      refreshControl={<RefreshControl refreshing={list.refreshing} onRefresh={list.refresh} tintColor={c.primary} />}
      ListFooterComponent={list.loadingMore ? <ActivityIndicator color={c.primary} style={{ margin: 16 }} /> : null}
      style={{ backgroundColor: c.surface }}
    />
  );
}
