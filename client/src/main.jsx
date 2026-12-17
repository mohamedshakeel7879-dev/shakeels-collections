// Global styles first, so component styles (imported by the app below) can refine them.
import './styles/global.css';
import './components/ui/Button.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
