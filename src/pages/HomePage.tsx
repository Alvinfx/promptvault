import { Link } from 'react-router-dom';
import { categories } from '../data/categories';
import '../styles/HomePage.css';

export default function HomePage() {
  return (
    <div className="homepage">
      <header className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Generate Better AI Prompts</h1>
          <p className="hero-subtitle">
            Type your goal, pick a category and AI model, and get a ready-to-use prompt instantly.
            Works with ChatGPT, Claude, Gemini, Midjourney, Grok, and 10+ more models.
          </p>
          <div className="hero-actions">
            <Link to="/generator" className="cta-button">
              Start Generating Prompts
            </Link>
          </div>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-number">{categories.length}</span>
              <span className="stat-label">Categories</span>
            </div>
            <div className="stat">
              <span className="stat-number">{categories.reduce((a, c) => a + c.subcategories.length, 0)}+</span>
              <span className="stat-label">Prompt Types</span>
            </div>
            <div className="stat">
              <span className="stat-number">15</span>
              <span className="stat-label">AI Models</span>
            </div>
          </div>
        </div>
      </header>

      <section className="features-section">
        <h2>How It Works</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🎯</div>
            <h3>Describe Your Goal</h3>
            <p>Just type what you want — keywords are enough. No forms to fill, no templates to browse.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📂</div>
            <h3>Pick a Category</h3>
            <p>Choose from {categories.length} categories and {categories.reduce((a, c) => a + c.subcategories.length, 0)}+ subcategories to get the right prompt structure.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🤖</div>
            <h3>Choose Your AI</h3>
            <p>Select the AI model you'll use — the prompt is formatted specifically for it.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">✏️</div>
            <h3>Edit and Use</h3>
            <p>Edit the generated prompt if you want, then copy it or open it directly in your chosen AI.</p>
          </div>
        </div>
      </section>

      <section className="categories-section">
        <h2>Categories</h2>
        <div className="categories-list">
          {categories.map((cat) => (
            <Link to="/generator" key={cat.id} className="category-tag">
              <span className="cat-icon">{cat.icon}</span>
              <span className="cat-name">{cat.name}</span>
              <span className="cat-count">{cat.subcategories.length}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to Create Better Prompts?</h2>
        <p>Free, instant, no account required</p>
        <Link to="/generator" className="cta-button-secondary">
          Get Started Now
        </Link>
      </section>
    </div>
  );
}
