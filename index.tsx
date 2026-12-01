import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import { initPWA } from './lib/pwa.ts';

// Реєструємо сервіс-воркер: офлайн-робота + пропозиція оновитися
initPWA();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Не вдалося знайти елемент root для монтування додатку');
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
