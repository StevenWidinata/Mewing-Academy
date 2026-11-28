import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';
import { SettingsProvider } from './state/settings';
import { hashUrlFor } from './lib/deepLink';

// The service worker is registered by <UpdatePrompt /> (in App), which
// offers to update when a new version is deployed.

// A link like /quiz (without #) goes to /#/quiz instead of a 404 page.
const fixedLink = hashUrlFor(location.pathname, location.search, location.hash, import.meta.env.BASE_URL);

if (fixedLink) {
  location.replace(fixedLink);
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <SettingsProvider>
        <App />
      </SettingsProvider>
    </StrictMode>,
  );
}
