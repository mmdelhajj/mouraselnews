import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api, Comment } from '../api';
import { timeAgo } from '../i18n';
import { useTheme, Palette, radius, spacing, fonts } from '../theme';

export default function Comments({ postId }: { postId: string }) {
  const { c, lang, t } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  const [list, setList] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState('');

  const fetchComments = () => {
    const ac = new AbortController();
    api
      .comments(postId, ac.signal)
      .then((r) => setList(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(fetchComments, [postId]);

  const submit = async () => {
    if (name.trim() === '' || text.trim() === '' || sending) return;
    setSending(true);
    setNotice('');
    try {
      const r = await api.submitComment({ post_id: postId, name: name.trim(), comment: text.trim() });
      if (r.success) {
        setText('');
        setNotice(r.pending ? t('comments.pending') : t('comments.posted'));
        if (!r.pending) fetchComments();
      } else {
        setNotice(t('comments.error'));
      }
    } catch {
      setNotice(t('comments.error'));
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={s.wrap}>
      <Text style={s.heading}>{t('comments.title')}{list.length ? ` (${list.length})` : ''}</Text>

      {/* add form */}
      <View style={s.form}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder={t('comments.name')}
          placeholderTextColor={c.textMuted}
          style={s.nameInput}
        />
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={t('comments.write')}
          placeholderTextColor={c.textMuted}
          style={s.textInput}
          multiline
        />
        <Pressable style={[s.sendBtn, (!name.trim() || !text.trim()) && { opacity: 0.5 }]} onPress={submit} disabled={sending}>
          {sending ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Ionicons name="send" size={15} color="#fff" />
              <Text style={s.sendTxt}>{t('comments.send')}</Text>
            </>
          )}
        </Pressable>
        {!!notice && <Text style={s.notice}>{notice}</Text>}
      </View>

      {/* list */}
      {loading ? (
        <ActivityIndicator color={c.primary} style={{ marginVertical: 16 }} />
      ) : list.length === 0 ? (
        <Text style={s.empty}>{t('comments.empty')}</Text>
      ) : (
        list.map((cm) => (
          <View key={cm.id} style={[s.item, { marginRight: cm.parent_id !== '0' ? spacing(6) : 0 }]}>
            <View style={s.itemHead}>
              <View style={s.avatar}>
                <Text style={s.avatarTxt}>{(cm.name || '؟').trim().charAt(0)}</Text>
              </View>
              <Text style={s.itemName}>{cm.name}</Text>
              <Text style={s.itemTime}>{timeAgo(cm.created_at, lang)}</Text>
            </View>
            <Text style={s.itemBody}>{cm.comment}</Text>
          </View>
        ))
      )}
    </View>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    wrap: { paddingHorizontal: spacing(4), paddingTop: spacing(5), paddingBottom: spacing(4), backgroundColor: c.bg },
    heading: { fontSize: 18, fontFamily: fonts.bold, color: c.text, textAlign: 'right', marginBottom: spacing(3) },
    form: { backgroundColor: c.surface, borderRadius: radius.lg, padding: spacing(3), marginBottom: spacing(4), gap: spacing(2) },
    nameInput: { backgroundColor: c.card, borderRadius: radius.sm, paddingHorizontal: spacing(3), height: 42, color: c.text, textAlign: 'right', fontFamily: fonts.regular },
    textInput: { backgroundColor: c.card, borderRadius: radius.sm, paddingHorizontal: spacing(3), paddingTop: spacing(2.5), minHeight: 72, color: c.text, textAlign: 'right', textAlignVertical: 'top', fontFamily: fonts.regular },
    sendBtn: { flexDirection: 'row', alignSelf: 'flex-start', alignItems: 'center', gap: 6, backgroundColor: c.primary, paddingHorizontal: spacing(5), paddingVertical: spacing(2.5), borderRadius: radius.md },
    sendTxt: { color: '#fff', fontFamily: fonts.bold, fontSize: 14 },
    notice: { color: c.primary, fontFamily: fonts.medium, fontSize: 13, textAlign: 'right' },
    empty: { color: c.textMuted, fontFamily: fonts.regular, textAlign: 'center', marginVertical: spacing(4) },
    item: { paddingVertical: spacing(3), borderBottomWidth: StyleSheet.hairlineWidth, borderColor: c.border },
    itemHead: { flexDirection: 'row', alignItems: 'center', gap: spacing(2), marginBottom: 6 },
    avatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' },
    avatarTxt: { color: c.primaryDark, fontFamily: fonts.bold, fontSize: 14 },
    itemName: { color: c.text, fontFamily: fonts.bold, fontSize: 14 },
    itemTime: { color: c.textMuted, fontFamily: fonts.regular, fontSize: 12, marginRight: 'auto' },
    itemBody: { color: c.text, fontFamily: fonts.regular, fontSize: 15, lineHeight: 24, textAlign: 'right' },
  });
