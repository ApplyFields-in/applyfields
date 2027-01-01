/**
 * Android 15+ draws apps edge to edge and no longer shrinks them when the keyboard opens, so it covered
 * the box you type in. This shrinks the whole app instead, once, for every screen. iPhone screens handle
 * their own keyboard. Same file in all five apps.
 */
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';

export function KeyboardSpace({ children }: { children: ReactNode }) {
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" enabled={Platform.OS === 'android'}>
      {children}
    </KeyboardAvoidingView>
  );
}
