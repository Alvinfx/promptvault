import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import App from './App';
import { structuredData } from './search';

export { structuredData };

// Render the same components as the browser, without wallet or browser storage.
export function render(path: string) {
  if (path !== '/' && path !== '/generator') return '';
  return renderToString(
    <ThemeProvider>
      <StaticRouter location={path}>
        <App />
      </StaticRouter>
    </ThemeProvider>
  );
}
