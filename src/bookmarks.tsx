import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Post } from './api';

const KEY = 'saved_posts_v1';

// Keep only the fields the list/cards need, so saved articles work offline.
function minify(p: Post): Post {
  return {
    id: p.id,
    title: p.title,
    summary: p.summary,
    image_big: p.image_big,
    image_slider: p.image_slider,
    image_mid: p.image_mid,
    image_small: p.image_small,
    category_id: p.category_id,
    category_name: p.category_name,
    category_slug: p.category_slug,
    category_color: p.category_color,
    author_username: p.author_username,
    pageviews: p.pageviews,
    created_at: p.created_at,
    post_type: p.post_type,
  } as Post;
}

type Ctx = {
  items: Post[];
  has: (id: string) => boolean;
  toggle: (p: Post) => void;
};

const BookmarksContext = createContext<Ctx>({ items: [], has: () => false, toggle: () => {} });

export function BookmarksProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Post[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        if (v) setItems(JSON.parse(v));
      })
      .catch(() => {});
  }, []);

  const has = useCallback((id: string) => items.some((p) => p.id === id), [items]);

  const toggle = useCallback((p: Post) => {
    setItems((prev) => {
      const exists = prev.some((x) => x.id === p.id);
      const next = exists ? prev.filter((x) => x.id !== p.id) : [minify(p), ...prev];
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  return <BookmarksContext.Provider value={{ items, has, toggle }}>{children}</BookmarksContext.Provider>;
}

export const useBookmarks = () => useContext(BookmarksContext);
