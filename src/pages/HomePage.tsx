import { Link } from 'react-router-dom';
import { categories } from '../data/categories';
import '../styles/HomePage.css';

export default function HomePage() {
  const totalSubcategories = categories.reduce((a, c) => a + c.subcategories.length, 0);

  return (
    <div className="homepage">
      <section className="hero-section">
        <div className="hero-inner">
          <div className="hero-badge">Prompt engineering tool</div>
          <h1 className="hero-title">
            Better prompts.<br />Better output.
          </h1>
          <p className="hero-subtitle">
            Pick a category, describe your goal in keywords, and get a structured
            prompt formatted for the AI model you use.
          </p>
          <div className="hero-actions">
            <Link to="/generator" className="btn-primary">
              Start generating
              <span className="btn-arrow">&rarr;</span>
            </Link>
          </div>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-num">{categories.length}</span>
              <span className="stat-label">categories</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-num">{totalSubcategories}+</span>
              <span className="stat-label">prompt types</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-num">15</span>
              <span className="stat-label">AI models</span>
            </div>
          </div>
        </div>
      </section>

      <section className="steps-section">
        <div className="steps-inner">
          <h2 className="section-heading">How it works</h2>
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-num">01</div>
              <h3>Describe your goal</h3>
              <p>Type what you want in a few keywords. No forms, no templates to browse.</p>
            </div>
            <div className="step-card">
              <div className="step-num">02</div>
              <h3>Pick a category and model</h3>
              <p>Choose from {categories.length} categories and select the AI you'll use. The prompt is formatted for it.</p>
            </div>
            <div className="step-card">
              <div className="step-num">03</div>
              <h3>Edit and use</h3>
              <p>Refine the generated prompt, then copy it or open it directly in your chosen AI.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="categories-section">
        <div className="categories-inner">
          <h2 className="section-heading">Categories</h2>
          <div className="categories-grid">
            {categories.map((cat) => (
              <Link to="/generator" key={cat.id} className="category-card">
                <span className="cat-icon">{cat.icon}</span>
                <span className="cat-name">{cat.name}</span>
                <span className="cat-count">{cat.subcategories.length} types</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bottom-cta">
        <div className="bottom-cta-inner">
          <h2 className="cta-heading">Ready to build better prompts?</h2>
          <p className="cta-sub">Free, instant, no account needed.</p>
          <Link to="/generator" className="btn-primary">
            Open the generator
            <span className="btn-arrow">&rarr;</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
