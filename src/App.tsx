import { useEffect } from 'react';
import { structuredData } from './search';
import pages from './pageMetadata.json';
import { Routes, Route, useLocation } from 'react-router-dom';
import './App.css';
import { guides } from './data/generators';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import PromptGenerator from './components/PromptGenerator';
import MyPromptsPage from './pages/MyPromptsPage';

function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.replace(/\/+$/, '') || '/';
    const schema = document.getElementById('page-schema');
    const data = structuredData(path);
    if (!data) schema?.remove();
    else {
      const tag = schema ?? document.createElement('script');
      tag.id = 'page-schema';
      tag.setAttribute('type', 'application/ld+json');
      tag.textContent = JSON.stringify(data);
      if (!schema) document.head.append(tag);
    }
    if (!Object.hasOwnProperty.call(pages, path)) return;
    const { title, description } = pages[path as keyof typeof pages];
    const url = 'https://promptvicinity.vercel.app' + path;
    document.title = title;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    document.querySelector('meta[name="robots"]')?.setAttribute('content',
      path === '/my-prompts' ? 'noindex, follow' : 'index, follow');
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    for (const [key, value] of Object.entries({ title, description, url })) {
      document.querySelectorAll(`meta[property="og:${key}"], meta[property="twitter:${key}"]`)
        .forEach(tag => tag.setAttribute('content', value));
    }
  }, [pathname]);

  return (
    <div className="App">
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/generator" element={<PromptGenerator />} />
        {Object.entries(guides).map(([path, guide]) => (
          <Route key={path} path={path} element={<PromptGenerator key={path} guide={guide} />} />
        ))}
        <Route path="/my-prompts" element={<MyPromptsPage />} />
      </Routes>
    </div>
  );
}

export default App;
