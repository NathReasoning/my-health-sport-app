/* My Health Sport — Capacitor native bridge (graceful no-op on Web/PWA) */
(function () {
  const cap = window.Capacitor;
  const isNative = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  const plugins = (cap && cap.Plugins) || {};

  function safeCall(fn) {
    try {
      const r = fn();
      if (r && typeof r.catch === 'function') r.catch(() => {});
    } catch (e) { /* no-op on unsupported platforms */ }
  }

  function initNativeUI() {
    if (!isNative) return;
    document.documentElement.classList.add('is-native', 'is-capacitor');
    if (typeof cap.getPlatform === 'function') {
      document.documentElement.classList.add('plat-' + cap.getPlatform());
    }

    if (plugins.StatusBar) {
      safeCall(() => plugins.StatusBar.setStyle({ style: 'DARK' }));
      safeCall(() => plugins.StatusBar.setBackgroundColor({ color: '#06080c' }));
      safeCall(() => plugins.StatusBar.setOverlaysWebView({ overlay: false }));
    }

    if (plugins.SplashScreen) {
      setTimeout(() => safeCall(() => plugins.SplashScreen.hide({ fadeOutDuration: 220 })), 120);
    }

    if (plugins.App && typeof plugins.App.addListener === 'function') {
      plugins.App.addListener('backButton', () => {
        const handled = typeof window.__mhsHandleBack === 'function' ? window.__mhsHandleBack() : false;
        if (!handled && typeof plugins.App.minimizeApp === 'function') {
          safeCall(() => plugins.App.minimizeApp());
        } else if (!handled && typeof plugins.App.exitApp === 'function') {
          safeCall(() => plugins.App.exitApp());
        }
      });
    }
  }

  window.NATIVE = {
    isNative,
    platform: isNative && typeof cap.getPlatform === 'function' ? cap.getPlatform() : 'web',
    haptic(kind) {
      if (!isNative || !plugins.Haptics) return false;
      if (kind === 'success') {
        safeCall(() => plugins.Haptics.notification({ type: 'SUCCESS' }));
      } else if (kind === 'warn') {
        safeCall(() => plugins.Haptics.notification({ type: 'WARNING' }));
      } else if (kind === 'heavy') {
        safeCall(() => plugins.Haptics.impact({ style: 'MEDIUM' }));
      } else {
        safeCall(() => plugins.Haptics.impact({ style: 'LIGHT' }));
      }
      return true;
    },
    hideSplash() {
      if (isNative && plugins.SplashScreen) {
        safeCall(() => plugins.SplashScreen.hide({ fadeOutDuration: 220 }));
      }
    },
    setStatusColor(hex) {
      if (isNative && plugins.StatusBar && hex) {
        safeCall(() => plugins.StatusBar.setBackgroundColor({ color: hex }));
      }
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNativeUI);
  } else {
    initNativeUI();
  }
})();
