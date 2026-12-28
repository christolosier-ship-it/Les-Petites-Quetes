import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import './styles/tokens.css';
import './styles/global.css';
import './styles/app.css';
import './styles/forms.css';
import './styles/world.css';
import './styles/finalization.css';
import './styles/book.css';
import './styles/opening.css';
import './styles/kitchen.css';
import { registerServiceWorker } from './platform/pwa/registerServiceWorker';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

void registerServiceWorker();
