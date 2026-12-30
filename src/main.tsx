import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './AppRoutes';
import './base.css';

const root = document.getElementById('root')!;
const app = <StrictMode><BrowserRouter><AppRoutes/></BrowserRouter></StrictMode>;
const prerenderPath = root.getAttribute('data-prerender');
if (root.hasChildNodes() && prerenderPath === window.location.pathname) {
  hydrateRoot(root, app);
} else {
  root.innerHTML = '';
  createRoot(root).render(app);
}
