import type { CSSProperties } from 'react';
import { PLAY_LABEL, PLAY_URL, readInstallEnv } from '@/lib/install';

// The Android line under an install button on the invite and email-link pages
// (SITE-ANDROID-1). Once the App Store switch is on, those buttons go to the
// App Store, so this line tells an Android visitor where their copy is: the
// Google Play page once NEXT_PUBLIC_PLAY_LIVE is "1", else that it is coming.
// Before launch the buttons ask for a beta invite by email, which covers both
// platforms, so the line stays off.

const line: CSSProperties = {
  margin: '14px 0 0',
  fontSize: 14,
  lineHeight: 1.5,
  color: '#5b6270',
};

export default function AndroidLine() {
  const { appStoreLive, playLive } = readInstallEnv();
  if (!appStoreLive) return null;
  if (playLive) {
    return (
      <p style={line}>
        On Android?{' '}
        <a href={PLAY_URL} style={{ fontWeight: 700 }}>
          {PLAY_LABEL}
        </a>
      </p>
    );
  }
  return <p style={line}>On Android? Bird League is coming soon to Google Play.</p>;
}
