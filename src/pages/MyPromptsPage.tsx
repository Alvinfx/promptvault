import { useState, useEffect } from 'react';
import { storageService, SavedPrompt } from '../services/storageService';
import { getCategoryById } from '../data/categories';
import { getModelById } from '../data/aiModels';
import '../styles/MyPromptsPage.css';

export default function MyPromptsPage() {
  const [prompts, setPrompts] = useState<SavedPrompt[]>([]);
  const [selectedPrompt, setSelectedPrompt] = useState<SavedPrompt | null>(null);
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  useEffect(() => {
    loadPrompts();
  }, []);

  const loadPrompts = () => {
    setPrompts(storageService.getPrompts());
  };

  const handleCopy = async (prompt: string) => {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = (id: string) => {
    storageService.deletePrompt(id);
    loadPrompts();
    if (selectedPrompt?.id === id) setSelectedPrompt(null);
  };

  const handleToggleFavorite = (id: string) => {
    storageService.toggleFavorite(id);
    loadPrompts();
  };

  const handleOpenInAI = async (prompt: SavedPrompt) => {
    const model = getModelById(prompt.modelId);
    if (!model) return;
    await navigator.clipboard.writeText(prompt.prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    window.open(model.url, '_blank');
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Filter prompts
  let displayed = prompts;
  if (searchQuery) {
    displayed = storageService.searchPrompts(searchQuery);
  }
  if (filterCategory) {
    displayed = displayed.filter((p) => p.categoryId === filterCategory);
  }
  if (showFavoritesOnly) {
    displayed = displayed.filter((p) => p.isFavorite);
  }

  // Unique categories from saved prompts
  const usedCategories = Array.from(new Set(prompts.map((p) => p.categoryId)));

  return (
    <div className="my-prompts-page">
      <header className="page-header">
        <h1>My Saved Prompts</h1>
        <p className="subtitle">
          {prompts.length} prompt{prompts.length !== 1 ? 's' : ''} saved
        </p>
      </header>

      {prompts.length > 0 && (
        <div className="prompts-toolbar">
          <input
            type="text"
            className="search-input"
            placeholder="Search prompts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="filter-group">
            <select
              className="category-filter-select"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {usedCategories.map((catId) => {
                const cat = getCategoryById(catId);
                return (
                  <option key={catId} value={catId}>
                    {cat ? `${cat.icon} ${cat.name}` : catId}
                  </option>
                );
              })}
            </select>
            <button
              className={`fav-filter-btn ${showFavoritesOnly ? 'active' : ''}`}
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
            >
              {showFavoritesOnly ? '★ Favorites' : '☆ Favorites'}
            </button>
          </div>
        </div>
      )}

      <div className="prompts-container">
        {displayed.length === 0 ? (
          <div className="empty-prompts">
            <div className="empty-icon">📝</div>
            <h2>{prompts.length === 0 ? 'No Saved Prompts Yet' : 'No Matching Prompts'}</h2>
            <p>
              {prompts.length === 0
                ? 'Generate and save prompts to see them here'
                : 'Try a different search or filter'}
            </p>
          </div>
        ) : (
          <div className="prompts-grid">
            {displayed.map((prompt) => {
              const cat = getCategoryById(prompt.categoryId);
              return (
                <div
                  key={prompt.id}
                  className={`prompt-card ${selectedPrompt?.id === prompt.id ? 'selected' : ''}`}
                  onClick={() => setSelectedPrompt(prompt)}
                >
                  <div className="prompt-card-header">
                    <h3>{prompt.goal}</h3>
                    <button
                      className="fav-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavorite(prompt.id);
                      }}
                    >
                      {prompt.isFavorite ? '★' : '☆'}
                    </button>
                  </div>
                  <div className="prompt-card-meta">
                    {cat && <span className="category-badge">{cat.icon} {cat.name}</span>}
                    <span className="model-badge">{prompt.modelName}</span>
                  </div>
                  <div className="prompt-preview">
                    {prompt.prompt.substring(0, 150)}...
                  </div>
                  <div className="prompt-footer">
                    <span className="timestamp">{formatDate(prompt.timestamp)}</span>
                    <button
                      className="delete-btn-small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(prompt.id);
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {selectedPrompt && (
          <div className="prompt-detail-modal" onClick={() => setSelectedPrompt(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <h2>{selectedPrompt.goal}</h2>
                  <div className="modal-meta">
                    <span className="category-badge">
                      {getCategoryById(selectedPrompt.categoryId)?.icon}{' '}
                      {getCategoryById(selectedPrompt.categoryId)?.name}
                    </span>
                    <span className="model-badge">{selectedPrompt.modelName}</span>
                    <span className="subcategory-badge">{selectedPrompt.subcategory}</span>
                  </div>
                </div>
                <button className="close-btn" onClick={() => setSelectedPrompt(null)}>
                  ✕
                </button>
              </div>
              <div className="modal-body">
                <div className="prompt-full-text">
                  <pre>{selectedPrompt.prompt}</pre>
                </div>
                <div className="modal-actions">
                  <button
                    className="copy-btn-modal"
                    onClick={() => handleCopy(selectedPrompt.prompt)}
                  >
                    {copied ? 'Copied!' : 'Copy Prompt'}
                  </button>
                  <button
                    className="open-btn-modal"
                    onClick={() => handleOpenInAI(selectedPrompt)}
                  >
                    Open in {selectedPrompt.modelName}
                  </button>
                  <button
                    className="delete-btn-modal"
                    onClick={() => handleDelete(selectedPrompt.id)}
                  >
                    Delete
                  </button>
                </div>
                <span className="saved-date">Saved: {formatDate(selectedPrompt.timestamp)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
