import React from 'react';
import { FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Post } from '../api';
import { useBookmarks } from '../bookmarks';
import PostCard from '../components/PostCard';
import { EmptyState } from '../components/States';
import { useTheme } from '../theme';

export default function SavedScreen() {
  const nav = useNavigation<any>();
  const { c, t } = useTheme();
  const { items } = useBookmarks();
  const open = (p: Post) => nav.navigate('Article', { slug: p.id, title: p.title });

  if (!items.length) return <EmptyState text={t('states.noSaved')} />;

  return (
    <FlatList
      data={items}
      keyExtractor={(p) => p.id}
      renderItem={({ item }) => <PostCard post={item} onPress={open} />}
      contentContainerStyle={{ paddingVertical: 8 }}
      style={{ backgroundColor: c.surface }}
    />
  );
}
