// API client for the Mourasel News CodeIgniter JSON API.
export const SITE = 'https://mouraselnews.com';
export const API = `${SITE}/api`;

export type Post = {
  id: string;
  title: string;
  summary: string | null;
  content?: string | null;
  image_big: string | null;
  image_slider: string | null;
  image_mid: string | null;
  image_small: string | null;
  category_id: string;
  category_name: string | null;
  category_slug: string | null;
  category_color: string | null;
  author_username: string | null;
  pageviews: string | null;
  created_at: string | null;
  post_type?: string | null;
  video_path?: string | null;
  video_storage?: string | null;
  video_url?: string | null;
  video_embed_code?: string | null;
};

// Resolve a post's playable video: local file, external url, or embed code.
export function videoFor(post: Post): { type: 'file' | 'embed'; value: string } | null {
  if (post.video_embed_code) return { type: 'embed', value: post.video_embed_code };
  if (post.video_url) return { type: 'file', value: post.video_url };
  if (post.video_path) {
    const url = mediaUrl(post.video_path);
    if (url) return { type: 'file', value: url };
  }
  return null;
}

export type Category = {
  id: string;
  name: string;
  name_slug: string;
  color: string | null;
  parent_id: string | null;
  show_on_menu: string;
  show_on_homepage: string;
};

// Image paths from the API are relative (e.g. "uploads/images/..").
export function mediaUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (path.startsWith('http')) return path;
  return `${SITE}/${path.replace(/^\/+/, '')}`;
}

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    signal,
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

export type Comment = {
  id: string;
  parent_id: string;
  name: string;
  comment: string;
  created_at: string | null;
  like_count: string | null;
};

type ListResp = { success: boolean; data: Post[]; page?: number };
type CatsResp = { success: boolean; data: Category[] };
type CatResp = { success: boolean; category?: Category; data: Post[] };
type PostResp = { success: boolean; data?: Post; related?: Post[] };
type CommentsResp = { success: boolean; count: number; data: Comment[] };

export const api = {
  latest: (page = 1, signal?: AbortSignal) =>
    get<ListResp>(`/latest?page=${page}`, signal),
  breaking: (signal?: AbortSignal) => get<ListResp>(`/breaking`, signal),
  categories: (signal?: AbortSignal) => get<CatsResp>(`/categories`, signal),
  category: (slug: string, page = 1, signal?: AbortSignal) =>
    get<CatResp>(`/category/${encodeURIComponent(slug)}?page=${page}`, signal),
  post: (slug: string, signal?: AbortSignal) =>
    get<PostResp>(`/post/${encodeURIComponent(slug)}`, signal),
  search: (q: string, page = 1, signal?: AbortSignal) =>
    get<ListResp>(`/search?q=${encodeURIComponent(q)}&page=${page}`, signal),
  comments: (postId: string, signal?: AbortSignal) =>
    get<CommentsResp>(`/comments/${postId}`, signal),
  submitComment: (body: { post_id: string | number; name: string; comment: string; parent_id?: number }) =>
    fetch(`${API}/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).then((r) => r.json() as Promise<{ success: boolean; pending?: boolean; message?: string }>),
};
