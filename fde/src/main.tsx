import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
// Fonts are self-hosted, the same families as eigi.ai (no request to Google).
import '@fontsource-variable/bricolage-grotesque/opsz.css';
import '@fontsource-variable/geist/wght.css';
import '@fontsource-variable/geist-mono/wght.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import './index.css';
// Clean design aligned with eigi.ai. The previous section styles remain in
// src/theme/ (unimported) for comparison and rollback.
import './theme/eigi-clean.css';
import './theme/eigi-motion.css';
import './theme/eigi-scroll.css';
import './theme/eigi-engagement.css';
import './theme/eigi-mascots.css';
import './theme/eigi-tribe.css';
import './theme/eigi-machine.css';
import './theme/eigi-nav.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
