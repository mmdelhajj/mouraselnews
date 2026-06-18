import React, { useMemo } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Post, mediaUrl } from '../api';
import { useTheme, Palette, radius, spacing, fonts } from '../theme';

export default function RelatedPosts({ posts, onOpen }: { posts: Post[]; onOpen: (p: Post) => void }) {
  const { c, t } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  if (!posts?.length) return null;
  return (
    <View style={s.wrap}>
      <Text style={s.heading}>{t('related.title')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row}>
        {posts.map((p) => {
          const img = mediaUrl(p.image_mid || p.image_small || p.image_big);
          return (
            <Pressable key={p.id} style={({ pressed }) => [s.card, pressed && { opacity: 0.8 }]} onPress={() => onOpen(p)}>
              <Image source={img ? { uri: img } : undefined} contentFit="cover" transition={150} style={s.img} />
              {!!p.category_name && (
                <Text numberOfLines={1} style={[s.cat, { color: p.category_color || c.primary }]}>
                  {p.category_name}
                </Text>
              )}
              <Text numberOfLines={3} style={s.title}>
                {p.title}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    wrap: { paddingTop: spacing(5), backgroundColor: c.bg },
    heading: { fontSize: 18, fontFamily: fonts.bold, color: c.text, textAlign: 'right', paddingHorizontal: spacing(4), marginBottom: spacing(3) },
    row: { paddingHorizontal: spacing(4), gap: spacing(3) },
    card: { width: 170 },
    img: { width: 170, height: 108, borderRadius: radius.md, backgroundColor: c.skeleton, marginBottom: spacing(2) },
    cat: { fontSize: 11.5, fontFamily: fonts.bold, marginBottom: 2, textAlign: 'right' },
    title: { fontSize: 14, lineHeight: 21, fontFamily: fonts.medium, color: c.text, textAlign: 'right' },
  });
