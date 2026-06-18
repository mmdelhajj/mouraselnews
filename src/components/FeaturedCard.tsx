import React, { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Post, mediaUrl } from '../api';
import { timeAgo } from '../i18n';
import { useTheme, Palette, radius, spacing, fonts, shadow } from '../theme';

const blurhash = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4';

export default function FeaturedCard({ post, onPress }: { post: Post; onPress: (p: Post) => void }) {
  const { c, lang, t } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  const img = mediaUrl(post.image_big || post.image_slider || post.image_mid);
  const isVideo = post.post_type === 'video';
  return (
    <Pressable style={({ pressed }) => [s.card, pressed && { opacity: 0.92 }]} onPress={() => onPress(post)}>
      <Image
        source={img ? { uri: img } : undefined}
        placeholder={{ blurhash }}
        contentFit="cover"
        transition={250}
        style={StyleSheet.absoluteFill}
      />
      <View style={s.shade} />
      {isVideo && (
        <View style={s.playOuter}>
          <View style={s.playCircle}>
            <Ionicons name="play" size={26} color="#fff" style={{ marginLeft: 3 }} />
          </View>
        </View>
      )}
      <View style={s.content}>
        <View style={[s.badge, { backgroundColor: post.category_color || c.primary }]}>
          <Text style={s.badgeText}>{post.category_name || t('featured.top')}</Text>
        </View>
        <Text numberOfLines={3} style={s.title}>
          {post.title}
        </Text>
        <Text style={s.meta}>{timeAgo(post.created_at, lang)}</Text>
      </View>
    </Pressable>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    card: {
      height: 230,
      marginHorizontal: spacing(4),
      marginTop: spacing(3),
      marginBottom: spacing(1),
      borderRadius: radius.xl,
      overflow: 'hidden',
      backgroundColor: c.skeleton,
      justifyContent: 'flex-end',
      ...shadow,
    },
    shade: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: c.overlay },
    content: { padding: spacing(4) },
    badge: { alignSelf: 'flex-start', paddingHorizontal: spacing(3), paddingVertical: 4, borderRadius: radius.sm, marginBottom: spacing(2) },
    badgeText: { color: '#fff', fontFamily: fonts.bold, fontSize: 12.5 },
    title: { color: '#fff', fontSize: 21, lineHeight: 32, fontFamily: fonts.bold, textAlign: 'right' },
    meta: { color: 'rgba(255,255,255,0.85)', fontSize: 12.5, marginTop: spacing(2), fontFamily: fonts.regular },
    playOuter: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
    playCircle: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: 'rgba(0,0,0,0.45)',
      borderWidth: 2,
      borderColor: 'rgba(255,255,255,0.9)',
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
