import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ComponentType, type Ref } from 'react';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardSpace } from './keyboard-space';
import { SplashIntro } from './splash-intro';
import { googleIdToken, googleSignInAvailable, googleSignOut } from './lib/google';
import { registerForPush, unregisterPush } from './lib/push';
import { WebView, type WebViewMessageEvent, type WebViewNavigation } from 'react-native-webview';
import type { WebViewProps } from 'react-native-webview/lib/WebView';
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';

type WebViewHandle = {
  goBack: () => void;
  reload: () => void;
  injectJavaScript?: (script: string) => void;
};

const NativeWebView = WebView as unknown as ComponentType<WebViewProps & { ref?: Ref<WebViewHandle> }>;

const SERVICE_URL = (process.env.EXPO_PUBLIC_SERVICE_URL || 'https://applyfields-4alm.vercel.app').replace(/\/$/, '');

/** Google refuses its web sign-in inside a WebView: the site's Google button asks the app instead (packages/ui GoogleButton). */
const NATIVE_GOOGLE_FLAG = 'window.__afNativeGoogle = true; true;';

const EXTERNAL_SCHEMES = ['tel:', 'mailto:', 'sms:', 'upi:', 'whatsapp:', 'intent:', 'geo:'];

/** Bridges the WebView localStorage auth token into native so push notifications register once signed in. */
const AUTH_BRIDGE_SCRIPT = `
(function() {
  function syncAuth() {
    try {
      var token = window.localStorage.getItem('accessToken') || '';
      window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'af_auth', token: token }));
    } catch (e) {}
  }
  syncAuth();
  if (!window.__afAuthPatched) {
    window.__afAuthPatched = true;
    var origSet = window.localStorage.setItem;
    var origRemove = window.localStorage.removeItem;
    window.localStorage.setItem = function(k) {
      origSet.apply(this, arguments);
      if (k === 'accessToken') syncAuth();
    };
    window.localStorage.removeItem = function(k) {
      origRemove.apply(this, arguments);
      if (k === 'accessToken') syncAuth();
    };
  }
})();
true;
`;

function ServiceWebShell() {
  const webViewRef = useRef<WebViewHandle>(null);
  const lastAuthTokenRef = useRef<string | null>(null);
  const handledNotifRef = useRef<string | null>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [startUrl, setStartUrl] = useState(SERVICE_URL);
  const loadedRef = useRef(false);

  const lastResponse = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!lastResponse) return;
    const id = lastResponse.notification.request.identifier;
    if (handledNotifRef.current === id) return;
    handledNotifRef.current = id;

    const rawLink = (lastResponse.notification.request.content.data as { link?: unknown } | undefined)?.link;
    if (typeof rawLink === 'string' && rawLink.trim()) {
      const targetUrl = rawLink.startsWith('http')
        ? rawLink
        : `${SERVICE_URL}${rawLink.startsWith('/') ? rawLink : `/${rawLink}`}`;
      // Opened by the notification: there is no page to run script in yet, so start on the link itself.
      if (loadedRef.current) webViewRef.current?.injectJavaScript?.(`window.location.assign(${JSON.stringify(targetUrl)}); true;`);
      else setStartUrl(targetUrl);
    }
  }, [lastResponse]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [canGoBack]);

  const handleNavigationChange = (navState: WebViewNavigation) => {
    setCanGoBack(navState.canGoBack);
  };

  const handleShouldStartLoad = (request: ShouldStartLoadRequest) => {
    const url = request.url || '';
    if (EXTERNAL_SCHEMES.some((scheme) => url.startsWith(scheme))) {
      void Linking.openURL(url).catch(() => {});
      return false;
    }
    return true;
  };

  const handleWebViewMessage = (event: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data) as { type?: string; token?: string };
      if (msg.type === 'af_google') {
        void (async () => {
          const google = await googleIdToken();
          await googleSignOut(); // the site keeps the session; next tap shows the account picker again
          if ('error' in google) {
            if (google.error !== 'cancelled') Alert.alert('Google sign-in', google.error);
            return;
          }
          const detail = JSON.stringify({ credential: google.idToken });
          webViewRef.current?.injectJavaScript?.(
            `window.dispatchEvent(new CustomEvent('af-google-credential', { detail: ${detail} })); true;`,
          );
        })();
        return;
      }
      if (msg.type === 'af_auth') {
        const token = (msg.token || '').trim();
        if (token) {
          lastAuthTokenRef.current = token;
          void registerForPush(token);
        } else if (lastAuthTokenRef.current) {
          const prev = lastAuthTokenRef.current;
          lastAuthTokenRef.current = null;
          void unregisterPush(prev);
        }
      }
    } catch {
      // Ignore unrelated WebView messages
    }
  };

  const retryLoad = () => {
    setHasError(false);
    setLoading(true);
    webViewRef.current?.reload();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <StatusBar style="dark" />

      {hasError ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorTitle}>Unable to connect to ApplyFields Services</Text>
          <Text style={styles.errorSubtitle}>
            Check your internet connection and try again.
          </Text>
          <Pressable style={styles.retryButton} onPress={retryLoad}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <NativeWebView
          ref={webViewRef}
          source={{ uri: startUrl }}
          style={styles.webview}
          javaScriptEnabled
          domStorageEnabled
          geolocationEnabled
          allowsBackForwardNavigationGestures
          pullToRefreshEnabled
          setSupportMultipleWindows={false}
          injectedJavaScriptBeforeContentLoaded={googleSignInAvailable ? NATIVE_GOOGLE_FLAG : undefined}
          injectedJavaScript={AUTH_BRIDGE_SCRIPT}
          onMessage={handleWebViewMessage}
          onNavigationStateChange={handleNavigationChange}
          onShouldStartLoadWithRequest={handleShouldStartLoad}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => {
            setLoading(false);
            loadedRef.current = true;
            webViewRef.current?.injectJavaScript?.(AUTH_BRIDGE_SCRIPT);
          }}
          onError={() => {
            setLoading(false);
            loadedRef.current = false;
            setHasError(true);
          }}
        />
      )}

      {loading && !hasError && (
        <View style={styles.loaderOverlay} pointerEvents="none">
          <ActivityIndicator size="large" color="#a01321" />
        </View>
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <KeyboardSpace>
        <ServiceWebShell />
      </KeyboardSpace>
      <SplashIntro />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  webview: {
    flex: 1,
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
  },
  errorBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    backgroundColor: '#F8FAFC',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#082046',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorSubtitle: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#a01321',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
