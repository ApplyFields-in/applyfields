/**
 * A QR code drawn with plain Views (no SVG or canvas in this app). qrcode.create() is pure JS: it only
 * builds the module grid. Each row draws its dark runs as one View, so a booking QR is a few hundred Views.
 */
import QRCode from 'qrcode';
import { useMemo } from 'react';
import { View } from 'react-native';

export function QrCode({ value, size = 176, label }: { value: string; size?: number; label: string }) {
  const rows = useMemo(() => {
    const m = QRCode.create(value, { errorCorrectionLevel: 'M' }).modules;
    const out: { start: number; len: number }[][] = [];
    for (let r = 0; r < m.size; r++) {
      const runs: { start: number; len: number }[] = [];
      for (let c = 0; c < m.size; c++) {
        if (!m.get(r, c)) continue;
        const last = runs[runs.length - 1];
        if (last && last.start + last.len === c) last.len++;
        else runs.push({ start: c, len: 1 });
      }
      out.push(runs);
    }
    return out;
  }, [value]);

  const quiet = 2; // white border, in modules, so scanners find the edges
  const cell = size / (rows.length + quiet * 2);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={{ width: size, height: size, backgroundColor: '#ffffff', padding: cell * quiet }}
    >
      {rows.map((runs, r) => (
        <View key={r} style={{ height: cell }}>
          {runs.map((run) => (
            <View
              key={run.start}
              style={{ position: 'absolute', left: run.start * cell, width: run.len * cell, height: cell, backgroundColor: '#000000' }}
            />
          ))}
        </View>
      ))}
    </View>
  );
}
