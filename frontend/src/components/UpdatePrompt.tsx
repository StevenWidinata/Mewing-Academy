import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { isGameRoute } from '../lib/gameRoutes';
import { useSettings } from '../state/settings';

/** Look for a new deploy this often while the app stays open. */
const CHECK_EVERY_MS = 60 * 60 * 1000;

/** Hash-router path ("#/quiz?x=1" -> "/quiz"). This sits outside the router. */
const currentPath = () => window.location.hash.replace(/^#/, '').split('?')[0] || '/';

/** Pages where a reload would lose what the child is doing right now. */
const isBusy = (path: string) => isGameRoute(path) || path.startsWith('/lessons/') || path === '/tutor';

/**
 * Registers the service worker and keeps the app up to date.
 *
 * A new version installs by itself whenever the child is not busy, so a device
 * never stays on an old cached build because nobody tapped "Update" (an old
 * build once showed blue fish labelled orange). During a quiz, memory game,
 * daily challenge, lesson or Ask Mewy chat a small bar offers the update
 * instead, so nothing is reloaded away; "Later" only hides the bar, and the
 * update still installs as soon as the child leaves that page.
 */
export function UpdatePrompt() {
  const { tr } = useSettings();
  const [path, setPath] = useState(currentPath);
  const [hidden, setHidden] = useState(false);
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      if (!reg) return;
      // Check right away when the child comes back to the app, not only hourly.
      const check = () => void reg.update().catch(() => undefined);
      window.setInterval(check, CHECK_EVERY_MS);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check();
      });
    },
  });

  useEffect(() => {
    const onHash = () => setPath(currentPath());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const busy = isBusy(path);
  useEffect(() => {
    if (needRefresh && !busy) void updateServiceWorker(true);
  }, [needRefresh, busy, updateServiceWorker]);

  if (!needRefresh || !busy || hidden) return null;
  return (
    <div className="update-bar card pop" role="status" aria-live="polite">
      <span className="update-bar__text">✨ {tr('updateReady')}</span>
      <div className="update-bar__actions">
        <button type="button" className="btn" onClick={() => void updateServiceWorker(true)}>
          {tr('updateNow')}
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => setHidden(true)}>
          {tr('updateLater')}
        </button>
      </div>
    </div>
  );
}
