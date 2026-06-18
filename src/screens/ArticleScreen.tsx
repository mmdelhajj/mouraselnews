import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, useWindowDimensions, StyleSheet, Share, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api, Post, mediaUrl, videoFor, SITE } from '../api';
import { timeAgo } from '../i18n';
import { useBookmarks } from '../bookmarks';
import RelatedPosts from '../components/RelatedPosts';
import Comments from '../components/Comments';
import { ErrorState } from '../components/States';
import { ArticleSkeleton } from '../components/Skeleton';
import { useTheme, Palette, spacing, fonts, radius } from '../theme';

function htmlDoc(content: string, video: { type: 'file' | 'embed'; value: string } | null, dark: boolean, scale: number) {
  let media = '';
  if (video?.type === 'file') {
    media = `<video controls playsinline preload="metadata" style="width:100%;border-radius:14px;margin:0 0 18px;background:#000;display:block" src="${video.value}"></video>`;
  } else if (video?.type === 'embed') {
    media = `<div class="embed">${video.value}</div>`;
  }
  const text = dark ? '#e7e9ee' : '#1f2329';
  const bg = dark ? '#0f1115' : '#ffffff';
  const link = dark ? '#a06cf0' : '#7a26c1';
  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"/>
  <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet">
  <style>
    * { -webkit-text-size-adjust:100%; box-sizing:border-box; }
    body { margin:0; padding:0; background:${bg}; color:${text}; direction:rtl; text-align:right;
      font-family:'Tajawal', -apple-system, sans-serif; font-size:${Math.round(18 * scale)}px; line-height:2; word-wrap:break-word; }
    img, iframe, video { max-width:100% !important; height:auto; border-radius:12px; }
    .embed { position:relative; padding-bottom:56.25%; height:0; margin:0 0 18px; }
    .embed iframe { position:absolute; top:0; left:0; width:100% !important; height:100% !important; border-radius:14px; }
    p { margin:0 0 16px; }
    a { color:${link}; text-decoration:none; }
    h1,h2,h3 { line-height:1.6; }
    figure { margin:0 0 16px; }
    table { max-width:100%; display:block; overflow-x:auto; }
    blockquote { border-right:3px solid ${link}; margin:0 0 16px; padding:4px 16px 4px 0; opacity:.85; }
  </style></head><body>${media}${content}</body></html>`;
}

export default function ArticleScreen() {
  const nav = useNavigation<any>();
  const { params } = useRoute<any>();
  const slug: string = params.slug;
  const { width } = useWindowDimensions();
  const { c, dark, fontScale, bumpFont, lang, t } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  const { has, toggle } = useBookmarks();
  const [post, setPost] = useState<Post | null>(null);
  const [related, setRelated] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [webHeight, setWebHeight] = useState(300);

  const load = () => {
    setLoading(true);
    setError(false);
    const ac = new AbortController();
    api
      .post(slug, ac.signal)
      .then((r) => {
        if (r.success && r.data) {
          setPost(r.data);
          setRelated(r.related || []);
        } else setError(true);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(load, [slug]);

  // Bookmark toggle in the header.
  useLayoutEffect(() => {
    const saved = post ? has(post.id) : false;
    nav.setOptions({
      headerRight: () =>
        post ? (
          <Pressable onPress={() => toggle(post)} hitSlop={12} style={{ paddingHorizontal: 4 }}>
            <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={22} color={c.primary} />
          </Pressable>
        ) : null,
    });
  }, [nav, post, has, toggle, c]);

  if (loading) return <ArticleSkeleton />;
  if (error || !post) return <ErrorState onRetry={load} />;

  const video = videoFor(post);
  const hero = mediaUrl(post.image_big || post.image_slider || post.image_mid);
  const showHero = !video && !!hero;
  const share = () => Share.share({ message: `${post.title}\n${SITE}` }).catch(() => {});

  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ paddingBottom: 36 }}>
      {showHero && <Image source={{ uri: hero }} contentFit="cover" transition={200} style={s.hero} />}
      <View style={s.head}>
        {!!post.category_name && (
          <View style={[s.badge, { backgroundColor: post.category_color || c.primary }]}>
            <Text style={s.badgeText}>{post.category_name}</Text>
          </View>
        )}
        <Text style={s.title}>{post.title}</Text>
        <View style={s.metaRow}>
          <View style={s.metaLeft}>
            <Ionicons name="time-outline" size={14} color={c.textMuted} />
            <Text style={s.meta}>{timeAgo(post.created_at, lang)}</Text>
            {!!post.pageviews && (
              <>
                <Ionicons name="eye-outline" size={14} color={c.textMuted} style={{ marginRight: 8 }} />
                <Text style={s.meta}>{post.pageviews}</Text>
              </>
            )}
          </View>
          <Pressable onPress={share} hitSlop={10} style={s.shareBtn}>
            <Ionicons name="share-social" size={16} color="#fff" />
            <Text style={s.shareTxt}>{t('article.share')}</Text>
          </Pressable>
        </View>
        {!!post.summary && <Text style={s.summary}>{post.summary}</Text>}
        <View style={s.toolbar}>
          <Text style={s.toolbarLabel}>{t('article.fontSize')}</Text>
          <Pressable style={s.sizeBtn} onPress={() => bumpFont(-1)} hitSlop={6}>
            <Text style={s.sizeMinus}>A</Text>
          </Pressable>
          <Pressable style={s.sizeBtn} onPress={() => bumpFont(1)} hitSlop={6}>
            <Text style={s.sizePlus}>A</Text>
          </Pressable>
        </View>
        <View style={s.rule} />
      </View>

      <WebView
        originWhitelist={['*']}
        source={{ html: htmlDoc(post.content || post.summary || '', video, dark, fontScale), baseUrl: SITE }}
        style={{ width, height: webHeight, backgroundColor: c.bg }}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        injectedJavaScript={`(function(){function s(){window.ReactNativeWebView.postMessage(String(document.body.scrollHeight));}window.addEventListener('load',s);setTimeout(s,400);setTimeout(s,1200);})();true;`}
        onMessage={(e) => {
          const h = Number(e.nativeEvent.data);
          if (h && Math.abs(h - webHeight) > 16) setWebHeight(h + 24);
        }}
      />

      <RelatedPosts posts={related} onOpen={(p) => nav.push('Article', { slug: p.id, title: p.title })} />
      <Comments postId={post.id} />
    </ScrollView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    hero: { width: '100%', height: 240, backgroundColor: c.skeleton },
    head: { paddingHorizontal: spacing(4), paddingTop: spacing(4) },
    badge: { alignSelf: 'flex-start', paddingHorizontal: spacing(3), paddingVertical: 4, borderRadius: radius.sm, marginBottom: spacing(2.5) },
    badgeText: { color: '#fff', fontFamily: fonts.bold, fontSize: 12.5 },
    title: { fontSize: 24, lineHeight: 38, fontFamily: fonts.bold, color: c.text, textAlign: 'right' },
    metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing(3) },
    metaLeft: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    meta: { fontSize: 12.5, color: c.textMuted, fontFamily: fonts.regular, marginLeft: 6 },
    shareBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: c.primary, paddingHorizontal: spacing(3.5), paddingVertical: spacing(2), borderRadius: 20 },
    shareTxt: { color: '#fff', fontFamily: fonts.bold, fontSize: 13 },
    summary: { fontSize: 17.5, lineHeight: 30, color: c.textMuted, fontFamily: fonts.medium, textAlign: 'right', marginTop: spacing(3) },
    toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: spacing(2), marginTop: spacing(4) },
    toolbarLabel: { fontSize: 13, color: c.textMuted, fontFamily: fonts.medium, marginLeft: spacing(1) },
    sizeBtn: { width: 38, height: 34, borderRadius: radius.sm, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' },
    sizeMinus: { fontSize: 13, fontFamily: fonts.bold, color: c.primaryDark },
    sizePlus: { fontSize: 19, fontFamily: fonts.bold, color: c.primaryDark },
    rule: { height: 1, backgroundColor: c.border, marginTop: spacing(3) },
  });
