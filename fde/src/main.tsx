import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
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

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
