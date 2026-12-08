import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { LanguageProvider } from './lib/languageContext';
import { AuthProvider } from './lib/auth/AuthContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <AuthProvider>
        <App isClerkConfigured={true} />
      </AuthProvider>
    </LanguageProvider>
  </StrictMode>
);
