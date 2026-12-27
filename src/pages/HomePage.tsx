import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import GeneratorLinks from '../components/GeneratorLinks';
import Icon from '../components/Icon';
import { categories } from '../data/categories';
import { aiModels } from '../data/aiModels';
import '../styles/HomePage.css';

const slides = [
  {
    image: 'alpine',
    type: 'Landscape & Scene',
    alt: 'Hiker overlooking blue alpine peaks',
    goal: 'A lone hiker in an orange jacket above misty alpine peaks. Wide shot, soft morning light, 35mm film.',
  },
  {
    image: 'watch',
    type: 'Product Photography',
    alt: 'Orange sports watch on volcanic rock',
    goal: 'An orange sports watch on volcanic rock. Macro product shot, cool shadows and crisp side lighting.',
  },
  {
    image: 'coast',
    type: 'Illustration',
    alt: 'Lighthouse above curling waves',
    goal: 'A red lighthouse above curling blue waves. Japanese woodblock print, cream clouds and fine ink lines.',
  },
];
function useMotion() {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(
    () => typeof window === 'undefined' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return {
    ref,
    active: playing && visible,
    playing,
    toggle: () => setPlaying((v) => !v),
  };
}
function Playback({
  motion,
  label,
}: {
  motion: ReturnType<typeof useMotion>;
  label: string;
}) {
  return (
    <button
      id={label === 'slideshow' ? 'playback' : 'motion'}
      aria-label={(motion.playing ? 'Pause ' : 'Play ') + label}
      onClick={motion.toggle}
    >
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path
          d={motion.playing ? 'M3 2h3v12H3zm7 0h3v12h-3z' : 'M3 1l11 7-11 7z'}
        />
      </svg>
    </button>
  );
}
function Showcase() {
  const motion = useMotion();
  const [index, setIndex] = useState(0);
  const [message, setMessage] = useState('');
  const slide = slides[index];
  useEffect(() => {
    if (!motion.active) return;
    const timer = setTimeout(() => setIndex((index + 1) % slides.length), 3000);
    return () => clearTimeout(timer);
  }, [motion.active, index]);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 1800);
    return () => clearTimeout(timer);
  }, [message]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(slide.goal);
      setMessage('Prompt copied');
    } catch {
      setMessage('Select the text to copy it');
    }
  }
  return (
    <figure aria-label="Prompt examples" ref={motion.ref}>
      {slides.map((s, i) => (
        <img
          key={s.image}
          className={i === index ? 'current' : ''}
          src={'/ui/' + s.image + '.webp'}
          alt={s.alt}
          aria-hidden={i !== index}
        />
      ))}
      <Playback motion={motion} label="slideshow" />
      <div className="tag">
        <Icon name="image" />
        Image Generation
      </div>
      <figcaption>
        <small>Example prompt</small>
        <blockquote>{slide.goal}</blockquote>
        <div className="row">
          <Link
            className="try"
            to="/generator"
            state={{ category: 'image', type: slide.type, goal: slide.goal }}
          >
            Try this prompt
          </Link>
          <button aria-label="Copy example prompt" onClick={copy}>
            <Icon name="copy" />
          </button>
          {message && (
            <span className="copy-status" role="status">
              {message}
            </span>
          )}
          <div id="dots">
            {slides.map((s, i) => (
              <button
                key={s.image}
                aria-label={'Show ' + s.alt}
                aria-pressed={index === i}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </div>
      </figcaption>
    </figure>
  );
}
const order = [
  'image',
  'marketing',
  'code',
  'content',
  'video',
  'business',
  'research',
  'creative',
  'sales',
  'ai-agents',
  'education',
  'professional',
];
const sorted = [...categories].sort(
  (a, b) => order.indexOf(a.id) - order.indexOf(b.id),
);
function Categories() {
  const motion = useMotion();
  const video = useRef<HTMLVideoElement>(null);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  useEffect(() => {
    const player = video.current;
    if (!player || !motion.active) return;
    player.play().catch(() => {});
    return () => player.pause();
  }, [motion.active]);
  const cards = sorted.map((c, i) => {
    const match = c.name.toLowerCase().includes(q);
    const type = match
      ? c.subcategories[0]
      : c.subcategories.find((t) => t.toLowerCase().includes(q));
    if (!type) return null;
    return (
      <Link
        key={c.id}
        className="card"
        to="/generator"
        state={{ category: c.id, type }}
      >
        <div className="row">
          <span
            className="ico"
            style={{
              color: [
                '#2563eb',
                '#e56a23',
                '#8655d9',
                '#089678',
                '#de507a',
                '#3879d7',
              ][i % 6],
            }}
          >
            <Icon name={c.id} />
          </span>
          <small>{c.subcategories.length} types</small>
        </div>
        <strong>{c.name}</strong>
        <span>{match ? c.description : type}</span>
      </Link>
    );
  });
  return (
    <div className="band" id="categories" ref={motion.ref}>
      <div className="backdrop">
        <video
          ref={video}
          src="/ui/ridge.mp4"
          poster="/ui/ridge.webp"
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
      </div>
      <div className="wrap">
        <div className="row">
          <div className="actions cathead">
            <h2>Explore categories</h2>
            <Playback motion={motion} label="background video" />
          </div>
          <div className="search">
            <Icon name="search" />
            <input
              type="search"
              placeholder="Search categories or types"
              aria-label="Search categories or types"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="grid">
          {cards.some(Boolean) ? (
            cards
          ) : (
            <p>No matching categories. Try “email” or “code”.</p>
          )}
        </div>
      </div>
    </div>
  );
}
export default function HomePage() {
  return (
    <main className="pv">
      <div className="hero wrap">
        <div>
          <h1>
            Better prompts.
            <br />
            <span>Better output.</span>
          </h1>
          <p>
            Describe your goal, pick an AI model and get a structured prompt you
            can edit and use.
          </p>
          <div className="actions">
            <Link className="primary" to="/generator">
              <Icon name="pen" />
              Start generating
            </Link>
            <Link to="/#how">
              <Icon name="help" />
              How it works
            </Link>
          </div>
          <div className="stats">
            <div>
              <b>{categories.length}</b> categories
            </div>
            <div>
              <b>{categories.flatMap((c) => c.subcategories).length}</b> prompt
              types
            </div>
            <div>
              <b>{aiModels.length}</b> AI models
            </div>
          </div>
        </div>
        <Showcase />
      </div>
      <Categories />
      <section className="wrap" id="how">
        <h2>How it works</h2>
        <div className="steps">
          <div>
            <Icon name="grid" />
            <h3>Pick a prompt type</h3>
            <p>
              Choose a category and a task, like a product description or a
              landscape photograph.
            </p>
          </div>
          <div>
            <Icon name="pen" />
            <h3>Describe your goal</h3>
            <p>
              Choose your model and add the details that matter to you, from
              audience to tone.
            </p>
          </div>
          <div>
            <Icon name="copy" />
            <h3>Edit and use</h3>
            <p>
              Adjust the wording, then copy the prompt into your AI tool or save
              it in My Prompts.
            </p>
          </div>
        </div>
        <Link className="primary" to="/generator">
          Open generator
        </Link>
        <GeneratorLinks />
      </section>
    </main>
  );
}
