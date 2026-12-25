export interface AIModel {
  id: string;
  name: string;
  icon: string;
  url: string;
  color: string;
  type: 'text' | 'image' | 'video' | 'code' | 'search';
  promptStyle: 'standard' | 'xml' | 'image' | 'video' | 'code';
  description?: string;
}

export const aiModels: AIModel[] = [
  // Text models
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    icon: '🤖',
    url: 'https://chat.openai.com/',
    color: '#10a37f',
    type: 'text',
    promptStyle: 'standard',
  },
  {
    id: 'claude',
    name: 'Claude',
    icon: '🧠',
    url: 'https://claude.ai/',
    color: '#cc785c',
    type: 'text',
    promptStyle: 'xml',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    icon: '✨',
    url: 'https://gemini.google.com/',
    color: '#4285f4',
    type: 'text',
    promptStyle: 'standard',
  },
  {
    id: 'grok',
    name: 'Grok',
    icon: '⚡',
    url: 'https://x.com/i/grok',
    color: '#1da1f2',
    type: 'text',
    promptStyle: 'standard',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    icon: '🔵',
    url: 'https://chat.deepseek.com/',
    color: '#4f6ef7',
    type: 'text',
    promptStyle: 'standard',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    icon: '🔍',
    url: 'https://www.perplexity.ai/',
    color: '#20808d',
    type: 'search',
    promptStyle: 'standard',
  },
  {
    id: 'copilot',
    name: 'Copilot',
    icon: '💬',
    url: 'https://copilot.microsoft.com/',
    color: '#0078d4',
    type: 'text',
    promptStyle: 'standard',
  },

  // Image models
  {
    id: 'midjourney',
    name: 'Midjourney',
    icon: '🎨',
    url: 'https://www.midjourney.com/',
    color: '#000000',
    type: 'image',
    promptStyle: 'image',
  },
  {
    id: 'dall-e',
    name: 'DALL-E',
    icon: '🖼️',
    url: 'https://chat.openai.com/',
    color: '#10a37f',
    type: 'image',
    promptStyle: 'image',
  },
  {
    id: 'flux',
    name: 'Flux',
    icon: '🌊',
    url: 'https://flux.ai/',
    color: '#7c3aed',
    type: 'image',
    promptStyle: 'image',
  },
  {
    id: 'ideogram',
    name: 'Ideogram',
    icon: '💡',
    url: 'https://ideogram.ai/',
    color: '#ff6b35',
    type: 'image',
    promptStyle: 'image',
  },

  // Video models
  {
    id: 'runway',
    name: 'Runway',
    icon: '🎥',
    url: 'https://runwayml.com/',
    color: '#6366f1',
    type: 'video',
    promptStyle: 'video',
  },
  {
    id: 'kling',
    name: 'Kling',
    icon: '📹',
    url: 'https://klingai.com/',
    color: '#ec4899',
    type: 'video',
    promptStyle: 'video',
  },

  // Code models
  {
    id: 'claude-code',
    name: 'Claude Code',
    icon: '⌨️',
    url: 'https://claude.ai/',
    color: '#cc785c',
    type: 'code',
    promptStyle: 'code',
  },
  {
    id: 'cursor',
    name: 'Cursor',
    icon: '▶️',
    url: 'https://cursor.com/',
    color: '#000000',
    type: 'code',
    promptStyle: 'code',
  },
];

export function getModelById(id: string): AIModel | undefined {
  return aiModels.find(m => m.id === id);
}

export function getModelsByType(type: AIModel['type']): AIModel[] {
  return aiModels.filter(m => m.type === type);
}
