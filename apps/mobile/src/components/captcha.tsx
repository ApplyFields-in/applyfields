/**
 * Cloudflare Turnstile for the endpoints that send a code (sign-up, reset password), same as the
 * website. Renders nothing until EXPO_PUBLIC_TURNSTILE_SITE_KEY is set; the API only asks for a
 * token once TURNSTILE_SECRET_KEY is set, so set both together. The page is served as if from
 * WEB_URL, which must be one of the widget's hostnames in Cloudflare. Tokens are single-use:
 * bump `resetKey` after every request that used one.
 */
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

import { WEB_URL } from '@/lib/share';

export const CAPTCHA_SITE_KEY = (process.env.EXPO_PUBLIC_TURNSTILE_SITE_KEY ?? '').trim();

const page = (key: string) => `<!doctype html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1">
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<style>html,body{margin:0;display:flex;justify-content:center;background:transparent}</style></head>
<body><div class="cf-turnstile" data-sitekey="${key}" data-callback="ok" data-expired-callback="no" data-error-callback="no"></div>
<script>
function ok(t){window.ReactNativeWebView.postMessage(t)}
function no(){window.ReactNativeWebView.postMessage('')}
</script></body></html>`;

export function Captcha({ onToken, resetKey = 0 }: { onToken: (token: string) => void; resetKey?: number }) {
  if (!CAPTCHA_SITE_KEY) return null;
  return (
    <View style={{ height: 70 }}>
      <WebView
        key={resetKey}
        originWhitelist={['*']}
        source={{ html: page(CAPTCHA_SITE_KEY), baseUrl: WEB_URL }}
        onMessage={(e) => onToken(e.nativeEvent.data)}
        scrollEnabled={false}
        style={{ backgroundColor: 'transparent' }}
      />
    </View>
  );
}
