import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { storageService, SavedPrompt } from '../services/storageService';
import { getCategoryById } from '../data/categories';
import { getModelById } from '../data/aiModels';
import '../styles/MyPromptsPage.css';

const glyphs = {
  star: 'M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1Z',
  list: 'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
  plus: 'M12 4v16M4 12h16',
  close: 'M6 6l12 12M18 6L6 18',
  remove: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
};
function Glyph({ name }: { name: keyof typeof glyphs }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={glyphs[name]} />
    </svg>
  );
}
const initialSamples: SavedPrompt[] = [
  {
    id: 'example-0',
    goal: 'Alpine travel photography',
    categoryId: 'image',
    subcategory: 'Landscape & Scene',
    modelId: 'midjourney',
    modelName: 'Midjourney',
    prompt:
      'A lone hiker in a burnt orange jacket stands above layers of misty alpine peaks. Use a wide shot, soft morning light and the fine grain of 35mm film. Leave space in the sky for a magazine headline.',
    isFavorite: true,
    tags: [],
  },
  {
    id: 'example-1',
    goal: 'Product launch email',
    categoryId: 'marketing',
    subcategory: 'Email Campaign',
    modelId: 'chatgpt',
    modelName: 'ChatGPT',
    prompt:
      'Write a launch email for a compact camera made for weekend trips. Open with a moment on the road, explain one useful feature and close with an invitation to see sample photographs. Include three subject lines.',
    isFavorite: true,
    tags: [],
  },
  {
    id: 'example-2',
    goal: 'React component review',
    categoryId: 'code',
    subcategory: 'Code Review',
    modelId: 'claude',
    modelName: 'Claude',
    prompt:
      'Review the attached React component for unnecessary renders and keyboard accessibility. Explain each issue with a specific interaction, then suggest the smallest code change that fixes it.',
    isFavorite: false,
    tags: [],
  },
  {
    id: 'example-3',
    goal: 'Customer interview guide',
    categoryId: 'research',
    subcategory: 'User Research',
    modelId: 'gemini',
    modelName: 'Gemini',
    prompt:
      'Prepare eight open questions for people who recently cancelled a subscription. Ask about their last week using the product, what changed and which alternatives they considered. Avoid leading questions.',
    isFavorite: false,
    tags: [],
  },
  {
    id: 'example-4',
    goal: 'A lighthouse in cobalt blue',
    categoryId: 'image',
    subcategory: 'Illustration',
    modelId: 'midjourney',
    modelName: 'Midjourney',
    prompt:
      'A vermilion lighthouse on a rocky headland above curling cobalt waves. Render as a Japanese woodblock print with warm cream clouds, delicate ink lines and a narrow strip of morning sky.',
    isFavorite: true,
    tags: [],
  },
  {
    id: 'example-5',
    goal: 'Behind the scenes at the studio',
    categoryId: 'content',
    subcategory: 'Video Script',
    modelId: 'chatgpt',
    modelName: 'ChatGPT',
    prompt:
      'Draft a 45-second studio tour for a small ceramics workshop. Begin with the sound of the wheel. Follow one cup from the first turn of clay to the finished glaze. Include shot lengths and natural sound cues.',
    isFavorite: false,
    tags: [],
  },
].map((p, i) => ({ ...p, timestamp: Date.UTC(2026, 11, 27 - i, 12) }));
const hues: Record<string, string> = {
  marketing: '#da6220',
  content: '#00896d',
  code: '#8256de',
  research: '#c04076',
  video: '#c04076',
  'ai-agents': '#8256de',
  education: '#00896d',
  creative: '#da6220',
};
function categoryName(p: SavedPrompt) {
  return getCategoryById(p.categoryId)?.name || p.categoryId;
}
function date(p: SavedPrompt) {
  return new Date(p.timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function MyPromptsPage() {
  const [saved, setSaved] = useState(() => storageService.getPrompts());
  const [samples, setSamples] = useState(initialSamples);
  const [demo, setDemo] = useState(saved.length === 0);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [favorites, setFavorites] = useState(false);
  const [order, setOrder] = useState('new');
  const [compact, setCompact] = useState(false);
  const [selected, setSelected] = useState<SavedPrompt | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [copyState, setCopyState] = useState<{
    id: string;
    failed: boolean;
  } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const source = demo ? samples : saved;
  const count = source.filter((p) => p.isFavorite).length;
  const categories = Array.from(new Set(source.map(categoryName))).sort();
  const term = query.trim().toLowerCase();
  const results = source.filter(
    (p) =>
      (!favorites || p.isFavorite) &&
      (!category || categoryName(p) === category) &&
      [
        p.goal,
        p.prompt,
        p.modelName,
        p.subcategory,
        categoryName(p),
        ...p.tags,
      ].some((value) => value.toLowerCase().includes(term)),
  );
  if (order === 'old') results.reverse();
  if (order === 'title') results.sort((a, b) => a.goal.localeCompare(b.goal));
  useEffect(() => {
    if (selected) dialog.current?.showModal();
  }, [selected]);
  useEffect(() => {
    if (!copyState) return;
    const timer = setTimeout(() => setCopyState(null), 2200);
    return () => clearTimeout(timer);
  }, [copyState]);
  function clear() {
    setQuery('');
    setCategory('');
    setFavorites(false);
  }
  function switchTab(sample: boolean) {
    setDemo(sample);
    clear();
    setOrder('new');
  }
  function favorite(p: SavedPrompt) {
    if (demo)
      setSamples(
        samples.map((x) =>
          x.id === p.id ? { ...x, isFavorite: !x.isFavorite } : x,
        ),
      );
    else {
      storageService.toggleFavorite(p.id);
      setSaved(storageService.getPrompts());
    }
  }
  function remove(p: SavedPrompt) {
    if (demo) setSamples(samples.filter((x) => x.id !== p.id));
    else {
      storageService.deletePrompt(p.id);
      setSaved(storageService.getPrompts());
    }
    if (
      category &&
      !source.some((x) => x.id !== p.id && categoryName(x) === category)
    )
      setCategory('');
    dialog.current?.close();
  }
  async function copy(p: SavedPrompt, launch = false) {
    try {
      await navigator.clipboard.writeText(p.prompt);
      setCopyState({ id: p.id, failed: false });
      const model = getModelById(p.modelId);
      if (launch && model)
        window.open(model.url, '_blank', 'noopener,noreferrer');
    } catch {
      setCopyState({ id: p.id, failed: true });
    }
  }
  const copied = (p: SavedPrompt) =>
    copyState?.id === p.id && !copyState.failed;
  const warning = copyState?.failed && (
    <div className="copy-error" role="alert">
      Clipboard unavailable. Select and copy the prompt text manually.
    </div>
  );
  return (
    <main className="pv library">
      <div className="shelf">
        <div className="wrap row">
          <div>
            <h1>My Prompts</h1>
            <div className="counts">
              {source.length} {demo ? 'sample' : 'saved'} prompt
              {source.length !== 1 ? 's' : ''} <span>·</span> {count} favorite
              {count !== 1 ? 's' : ''}
            </div>
          </div>
          <Link className="newPrompt" to="/generator">
            <Glyph name="plus" />
            New prompt
          </Link>
        </div>
      </div>
      <div className="wrap libInner">
        <div className="row libtop">
          <div className="libtabs">
            <button aria-pressed={!demo} onClick={() => switchTab(false)}>
              Saved {saved.length}
            </button>
            <button aria-pressed={demo} onClick={() => switchTab(true)}>
              Samples
            </button>
          </div>
          <div className="views">
            <button
              aria-label="Grid view"
              title="Grid view"
              aria-pressed={!compact}
              onClick={() => setCompact(false)}
            >
              <Icon name="grid" />
            </button>
            <button
              aria-label="List view"
              title="List view"
              aria-pressed={compact}
              onClick={() => setCompact(true)}
            >
              <Glyph name="list" />
            </button>
          </div>
        </div>
        <div className="tools">
          <div className="search">
            <Icon name="search" />
            <input
              type="search"
              placeholder="Search prompts"
              aria-label="Search prompts"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <button
            id="stars"
            className="outline"
            aria-pressed={favorites}
            onClick={() => setFavorites(!favorites)}
          >
            <Glyph name="star" />
            Favorites
          </button>
          <select
            id="sort"
            aria-label="Sort prompts"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
          >
            <option value="new">Newest first</option>
            <option value="old">Oldest first</option>
            <option value="title">Title A to Z</option>
          </select>
        </div>
        <div id="collection" className={compact ? 'compact' : ''}>
          {!results.length && (
            <div className="blank">
              <Icon name={source.length ? 'search' : 'save'} />
              <h2>
                {source.length
                  ? 'No matching prompts'
                  : demo
                    ? 'Samples cleared'
                    : 'Save your first prompt'}
              </h2>
              <p>
                {source.length
                  ? 'Try a different search or clear your filters.'
                  : demo
                    ? 'Reload the page to restore the sample collection.'
                    : 'Create a prompt in the generator and save it to see it here in this browser.'}
              </p>
              {source.length ? (
                <button className="outline" onClick={clear}>
                  Clear filters
                </button>
              ) : (
                <Link to="/generator" className="primary">
                  New prompt
                </Link>
              )}
            </div>
          )}
          {results.map((p) => (
            <article className="entry" key={p.id}>
              <div className="row meta">
                <div className="kind">
                  <span
                    className="ico"
                    style={{ color: hues[p.categoryId] || '#2563eb' }}
                  >
                    <Icon name={p.categoryId} />
                  </span>
                  {categoryName(p)}
                </div>
                <button
                  className="star"
                  aria-label={
                    p.isFavorite ? 'Remove from favorites' : 'Add to favorites'
                  }
                  aria-pressed={p.isFavorite}
                  onClick={() => favorite(p)}
                >
                  <Glyph name="star" />
                </button>
              </div>
              <h3>
                <button
                  className="read"
                  onClick={() => {
                    setConfirming(false);
                    setSelected(p);
                  }}
                >
                  {p.goal || p.subcategory}
                </button>
              </h3>
              <p className="excerpt">{p.prompt}</p>
              <div className="row entryFoot">
                <div className="info">
                  <b>{p.modelName}</b>
                  <time title={new Date(p.timestamp).toLocaleString()}>
                    {date(p)}
                  </time>
                </div>
                <button className="quick" onClick={() => copy(p)}>
                  <Icon name="copy" />
                  {copied(p) ? 'Copied' : 'Copy'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
      {!selected && warning}
      <dialog
        id="reader"
        ref={dialog}
        aria-labelledby="detailTitle"
        onClose={() => setSelected(null)}
        onClick={(e) => {
          if (e.target !== e.currentTarget) return;
          const rect = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
          )
            e.currentTarget.close();
        }}
      >
        {selected &&
          (confirming ? (
            <>
              <h2 id="detailTitle">Delete this prompt?</h2>
              <p>
                {demo
                  ? 'This removes the sample until you reload the page.'
                  : 'This will remove the saved prompt from this browser.'}
              </p>
              <div className="actions">
                <button
                  className="outline"
                  onClick={() => setConfirming(false)}
                >
                  Cancel
                </button>
                <button id="confirm" onClick={() => remove(selected)}>
                  Delete prompt
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="row">
                <span className="kind">
                  <Icon name={selected.categoryId} />
                  {categoryName(selected)}
                </span>
                <button
                  aria-label="Close"
                  className="exit"
                  onClick={() => dialog.current?.close()}
                >
                  <Glyph name="close" />
                </button>
              </div>
              <h2 id="detailTitle">{selected.goal}</h2>
              <div className="info">
                {[selected.subcategory, selected.modelName, date(selected)]
                  .filter(Boolean)
                  .join(' · ')}
              </div>
              <div className="fullText">{selected.prompt}</div>
              {warning}
              <div className="actions">
                <button className="primary" onClick={() => copy(selected)}>
                  <Icon name="copy" />
                  {copied(selected) ? 'Copied' : 'Copy prompt'}
                </button>
                {getModelById(selected.modelId) && (
                  <button
                    className="outline"
                    onClick={() => copy(selected, true)}
                  >
                    Open in {selected.modelName}
                  </button>
                )}
                <button id="trash" onClick={() => setConfirming(true)}>
                  <Glyph name="remove" />
                  Delete
                </button>
              </div>
            </>
          ))}
      </dialog>
    </main>
  );
}
