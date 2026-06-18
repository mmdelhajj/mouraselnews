import React, { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Post, mediaUrl } from '../api';
import { timeAgo } from '../i18n';
import { useTheme, Palette, radius, spacing, fonts, shadow } from '../theme';

const blurhash = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4';

export default function PostCard({ post, onPress }: { post: Post; onPress: (p: Post) => void }) {
  const { c, lang } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  const img = mediaUrl(post.image_mid || post.image_small || post.image_big);
  const isVideo = post.post_type === 'video';
  return (
    <Pressable style={({ pressed }) => [s.card, pressed && { opacity: 0.85 }]} onPress={() => onPress(post)}>
      <View>
        <Image
          source={img ? { uri: img } : undefined}
          placeholder={{ blurhash }}
          contentFit="cover"
          transition={200}
          style={s.thumb}
        />
        {isVideo && (
          <View style={s.playOuter}>
            <View style={s.playCircle}>
              <Ionicons name="play" size={16} color="#fff" style={{ marginLeft: 2 }} />
            </View>
          </View>
        )}
      </View>
      <View style={s.body}>
        {!!post.category_name && (
          <Text numberOfLines={1} style={[s.cat, { color: post.category_color || c.primary }]}>
            {post.category_name}
          </Text>
        )}
        <Text numberOfLines={3} style={s.title}>
          {post.title}
        </Text>
        <View style={s.metaRow}>
          <Ionicons name="time-outline" size={13} color={c.textMuted} />
          <Text style={s.meta}>{timeAgo(post.created_at, lang)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      backgroundColor: c.card,
      marginHorizontal: spacing(4),
      marginVertical: spacing(1.5),
      borderRadius: radius.lg,
      padding: spacing(2.5),
      gap: spacing(3),
      alignItems: 'center',
      ...shadow,
    },
    thumb: { width: 116, height: 92, borderRadius: radius.md, backgroundColor: c.skeleton },
    playOuter: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
    playCircle: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: 'rgba(0,0,0,0.55)',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: 'rgba(255,255,255,0.85)',
    },
    body: { flex: 1, justifyContent: 'center', paddingVertical: 2 },
    cat: { fontSize: 12.5, fontFamily: fonts.bold, marginBottom: 4 },
    title: { fontSize: 16, lineHeight: 25, fontFamily: fonts.bold, color: c.text, textAlign: 'right' },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
    meta: { fontSize: 12, color: c.textMuted, fontFamily: fonts.regular },
  });
