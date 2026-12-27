const paths: Record<string, string> = {
  moon: 'M21 13A9 9 0 1111 3a7 7 0 0010 10Z',
  sun: 'M17 12a5 5 0 11-10 0 5 5 0 0110 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  pen: 'M14 5l5 5M4 20l5-1L21 7a2 2 0 000-3l-1-1a2 2 0 00-3 0L5 15Z',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
  save: 'M5 21V4q0-2 2-2h10q2 0 2 2v17l-7-5Z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  help: 'M22 12a10 10 0 11-20 0 10 10 0 0120 0M9 9a3 3 0 116 0c0 3-3 2-3 5m0 3v.1',
  search: 'M17 10a7 7 0 11-14 0 7 7 0 0114 0M15 15l6 6',
  image: 'M3 4h18v16H3zM3 17l5-5 4 4 5-6 4 5M10 8a1 1 0 11-2 0 1 1 0 012 0',
  marketing: 'M3 9h5l11-5v16L8 15H3ZM8 9v6m-3 0 2 6h3l-2-6M22 10v4',
  sales: 'M3 18l7-7 4 4 7-9M14 6h7v7',
  business: 'M3 7h18v13H3zM9 7V4h6v3M3 11q9 5 18 0M12 13v2',
  content: 'M4 3h11l5 5v13H4zM14 3v6h6M8 13h8M8 17h6',
  code: 'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  research: 'M3 3v18h18M8 16v-5M13 16V5m5 11V8',
  video: 'M2 6h13v12H2zM15 10l7-4v12l-7-4Z',
  'ai-agents': 'M3 7h18v13H3zM12 7V3M8 12v2m8-2v2M9 17h6',
  education: 'M2 9l10-5 10 5-10 5ZM6 11v6q6 5 12 0v-6m4-2v8',
  professional: 'M16 7a4 4 0 11-8 0 4 4 0 018 0M4 21a8 7 0 0116 0',
  creative: 'M3 21L16 8M7 17V9l6-6 8 2-1 8-6 5Z',
};

export default function Icon({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
