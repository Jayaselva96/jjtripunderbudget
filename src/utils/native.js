export const isNativePlatform = () => {
  try {
    return Boolean(window.Capacitor?.isNativePlatform?.());
  } catch {
    return false;
  }
};

export async function configureNativeShell(theme = 'light') {
  if (!isNativePlatform()) return;
  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar');
    // Edge-to-edge friendly on Android 15/16 (MainActivity applies WindowInsets cleanly)
    await StatusBar.setOverlaysWebView({ overlay: true });
    await StatusBar.setStyle({ style: Style.Dark });
    // Legacy Android <= 14 fallback (safely ignored on API 35+)
    await StatusBar.setBackgroundColor({
      color: theme === 'dark' ? '#0B1220' : '#0D223D',
    }).catch(() => {});
  } catch {
    // Plugin unavailable
  }
}

export async function hideNativeSplash() {
  if (!isNativePlatform()) return;
  try {
    const { SplashScreen } = await import('@capacitor/splash-screen');
    await SplashScreen.hide();
  } catch {
    // Plugin unavailable
  }
}

export async function triggerHaptic(type = 'light') {
  if (!isNativePlatform()) {
    if (navigator.vibrate) {
      navigator.vibrate(type === 'medium' ? 18 : 10);
    }
    return;
  }
  try {
    const { Haptics, ImpactStyle } = await import('@capacitor/haptics');
    await Haptics.impact({
      style: type === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light,
    });
  } catch {
    // Ignore
  }
}

export async function shareContent({ title, text, url }) {
  if (isNativePlatform()) {
    try {
      const { Share } = await import('@capacitor/share');
      await Share.share({ title, text, url });
      return 'shared';
    } catch {
      return 'cancelled';
    }
  }
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return 'shared';
    } catch {
      return 'cancelled';
    }
  }
  try {
    await navigator.clipboard.writeText(url ? `${text}\n${url}` : text);
    return 'copied';
  } catch {
    return 'failed';
  }
}
