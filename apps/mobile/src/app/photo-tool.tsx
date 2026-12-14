/**
 * Photo & signature resizer, the website's /tools/photo-resizer on the phone: pick a photo (gallery or
 * camera), pick the upload rule, get a JPEG that fits it. Same presets, size search and padding as
 * the website (@applyfields/types image-fit); the encoder here is expo-image-manipulator. The photo
 * never leaves the phone.
 */
import type { ResizeTarget } from '@applyfields/types';
import { PRESETS, fitToSize, formatSize, padJpegBytes } from '@applyfields/types';
import { File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Card, Chips, Muted } from '@/components/ui';
import { C, R, S, column } from '@/theme';

type Picked = { uri: string; width: number; height: number };
type Out = { uri: string; size: number; width: number; height: number };

/** Longest side when the shape is kept, same as the website. */
const MAX_SIDE = 2000;

async function resize(src: Picked, t: ResizeTarget): Promise<Out> {
  const fixed = !!(t.width && t.height);
  const fit = Math.min(1, MAX_SIDE / Math.max(src.width, src.height));
  // ponytail: every try writes a JPEG to the cache dir; the OS clears it. Delete tries if it piles up.
  const encode = async (quality: number, scale: number): Promise<Out> => {
    const ctx = ImageManipulator.manipulate(src.uri);
    if (fixed) {
      // Centre-crop ("cover") to the target shape so a face or signature isn't squashed.
      const s = Math.max(t.width! / src.width, t.height! / src.height);
      const sw = Math.min(src.width, t.width! / s);
      const sh = Math.min(src.height, t.height! / s);
      ctx.crop({ originX: (src.width - sw) / 2, originY: (src.height - sh) / 2, width: sw, height: sh });
      ctx.resize({ width: t.width!, height: t.height! });
    } else {
      ctx.resize({ width: Math.max(1, Math.round(src.width * fit * scale)), height: Math.max(1, Math.round(src.height * fit * scale)) });
    }
    const img = await ctx.renderAsync();
    const saved = await img.saveAsync({ compress: quality, format: SaveFormat.JPEG });
    return { uri: saved.uri, width: saved.width, height: saved.height, size: new File(saved.uri).size ?? 0 };
  };

  const out = await fitToSize(encode, t.maxKB * 1024, { shrink: !fixed });
  if (!out) throw new Error(`This photo can't be made smaller than ${t.maxKB} KB at this size.`);
  if (!t.minKB || out.size >= t.minKB * 1024) return out;
  // Portals refuse files under their minimum: pad with a JPEG comment (picture unchanged).
  const file = new File(out.uri);
  const padded = padJpegBytes(await file.bytes(), t.minKB * 1024);
  file.write(padded);
  return { ...out, size: padded.length };
}

export default function PhotoTool() {
  const insets = useSafeAreaInsets();
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const [src, setSrc] = useState<Picked | null>(null);
  const [out, setOut] = useState<Out | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const preset = PRESETS.find((p) => p.id === presetId)!;

  async function run(picked: Picked | null, id: string) {
    if (!picked) return;
    setBusy(true);
    setError(null);
    setOut(null);
    try {
      setOut(await resize(picked, PRESETS.find((p) => p.id === id)!));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not resize this photo.');
    } finally {
      setBusy(false);
    }
  }

  async function pick(camera: boolean) {
    if (camera) {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return setError('Allow camera access in Settings to take a photo here.');
    }
    const res = camera
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
    if (res.canceled || !res.assets[0]) return;
    const a = res.assets[0];
    const picked = { uri: a.uri, width: a.width, height: a.height };
    setSrc(picked);
    void run(picked, presetId);
  }

  function choose(id: string) {
    setPresetId(id);
    void run(src, id);
  }

  async function share() {
    if (!out) return;
    const named = new File(Paths.cache, `applyfields-${preset.id}-${Date.now()}.jpg`);
    new File(out.uri).copy(named);
    await Sharing.shareAsync(named.uri, { mimeType: 'image/jpeg', UTI: 'public.jpeg', dialogTitle: 'Save or send the photo' });
  }

  return (
    <ScrollView contentContainerStyle={[column, s.page, { paddingBottom: S.xxl + insets.bottom }]}>
      <Muted>
        Exam forms want photos and signatures at an exact size and file size. Pick the rule from your
        notification, then a photo. It stays on your phone.
      </Muted>
      <View style={s.bleed}>
        <Chips options={PRESETS.map((p) => ({ value: p.id, label: p.label }))} value={presetId} onChange={choose} />
      </View>
      <Muted>{preset.hint}</Muted>
      <View style={s.pair}>
        <Button label="Choose photo" icon="images-outline" onPress={() => pick(false)} disabled={busy} style={{ flex: 1 }} />
        <Button label="Take photo" icon="camera-outline" variant="secondary" onPress={() => pick(true)} disabled={busy} style={{ flex: 1 }} />
      </View>

      {busy ? <Muted>Resizing…</Muted> : null}
      {error ? <Text style={s.error}>{error}</Text> : null}

      {out ? (
        <Card style={s.card}>
          <Image source={{ uri: out.uri }} style={[s.preview, { aspectRatio: out.width / out.height }]} resizeMode="contain" />
          <Text style={s.result}>
            {out.width}×{out.height} px · {formatSize(out.size)} · JPG
          </Text>
          <Button label="Save or send" icon="share-outline" onPress={share} />
        </Card>
      ) : null}
      <Muted>The rule changes with each notification: check yours before you upload.</Muted>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { padding: S.lg, gap: S.md },
  bleed: { marginHorizontal: -S.lg },
  pair: { flexDirection: 'row', gap: S.md },
  card: { padding: S.lg, gap: S.md, alignItems: 'center' },
  preview: { width: '60%', maxHeight: 260, borderRadius: R.sm, backgroundColor: C.canvas },
  result: { color: C.navy, fontSize: 14, fontWeight: '700' },
  error: { color: C.bad, fontSize: 13, fontWeight: '600' },
});
