import React, { useMemo } from 'react';
import { View, Text, Pressable, Image, Linking, Share, Switch, ScrollView, Alert, StyleSheet, I18nManager } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SITE } from '../api';
import { useTheme, Palette, radius, spacing, fonts, shadow } from '../theme';

const version: string = require('../../app.json').expo.version;

export default function AboutScreen() {
  const { c, dark, toggle, lang, setLang, t } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);

  const switchLang = () => {
    const next = lang === 'ar' ? 'en' : 'ar';
    setLang(next);
    Alert.alert(t('app.name'), t('about.restart'));
  };

  const Row = ({ icon, label, onPress, right }: any) => (
    <Pressable style={({ pressed }) => [s.row, pressed && { opacity: 0.6 }]} onPress={onPress} disabled={!onPress}>
      <View style={s.rowIcon}>
        <Ionicons name={icon} size={18} color={c.primary} />
      </View>
      <Text style={s.rowLabel}>{label}</Text>
      {right ?? <Ionicons name={lang === 'ar' ? 'chevron-back' : 'chevron-forward'} size={18} color={c.textMuted} />}
    </Pressable>
  );

  return (
    <ScrollView style={{ backgroundColor: c.surface }} contentContainerStyle={{ padding: spacing(4) }}>
      <View style={s.header}>
        <Image source={require('../../assets/icon.png')} style={s.logo} />
        <Text style={s.name}>{t('app.name')}</Text>
        <Text style={s.version}>{t('about.version')} {version}</Text>
      </View>

      <View style={s.card}>
        <Row
          icon="language-outline"
          label={t('about.language')}
          onPress={switchLang}
          right={<Text style={s.value}>{lang === 'ar' ? 'العربية' : 'English'}</Text>}
        />
        <View style={s.divider} />
        <Row
          icon="moon-outline"
          label={t('about.darkMode')}
          right={<Switch value={dark} onValueChange={toggle} trackColor={{ true: c.primary }} />}
        />
        <View style={s.divider} />
        <Row icon="globe-outline" label={t('about.visitSite')} onPress={() => Linking.openURL(SITE)} />
        <View style={s.divider} />
        <Row icon="shield-checkmark-outline" label={t('about.privacy')} onPress={() => Linking.openURL(`${SITE}/app-privacy.html`)} />
        <View style={s.divider} />
        <Row icon="share-social-outline" label={t('about.shareApp')} onPress={() => Share.share({ message: `${t('about.shareMsg')}\n${SITE}` })} />
      </View>

      <Text style={s.footer}>{t('about.copyright')}</Text>
    </ScrollView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    header: { alignItems: 'center', paddingVertical: spacing(6) },
    logo: { width: 84, height: 84, borderRadius: 20 },
    name: { fontSize: 22, fontFamily: fonts.bold, color: c.text, marginTop: spacing(3) },
    version: { fontSize: 13, fontFamily: fonts.regular, color: c.textMuted, marginTop: 4 },
    card: { backgroundColor: c.card, borderRadius: radius.lg, paddingHorizontal: spacing(4), ...shadow },
    row: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing(3.5), gap: spacing(3) },
    rowIcon: { width: 34, height: 34, borderRadius: 10, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' },
    rowLabel: { flex: 1, fontSize: 15.5, fontFamily: fonts.medium, color: c.text, textAlign: I18nManager.isRTL ? 'right' : 'left' },
    value: { fontSize: 14, fontFamily: fonts.bold, color: c.primary },
    divider: { height: StyleSheet.hairlineWidth, backgroundColor: c.border },
    footer: { textAlign: 'center', color: c.textMuted, fontFamily: fonts.regular, fontSize: 12.5, marginTop: spacing(6) },
  });
