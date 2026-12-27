import { guides } from './data/generators';
import pages from './pageMetadata.json';

const base = 'https://promptvicinity.vercel.app/';
export function structuredData(path: string) {
  if (!Object.hasOwnProperty.call(pages, path) || path === '/my-prompts') return null;
  const site = { '@type': 'WebSite', '@id': base + '#website', name: 'PromptVicinity', url: base };
  const page = pages[path as keyof typeof pages];
  const entity = path === '/' ? site : {
    '@type': 'WebApplication',
    name: guides[path] ? guides[path].name + ' Prompt Generator' : 'PromptVicinity Prompt Generator',
    url: base + path.slice(1),
    isPartOf: { '@id': site['@id'] },
    applicationCategory: 'ProductivityApplication',
    operatingSystem: 'Web',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
  };
  return { '@context': 'https://schema.org', ...entity, description: page.description, inLanguage: 'en' };
}
