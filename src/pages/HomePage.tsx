import { Link } from 'react-router-dom';
import { categories } from '../data/categories';
import '../styles/HomePage.css';

export default function HomePage() {
  const totalSubcategories = categories.reduce((a, c) => a + c.subcategories.length, 0);

  return (
    <div className="homepage">
      <section className="hero-section">
        <div className="hero-inner">
          <h1 className="hero-title">
            Generate better prompts for any AI model
          </h1>
          <p className="hero-subtitle">
            Describe what you need, pick a category, and get a structured prompt
            ready for ChatGPT, Claude, Gemini, Midjourney, or any other model.
          </p>
          <div className="hero-actions">
            <Link to="/generator" className="btn-primary">
              Open the generator
            </Link>
          </div>
          <div className="hero-meta">
            <span>{categories.length} categories</span>
            <span className="meta-sep">/</span>
            <span>{totalSubcategories}+ prompt types</span>
            <span className="meta-sep">/</span>
            <span>15 AI models</span>
          </div>
        </div>
      </section>

      <section className="steps-section">
        <div className="steps-inner">
          <h2 className="section-heading">How it works</h2>
          <ol className="steps-list">
            <li className="step">
              <div className="step-number">1</div>
              <div>
                <h3>Describe your goal</h3>
                <p>Type what you want in a few keywords. No forms, no templates to browse.</p>
              </div>
            </li>
            <li className="step">
              <div className="step-number">2</div>
              <div>
                <h3>Pick a category and model</h3>
                <p>Choose from {categories.length} categories and select the AI you'll use. The prompt is formatted for it.</p>
              </div>
            </li>
            <li className="step">
              <div className="step-number">3</div>
              <div>
                <h3>Edit and use</h3>
                <p>Refine the generated prompt, then copy it or open it directly in your chosen AI.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="categories-section">
        <div className="categories-inner">
          <h2 className="section-heading">Browse categories</h2>
          <div className="categories-list">
            {categories.map((cat) => (
              <Link to="/generator" key={cat.id} className="category-tag">
                <span className="cat-icon">{cat.icon}</span>
                <span className="cat-name">{cat.name}</span>
                <span className="cat-count">{cat.subcategories.length}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bottom-cta">
        <div className="bottom-cta-inner">
          <p className="bottom-cta-text">Free, instant, no account needed.</p>
          <Link to="/generator" className="btn-secondary">
            Start generating
          </Link>
        </div>
      </section>
    </div>
  );
}
