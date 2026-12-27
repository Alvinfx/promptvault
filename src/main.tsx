import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { config } from './config/wagmi';
import { ThemeProvider } from './context/ThemeContext';
import App from './App';
import './index.css';

const queryClient = new QueryClient();

const app = (
  <React.StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <WagmiProvider config={config}>
          <QueryClientProvider client={queryClient}>
            <App />
          </QueryClientProvider>
        </WagmiProvider>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);

const root = document.getElementById('root')!;
// Browser-only preferences and history presets can change the initial markup.
const useSnapshot = root.hasChildNodes() && !window.history.state?.usr &&
  localStorage.getItem('theme') !== 'dark' &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (useSnapshot) {
  ReactDOM.hydrateRoot(root, app);
} else {
  ReactDOM.createRoot(root).render(app);
}
