import { useCallback, useEffect, useRef, useState } from 'react';
import { Post } from './api';

type Fetcher = (page: number, signal: AbortSignal) => Promise<{ data: Post[] }>;
const PAGE_SIZE = 15;

// Reusable infinite-scroll + pull-to-refresh state for any post list endpoint.
export function usePagedPosts(fetcher: Fetcher, enabled = true) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [end, setEnd] = useState(false);
  const ctrl = useRef<AbortController | null>(null);

  const load = useCallback(
    async (p: number, mode: 'init' | 'refresh' | 'more') => {
      ctrl.current?.abort();
      const c = new AbortController();
      ctrl.current = c;
      if (mode === 'init') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);
      if (mode === 'more') setLoadingMore(true);
      setError(false);
      try {
        const res = await fetcher(p, c.signal);
        const data = res.data || [];
        setEnd(data.length < PAGE_SIZE);
        setPosts((prev) => (p === 1 ? data : [...prev, ...data]));
        setPage(p);
      } catch (e: any) {
        if (e?.name !== 'AbortError') setError(true);
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [fetcher],
  );

  useEffect(() => {
    if (enabled) load(1, 'init');
    return () => ctrl.current?.abort();
  }, [enabled, load]);

  const refresh = useCallback(() => load(1, 'refresh'), [load]);
  const loadMore = useCallback(() => {
    if (!loading && !loadingMore && !refreshing && !end) load(page + 1, 'more');
  }, [loading, loadingMore, refreshing, end, page, load]);

  return { posts, loading, refreshing, loadingMore, error, end, refresh, loadMore, retry: () => load(1, 'init') };
}
