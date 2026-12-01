import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import { ProjectionView } from './components/ProjectionView.tsx';
import { isProjectionWindow } from './lib/projection.ts';
import { initPWA } from './lib/pwa.ts';

// Реєструємо сервіс-воркер: офлайн-робота + пропозиція оновитися
initPWA();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Не вдалося знайти елемент root для монтування додатку');
}

const root = ReactDOM.createRoot(rootElement);
const isProjection = isProjectionWindow();

root.render(<React.StrictMode>{isProjection ? <ProjectionView /> : <App />}</React.StrictMode>);
