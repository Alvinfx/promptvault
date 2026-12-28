import GeneratorLinks from './GeneratorLinks';
import type { Guide } from '../data/generators';
import { Link, useLocation } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { categories, getCategoryById } from '../data/categories';
import { aiModels, getModelById, getModelsByType, AIModel } from '../data/aiModels';
import { buildPrompt, PromptInput, GeneratedPrompt } from '../engine/promptBuilder';
import { storageService } from '../services/storageService';
import { trackPromptGenerated, trackPromptSaved } from '../utils/analytics';
import '../styles/PromptGenerator.css';

export default function PromptGenerator({ guide }: { guide?: Guide }) {
  // Homepage links may prefill the same fields a visitor can select manually.
  const location = useLocation();
  const first = guide?.examples[0];
  const preset = first ? { category: first[0], type: first[1] } : location.state;
  const initialCategory = getCategoryById(preset?.category);
  const [goal, setGoal] = useState<string>(typeof preset?.goal === 'string' ? preset.goal : '');
  const [selectedCategoryId, setSelectedCategoryId] = useState(initialCategory?.id ?? '');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>(
    initialCategory?.subcategories.includes(preset?.type) ? preset.type : ''
  );
  const [selectedModelId, setSelectedModelId] = useState<string>(guide?.model ?? getModelById(preset?.model)?.id ?? 'chatgpt');
  const [tone, setTone] = useState('');
  const [length, setLength] = useState<'short' | 'medium' | 'detailed'>('detailed');
  const [audience, setAudience] = useState('');
  const [extras, setExtras] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Output state
  const [result, setResult] = useState<GeneratedPrompt | null>(null);
  const [editedPrompt, setEditedPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const outputRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const selectedCategory = getCategoryById(selectedCategoryId);
  const selectedModel = getModelById(selectedModelId);

  // Filter models based on category type
  const getRelevantModels = (): AIModel[] => {
    if (!selectedCategoryId) return aiModels;
    if (selectedCategoryId === 'image') return getModelsByType('image');
    if (selectedCategoryId === 'video') return getModelsByType('video');
    if (selectedCategoryId === 'code') return [...getModelsByType('code'), ...getModelsByType('text')];
    return [...getModelsByType('text'), ...getModelsByType('search')];
  };

  // Auto-select appropriate model when category changes
  useEffect(() => {
    const relevantModels = getRelevantModels();
    const currentModelStillRelevant = relevantModels.some(m => m.id === selectedModelId);
    if (!currentModelStillRelevant && relevantModels.length > 0) {
      setSelectedModelId(relevantModels[0].id);
    }
  }, [selectedCategoryId]);

  const handleGenerate = () => {
    if (!goal.trim() || !selectedCategoryId || !selectedModelId) return;

    const model = getModelById(selectedModelId);
    if (!model) return;

    const input: PromptInput = {
      goal: goal.trim(),
      categoryId: selectedCategoryId,
      subcategory: selectedSubcategory || (selectedCategory?.subcategories[0] || ''),
      modelId: selectedModelId,
      tone: tone || undefined,
      length,
      audience: audience || undefined,
      extras: extras || undefined,
    };

    const generated = buildPrompt(input, model);
    setResult(generated);
    setEditedPrompt(generated.prompt);
    setIsEditing(false);
    setSaved(false);

    trackPromptGenerated(
      `${selectedCategoryId}/${selectedSubcategory}`,
      selectedCategoryId,
      model.name
    );

    // Scroll to output
    setTimeout(() => {
      outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleCopy = async () => {
    const text = isEditing ? editedPrompt : (result?.prompt || '');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    if (!result) return;
    const model = getModelById(selectedModelId);
    if (!model) return;

    storageService.savePrompt({
      prompt: isEditing ? editedPrompt : result.prompt,
      goal: result.goal,
      categoryId: result.categoryId,
      subcategory: result.subcategory,
      modelId: selectedModelId,
      modelName: model.name,
      timestamp: Date.now(),
      tags: goal.split(/[\s,]+/).filter(w => w.length > 2).slice(0, 10),
    });

    setSaved(true);
    trackPromptSaved(
      `${selectedCategoryId}/${selectedSubcategory}`,
      selectedCategoryId,
      undefined
    );
    setTimeout(() => setSaved(false), 3000);
  };

  const handleOpenInAI = async () => {
    const model = getModelById(selectedModelId);
    if (!model) return;
    const text = isEditing ? editedPrompt : (result?.prompt || '');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    window.open(model.url, '_blank');
  };

  const handleReset = () => {
    setGoal('');
    setSelectedCategoryId(first?.[0] ?? '');
    setSelectedSubcategory(first?.[1] ?? '');
    if (guide) setSelectedModelId(guide.model);
    setTone('');
    setLength('detailed');
    setAudience('');
    setExtras('');
    setShowAdvanced(false);
    setResult(null);
    setEditedPrompt('');
    setIsEditing(false);
    setSaved(false);
  };

  const tones = [
    { value: '', label: 'Default' },
    { value: 'professional', label: 'Professional' },
    { value: 'casual', label: 'Casual' },
    { value: 'academic', label: 'Academic' },
    { value: 'friendly', label: 'Friendly' },
    { value: 'direct', label: 'Direct' },
    { value: 'creative', label: 'Creative' },
    { value: 'persuasive', label: 'Persuasive' },
    { value: 'technical', label: 'Technical' },
  ];

  const canGenerate = goal.trim().length > 0 && selectedCategoryId && selectedModelId;

  return (
    <div className="prompt-generator">
      <section className="generator-hero">
        <h1>{guide ? guide.name + ' Prompt Generator' : 'Generate Your Prompt'}</h1>
        <p className="subtitle">{guide?.intro ?? 'Describe your goal, pick a category and AI model, and get a ready-to-use prompt'}</p>
      </section>

      <div className="generator-container">
        {/* ── INPUT PANEL ── */}
        <div className="input-panel">
          <div className="generator-fields">
            <label>Category
              <select value={selectedCategoryId} onChange={e => {
                setSelectedCategoryId(e.target.value);
                setSelectedSubcategory('');
              }}>
                <option value="">Select a category</option>
                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </label>
            <label>Prompt type
              <select disabled={!selectedCategory} value={selectedSubcategory}
                onChange={e => setSelectedSubcategory(e.target.value)}>
                <option value="">{selectedCategory ? 'Default (' + selectedCategory.subcategories[0] + ')' : 'Choose a category first'}</option>
                {selectedCategory?.subcategories.map(sub => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </label>
          </div>

          {/* Goal Input */}
          <div className="input-section goal-section">
            <label htmlFor="goal-input" className="section-label">
              What do you want to create?
            </label>
            <textarea
              id="goal-input"
              className="goal-input"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder={first?.[2] ?? "e.g. Write a cold email to SaaS founders about our analytics tool, create a social media campaign for a fitness app, design a system prompt for a customer support bot..."}
              rows={3}
            />
          </div>

          <label className="model-field">AI model
            <select value={selectedModelId} onChange={e => setSelectedModelId(e.target.value)}>
              {getRelevantModels().map(model => (
                <option key={model.id} value={model.id}>{model.name}</option>
              ))}
            </select>
          </label>

          {/* Advanced Options Toggle */}
          <button
            className="advanced-toggle"
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            {showAdvanced ? '▾ Hide' : '▸ Show'} Advanced Options
          </button>

          {showAdvanced && (
            <div className="advanced-options">
              <div className="advanced-row">
                <div className="input-section">
                  <label className="section-label">Tone</label>
                  <div className="tone-chips">
                    {tones.map((t) => (
                      <button
                        key={t.value}
                        className={`tone-chip ${tone === t.value ? 'active' : ''}`}
                        onClick={() => setTone(t.value)}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="advanced-row">
                <div className="input-section">
                  <label className="section-label">Length</label>
                  <div className="length-chips">
                    {(['short', 'medium', 'detailed'] as const).map((l) => (
                      <button
                        key={l}
                        className={`tone-chip ${length === l ? 'active' : ''}`}
                        onClick={() => setLength(l)}
                      >
                        {l.charAt(0).toUpperCase() + l.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="advanced-row">
                <div className="input-section">
                  <label htmlFor="audience-input" className="section-label">Target Audience</label>
                  <input
                    id="audience-input"
                    type="text"
                    className="text-input"
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    placeholder="e.g. SaaS founders, college students, marketing managers..."
                  />
                </div>
              </div>

              <div className="advanced-row">
                <div className="input-section">
                  <label htmlFor="extras-input" className="section-label">Additional Context</label>
                  <textarea
                    id="extras-input"
                    className="text-input"
                    value={extras}
                    onChange={(e) => setExtras(e.target.value)}
                    placeholder="Any extra details, constraints, or specific requirements..."
                    rows={2}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Generate Button */}
          <div className="generate-actions">
            <button
              className="generate-btn"
              onClick={handleGenerate}
              disabled={!canGenerate}
            >
              Generate Prompt
            </button>
            {result && (
              <button className="reset-btn" onClick={handleReset}>
                Start Over
              </button>
            )}
          </div>
        </div>

        {/* ── OUTPUT PANEL ── */}
        {result && (
          <div className="output-panel" ref={outputRef}>
            <div className="output-header">
              <div className="output-info">
                <h3>Your Prompt</h3>
                <span className="output-model-tag">
                  {selectedModel?.icon} {selectedModel?.name}
                </span>
              </div>
              <div className="output-actions">
                <button
                  className={`action-btn edit-btn ${isEditing ? 'active' : ''}`}
                  onClick={() => {
                    setIsEditing(!isEditing);
                    if (!isEditing) {
                      setTimeout(() => textareaRef.current?.focus(), 50);
                    }
                  }}
                >
                  {isEditing ? 'Preview' : 'Edit'}
                </button>
                <button className="action-btn copy-btn" onClick={handleCopy}>
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button
                  className="action-btn save-btn"
                  onClick={handleSave}
                  disabled={saved}
                >
                  {saved ? 'Saved!' : 'Save'}
                </button>
              </div>
            </div>

            <div className="output-content">
              {isEditing ? (
                <textarea
                  ref={textareaRef}
                  className="prompt-editor"
                  value={editedPrompt}
                  onChange={(e) => setEditedPrompt(e.target.value)}
                />
              ) : (
                <pre className="prompt-display">
                  {editedPrompt || result.prompt}
                </pre>
              )}
            </div>

            {/* Open in AI Platform */}
            <div className="open-in-ai">
              <button className="open-ai-btn" onClick={handleOpenInAI}>
                <span className="btn-icon">{selectedModel?.icon}</span>
                Open in {selectedModel?.name}
              </button>
              <p className="open-ai-hint">
                Copies your prompt and opens {selectedModel?.name} in a new tab
              </p>
            </div>

            {/* Quick re-generate with different model */}
            <div className="quick-models">
              <span className="quick-label">Try with:</span>
              {getRelevantModels()
                .filter((m) => m.id !== selectedModelId)
                .slice(0, 4)
                .map((model) => (
                  <button
                    key={model.id}
                    className="quick-model-btn"
                    onClick={() => {
                      setSelectedModelId(model.id);
                      // Re-generate with new model
                      const input: PromptInput = {
                        goal: goal.trim(),
                        categoryId: selectedCategoryId,
                        subcategory: selectedSubcategory || (selectedCategory?.subcategories[0] || ''),
                        modelId: model.id,
                        tone: tone || undefined,
                        length,
                        audience: audience || undefined,
                        extras: extras || undefined,
                      };
                      const generated = buildPrompt(input, model);
                      setResult(generated);
                      setEditedPrompt(generated.prompt);
                      setIsEditing(false);
                    }}
                  >
                    {model.icon} {model.name}
                  </button>
                ))}
            </div>
          </div>
        )}
        {guide && (
          <section className="input-panel generator-guide">
            <h2>{guide.name} prompt examples</h2>
            <p>{guide.tip}</p>
            {guide.examples.map(([category, type, example]) => (
              <Link key={type} className="guide-example" to="/generator"
                state={{ category, type, goal: example, model: guide.model }}>
                <strong>{type}</strong>
                {example}
                <span>Edit this example →</span>
              </Link>
            ))}
            <GeneratorLinks current={location.pathname} />
          </section>
        )}
      </div>
    </div>
  );
}
