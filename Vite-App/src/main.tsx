import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { initializeTheme } from '@/hooks/use-appearance';
import App from './App';
import './app.css';

initializeTheme();

const container = document.getElementById('root');

if (!container) {
    throw new Error('Root element #root was not found.');
}

createRoot(container).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
);
