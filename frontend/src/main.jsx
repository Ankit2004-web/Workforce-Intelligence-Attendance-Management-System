import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initTheme } from './services/themeService';
import { initLanguage } from './services/languageService';
import './styles/globals.css';
import App from './App.jsx';

initTheme();
initLanguage();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
