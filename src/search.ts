import pages from './pageMetadata.json';

const base = 'https://promptvicinity.vercel.app/';
export function structuredData(path: string) {
  if (path !== '/' && path !== '/generator') return null;
  const site = { '@type': 'WebSite', '@id': base + '#website', name: 'PromptVicinity', url: base };
  const page = pages[path];
  const entity = path === '/' ? site : {
    '@type': 'WebApplication',
    name: 'PromptVicinity Prompt Generator',
    url: base + 'generator',
    isPartOf: { '@id': site['@id'] },
    applicationCategory: 'ProductivityApplication',
    operatingSystem: 'Web',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
  };
  return { '@context': 'https://schema.org', ...entity, description: page.description, inLanguage: 'en' };
}
