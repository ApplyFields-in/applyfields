/**
 * Scan the booking QR a citizen shows at the counter (@applyfields/types/src/booking-qr).
 * The QR carries the booking id + the 4-digit start code, so one scan does what typing the code does:
 * new → accept → start, accepted → start (PATCH /bookings/partner/:id). The API checks the code and
 * that the booking is this centre's. Then the booking opens.
 */
import type { BookingDetail, BookingListResponse } from '@applyfields/types';
import { parseBookingQr } from '@applyfields/types/src/booking-qr';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Stack, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Loading, Muted } from '@/components/ui';
import { api } from '@/lib/api';
import { C, R, S } from '@/theme';

export default function Scan() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [message, setMessage] = useState<string | null>(null);
  const [working, setWorking] = useState(false);
  const busy = useRef(false); // the camera fires many times per second; handle one code at a time

  async function handle(text: string) {
    if (busy.current) return;
    busy.current = true;
    setWorking(true);
    setMessage(null);
    const done = (msg: string | null) => {
      setMessage(msg);
      setWorking(false);
      // Let the operator move the camera away before the next read.
      setTimeout(() => (busy.current = false), 1500);
    };

    const qr = parseBookingQr(text);
    if (!qr) return done('That is not an ApplyFields booking QR. Ask the citizen to open the booking in their app.');

    const inbox = await api.get<BookingListResponse>('/bookings/partner/inbox');
    const booking = inbox.data?.items.find((b) => b.id === qr.bookingId);
    if (!inbox.data) return done(inbox.error ?? 'Could not load your bookings.');
    if (!booking) return done('This booking is not for your centre.');

    if (booking.status === 'new') {
      const accepted = await api.patch<BookingDetail>(`/bookings/partner/${booking.id}`, { status: 'accepted' });
      if (!accepted.data) return done(accepted.error ?? 'Could not accept the booking.');
    }
    if (booking.status === 'new' || booking.status === 'accepted') {
      const started = await api.patch<BookingDetail>(`/bookings/partner/${booking.id}`, {
        status: 'in_progress',
        start_code: qr.startCode,
      });
      if (!started.data) return done(started.error ?? 'Could not start the work.');
    }
    busy.current = false;
    router.replace({ pathname: '/booking/[id]', params: { id: booking.id } });
  }

  if (!permission) return <Loading />;
  if (!permission.granted) {
    return (
      <View style={st.centre}>
        <Stack.Screen options={{ title: 'Scan booking QR' }} />
        <Text style={st.title}>Allow the camera</Text>
        <Muted style={{ textAlign: 'center' }}>
          The camera is used only to read the QR code on the citizen’s booking. Nothing is recorded.
        </Muted>
        <Button label="Allow camera" icon="camera-outline" onPress={() => void requestPermission()} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Stack.Screen options={{ title: 'Scan booking QR' }} />
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={working ? undefined : ({ data }) => void handle(data)}
      />
      <View style={st.frame} pointerEvents="none" />
      <View style={st.panel}>
        <Text style={st.panelTitle}>{working ? 'Starting the work…' : 'Point at the QR on the citizen’s booking'}</Text>
        {message ? <Text style={st.error}>{message}</Text> : null}
        <Muted style={{ color: '#d4d4d8' }}>No QR? Open the booking and type the 4-digit start code instead.</Muted>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: S.md, padding: S.xl, backgroundColor: C.canvas },
  title: { color: C.navy, fontSize: 18, fontWeight: '800' },
  frame: {
    position: 'absolute',
    alignSelf: 'center',
    top: '22%',
    width: 240,
    height: 240,
    borderRadius: R.lg,
    borderWidth: 3,
    borderColor: '#ffffff',
  },
  panel: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: S.xl, gap: S.sm, backgroundColor: 'rgba(0,0,0,0.65)' },
  panelTitle: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
  error: { color: '#ffb4a8', fontSize: 14, fontWeight: '700' },
});
