/**
 * The boy, for empty and error screens (same art as the websites). The frames sit on the app's canvas
 * colour, so use it only on C.canvas, not inside a white card.
 */
import LottieView, { type AnimationObject } from 'lottie-react-native';
import { View } from 'react-native';

import { useReduceMotion } from './fieldy-mascot';

// Lazy: ~400 KB each, so they are parsed the first time the pose is needed.
const SOURCES = {
  'page-error': (): AnimationObject => require('../../assets/lottie/boy/page-error.json'),
  'no-results': (): AnimationObject => require('../../assets/lottie/boy/no-results.json'),
  'nothing-saved': (): AnimationObject => require('../../assets/lottie/boy/nothing-saved.json'),
  'no-alerts': (): AnimationObject => require('../../assets/lottie/boy/no-alerts.json'),
  'no-applications': (): AnimationObject => require('../../assets/lottie/boy/no-applications.json'),
  'no-bookings': (): AnimationObject => require('../../assets/lottie/boy/no-bookings.json'),
  'no-documents': (): AnimationObject => require('../../assets/lottie/boy/no-documents.json'),
  'not-eligible': (): AnimationObject => require('../../assets/lottie/boy/not-eligible.json'),
  'sign-in': (): AnimationObject => require('../../assets/lottie/boy/sign-in.json'),
};
export type BoyPose = keyof typeof SOURCES;

export function BoyArt({ pose }: { pose: BoyPose }) {
  const still = useReduceMotion();
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <LottieView
        key={String(still)}
        source={SOURCES[pose]()}
        autoPlay={!still}
        loop={!still}
        resizeMode="contain"
        style={{ width: 240, height: 180 }}
      />
    </View>
  );
}
