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
    hasTTS() {
      return !!(isNative && plugins.TextToSpeech && typeof plugins.TextToSpeech.speak === 'function');
    },
    speak(text, lang, rate, onStart, onEnd) {
      if (!isNative || !plugins.TextToSpeech || !text) return false;
      const done = () => { if (typeof onEnd === 'function') onEnd(); };
      safeCall(() => plugins.TextToSpeech.stop());
      if (typeof onStart === 'function') onStart();
      try {
        const p = plugins.TextToSpeech.speak({
          text: String(text),
          lang: lang === 'fr' ? 'fr-FR' : 'en-US',
          rate: Math.max(0.5, Math.min(2, Number(rate) || 1)),
          pitch: 1.0,
          volume: 1.0,
          category: 'ambient',
        });
        if (p && typeof p.then === 'function') {
          p.then(done, done);
        } else {
          done();
        }
      } catch (e) {
        done();
      }
      return true;
    },
    stopSpeak() {
      if (isNative && plugins.TextToSpeech && typeof plugins.TextToSpeech.stop === 'function') {
        safeCall(() => plugins.TextToSpeech.stop());
        return true;
      }
      return false;
    },
    hasSTT() {
      return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    },
    listen(lang, onResult, onEnd) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) return null;
      try {
        const rec = new SR();
        rec.lang = lang === 'fr' ? 'fr-FR' : 'en-US';
        rec.interimResults = true;
        rec.maxAlternatives = 1;
        rec.continuous = false;
        let finalTxt = '';
        rec.onresult = (ev) => {
          let interim = '';
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            const t = ev.results[i][0] ? ev.results[i][0].transcript : '';
            if (ev.results[i].isFinal) finalTxt += t + ' ';
            else interim += t;
          }
          if (typeof onResult === 'function') onResult((finalTxt + interim).trim(), !!finalTxt.trim());
        };
        rec.onerror = () => { if (typeof onEnd === 'function') onEnd(finalTxt.trim(), true); };
        rec.onend = () => { if (typeof onEnd === 'function') onEnd(finalTxt.trim(), false); };
        rec.start();
        return rec;
      } catch (e) {
        if (typeof onEnd === 'function') onEnd('', true);
        return null;
      }
    },
    hasNotif() {
      return !!(isNative && plugins.LocalNotifications && typeof plugins.LocalNotifications.schedule === 'function');
    },
    async requestNotifPermission() {
      if (!isNative || !plugins.LocalNotifications) return 'unsupported';
      try {
        const cur = await plugins.LocalNotifications.checkPermissions();
        if (cur && cur.display === 'granted') return 'granted';
        const res = await plugins.LocalNotifications.requestPermissions();
        return (res && res.display === 'granted') ? 'granted' : 'denied';
      } catch (e) {
        return 'denied';
      }
    },
    async scheduleDailyReminder(timeStr, title, body) {
      if (!isNative || !plugins.LocalNotifications || !timeStr) return false;
      const parts = String(timeStr).split(':');
      const hour = parseInt(parts[0], 10);
      const minute = parseInt(parts[1], 10);
      if (!Number.isFinite(hour) || !Number.isFinite(minute)) return false;
      try {
        const perm = await plugins.LocalNotifications.checkPermissions();
        if (!perm || perm.display !== 'granted') return false;
        await plugins.LocalNotifications.cancel({ notifications: [{ id: 1001 }] }).catch(() => {});
        await plugins.LocalNotifications.schedule({
          notifications: [{
            id: 1001,
            title: String(title || 'My Health Sport'),
            body: String(body || 'Time to train!'),
            schedule: { on: { hour, minute }, repeats: true, allowWhileIdle: true },
          }],
        });
        return true;
      } catch (e) {
        return false;
      }
    },
    async cancelReminder() {
      if (!isNative || !plugins.LocalNotifications) return false;
      try {
        await plugins.LocalNotifications.cancel({ notifications: [{ id: 1001 }] });
        return true;
      } catch (e) {
        return false;
      }
    },
    async testNotification(title, body) {
      if (!isNative || !plugins.LocalNotifications) return false;
      try {
        const p = await this.requestNotifPermission();
        if (p !== 'granted') return false;
        await plugins.LocalNotifications.schedule({
          notifications: [{
            id: 1002,
            title: String(title || 'My Health Sport'),
            body: String(body || 'Spark is ready!'),
            schedule: { at: new Date(Date.now() + 3000), allowWhileIdle: true },
          }],
        });
        return true;
      } catch (e) {
        return false;
      }
    },
    keepAwake() {
      if (isNative && plugins.KeepAwake && typeof plugins.KeepAwake.keepAwake === 'function') {
        safeCall(() => plugins.KeepAwake.keepAwake());
        return true;
      }
      return false;
    },
    allowSleep() {
      if (isNative && plugins.KeepAwake && typeof plugins.KeepAwake.allowSleep === 'function') {
        safeCall(() => plugins.KeepAwake.allowSleep());
        return true;
      }
      return false;
    },
    openExternal(url) {
      if (!url) return false;
      if (isNative && plugins.Browser && typeof plugins.Browser.open === 'function') {
        safeCall(() => plugins.Browser.open({ url: String(url) }));
        return true;
      }
      return false;
    },
    hasShare() {
      return !!(isNative && plugins.Filesystem && plugins.Share && typeof plugins.Filesystem.writeFile === 'function' && typeof plugins.Share.share === 'function');
    },
    async shareFile(filename, data, isBase64, title) {
      if (!this.hasShare()) return false;
      try {
        const res = await plugins.Filesystem.writeFile({
          path: filename,
          data: data,
          directory: 'CACHE',
          encoding: isBase64 ? undefined : 'utf8',
        });
        if (!res || !res.uri) return false;
        await plugins.Share.share({
          title: title || filename,
          url: res.uri,
          dialogTitle: title || 'My Health Sport',
        });
        return true;
      } catch (e) {
        return false;
      }
    },
    async shareText(title, text) {
      if (!isNative || !plugins.Share || typeof plugins.Share.share !== 'function') return false;
      try {
        await plugins.Share.share({
          title: String(title || 'My Health Sport'),
          text: String(text || ''),
          dialogTitle: String(title || 'My Health Sport'),
        });
        return true;
      } catch (e) {
        return false;
      }
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNativeUI);
  } else {
    initNativeUI();
  }
})();
