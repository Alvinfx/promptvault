// Give direct requests their own metadata before JavaScript loads.
import { readFileSync, writeFileSync } from 'node:fs';

const pages = JSON.parse(readFileSync('src/pageMetadata.json', 'utf8'));
const template = readFileSync('dist/index.html', 'utf8');
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

for (const [path, page] of Object.entries(pages)) {
  const url = 'https://promptvicinity.vercel.app' + path;
  const title = escape(page.title);
  const description = escape(page.description);
  const robots = path === '/my-prompts' ? 'noindex, follow' : 'index, follow';
  const html = template
    .replace(/<title>.*?<\/title>/, '<title>' + title + '</title>')
    .replace(/(<link rel="canonical" href=")[^"]+"/, '$1' + url + '"')
    .replace(/(<meta (?:property|name)="(?:og:|twitter:)?(title|url|description|robots)" content=")[^"]+"/g,
      (_, prefix, key) => prefix + ({title, url, description, robots})[key] + '"');
  writeFileSync(path === '/' ? 'dist/index.html' : 'dist' + path + '.html', html);
}
