import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';

import { routes } from './routes/index.tsx';
import { LocalStorage } from './enums';

import './styles/index.css';

// Одноразове очищення застарілих JWT, що зберігались у localStorage
// до переходу на httpOnly cookies. Прибрати після 2026-09-01.
localStorage.removeItem(LocalStorage.ACCESS_TOKEN_KEY);
localStorage.removeItem(LocalStorage.REFRESH_TOKEN_KEY);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={routes} />
  </StrictMode>,
);
