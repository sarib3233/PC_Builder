import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { components as compApi, builds as buildApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  { key: 'cpu', label: 'CPU' },
  { key: 'gpu', label: 'GPU' },
  { key: 'ram', label: 'RAM' },
  { key: 'storage', label: 'Storage' },
  { key: 'motherboard', label: 'Motherboard' },
  { key: 'psu', label: 'PSU' },
  { key: 'case', label: 'Case' },
  { key: 'cooler', label: 'Cooler' },
];

function formatSpecValue(key, val) {
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (key.includes('clock')) return `${val} GHz`;
  if (key === 'wattage' || key === 'tdp') return `${val}W`;
  if (key.includes('speed') && typeof val === 'number' && val > 100) return `${val} MB/s`;
  return String(val);
}

function getSpecTags(specs) {
  if (!specs) return [];
  const important = ['cores', 'threads', 'vram', 'capacity', 'boost_clock', 'speed', 'type', 'wattage', 'socket', 'form_factor', 'efficiency', 'radiator_size'];
  return Object.entries(specs)
    .filter(([k]) => important.includes(k))
    .slice(0, 5)
    .map(([k, v]) => `${k.replace(/_/g, ' ')}: ${formatSpecValue(k, v)}`);
}

export default function Builder() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [allComponents, setAllComponents] = useState([]);
  const [activeCategory, setActiveCategory] = useState('cpu');
  const [selectedComponents, setSelectedComponents] = useState({});
  const [analysis, setAnalysis] = useState(null);
  const [totalPrice, setTotalPrice] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [buildName, setBuildName] = useState('');
  const [buildDescription, setBuildDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [sortBy, setSortBy] = useState('performance');

  useEffect(() => {
    compApi.getAll().then((res) => {
      setAllComponents(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const runAnalysis = useCallback(async (selected) => {
    const componentIds = {};
    for (const [cat, comp] of Object.entries(selected)) {
      componentIds[cat] = comp.id;
    }
    if (Object.keys(componentIds).length > 0) {
      try {
        const res = await buildApi.analyze(componentIds);
        setAnalysis(res.data.analysis);
        setTotalPrice(res.data.totalPrice);
      } catch { /* ignore */ }
    } else {
      setAnalysis(null);
      setTotalPrice(0);
    }
  }, []);

  const selectComponent = useCallback((component) => {
    setSelectedComponents((prev) => {
      const next = { ...prev };
      if (prev[component.category]?.id === component.id) {
        delete next[component.category];
      } else {
        next[component.category] = component;
      }
      runAnalysis(next);
      return next;
    });
  }, [runAnalysis]);

  const removeComponent = useCallback((category) => {
    setSelectedComponents((prev) => {
      const next = { ...prev };
      delete next[category];
      runAnalysis(next);
      return next;
    });
  }, [runAnalysis]);

  const handleSave = async () => {
    if (!user) return navigate('/login');
    if (!buildName.trim()) return;
    setSaving(true);
    try {
      const componentIds = {};
      for (const [cat, comp] of Object.entries(selectedComponents)) {
        componentIds[cat] = comp.id;
      }
      await buildApi.create({ name: buildName, description: buildDescription, components: componentIds });
      setShowSaveModal(false);
      setBuildName('');
      setBuildDescription('');
      navigate('/builds');
    } catch { /* ignore */ }
    setSaving(false);
  };

  const categoryComponents = allComponents
    .filter((c) => c.category === activeCategory)
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      return b.performance_score - a.performance_score;
    });

  const fpsClass = (val) => val >= 100 ? 'fps-high' : val >= 60 ? 'fps-mid' : 'fps-low';

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div className="builder-layout">
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Select Components</h2>
            <select className="form-select" style={{ width: 'auto' }} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="performance">Sort: Performance</option>
              <option value="price_asc">Sort: Price Low → High</option>
              <option value="price_desc">Sort: Price High → Low</option>
            </select>
          </div>

          <div className="category-tabs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                className={`category-tab ${activeCategory === cat.key ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.key)}
              >
                {cat.label}
                {selectedComponents[cat.key] && ' ✓'}
              </button>
            ))}
          </div>

          <div className="component-grid">
            {categoryComponents.map((comp) => (
              <div
                key={comp.id}
                className={`component-card ${selectedComponents[activeCategory]?.id === comp.id ? 'selected' : ''}`}
                onClick={() => selectComponent(comp)}
              >
                <div className="comp-header">
                  <span className="comp-brand">{comp.brand}</span>
                  <span className="comp-score">Score: {comp.performance_score}/100</span>
                </div>
                <div className="comp-name">{comp.name}</div>
                <div className="comp-specs">
                  {getSpecTags(comp.specs).map((tag, i) => (
                    <span key={i} className="spec-tag">{tag}</span>
                  ))}
                </div>
                <div className="comp-footer">
                  <span className="comp-price">${Number(comp.price).toFixed(2)}</span>
                  {comp.power_draw > 0 && (
                    <span className="spec-tag">{comp.power_draw}W TDP</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="build-summary">
          <h3>Build Summary</h3>
          {CATEGORIES.map((cat) => {
            const comp = selectedComponents[cat.key];
            return (
              <div key={cat.key} className="summary-item">
                <div>
                  <div className="summary-category">{cat.label}</div>
                  {comp ? (
                    <div className="summary-name">{comp.name}</div>
                  ) : (
                    <div className="summary-empty">Not selected</div>
                  )}
                </div>
                {comp ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="summary-price">${Number(comp.price).toFixed(2)}</span>
                    <button className="btn btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); removeComponent(cat.key); }} title="Remove">✕</button>
                  </div>
                ) : null}
              </div>
            );
          })}

          <div className="summary-total">
            <span>Total</span>
            <span className="total-price">${totalPrice.toFixed(2)}</span>
          </div>

          <div className="summary-actions">
            <button
              className="btn btn-primary"
              onClick={() => user ? setShowSaveModal(true) : navigate('/login')}
              disabled={Object.keys(selectedComponents).length === 0}
            >
              💾 Save Build
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => { setSelectedComponents({}); setAnalysis(null); setTotalPrice(0); }}
              disabled={Object.keys(selectedComponents).length === 0}
            >
              Clear All
            </button>
          </div>

          {analysis && (
            <div style={{ marginTop: '1.5rem' }}>
              <div className="score-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <div className="score-card">
                  <div className="score-value">{analysis.overallScore}</div>
                  <div className="score-label">Overall</div>
                </div>
                <div className="score-card">
                  <div className="score-value">{analysis.gamingScore}</div>
                  <div className="score-label">Gaming</div>
                </div>
                <div className="score-card">
                  <div className="score-value">{analysis.productivityScore}</div>
                  <div className="score-label">Productivity</div>
                </div>
                <div className="score-card">
                  <div className="score-value">{analysis.streamingScore}</div>
                  <div className="score-label">Streaming</div>
                </div>
              </div>

              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                Power Draw: {analysis.totalPowerDraw}W
              </div>

              {analysis.bottlenecks.length > 0 && (
                <div>
                  <h4 style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.5rem' }}>Bottleneck Analysis</h4>
                  {analysis.bottlenecks.map((b, i) => (
                    <div key={i} className={`bottleneck-card ${b.severity}`}>
                      <div className="bottleneck-header">{b.component} — {b.severity}</div>
                      <div className="bottleneck-message">{b.message}</div>
                      {b.suggestion && <div className="bottleneck-suggestion">💡 {b.suggestion}</div>}
                    </div>
                  ))}
                </div>
              )}

              {analysis.recommendations?.map((r, i) => (
                <div key={i} className="recommendation">{r}</div>
              ))}
            </div>
          )}
        </div>
      </div>

      {analysis?.estimatedFps && (
        <div className="analysis-section">
          <h3>Estimated FPS Performance</h3>
          <table className="fps-table">
            <thead>
              <tr>
                <th>Game Type</th>
                <th>1080p</th>
                <th>1440p</th>
                <th>4K</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(analysis.estimatedFps['1080p'] || {}).map((game) => (
                <tr key={game}>
                  <td>{game}</td>
                  <td className={`fps-value ${fpsClass(analysis.estimatedFps['1080p'][game])}`}>
                    {analysis.estimatedFps['1080p'][game]} FPS
                  </td>
                  <td className={`fps-value ${fpsClass(analysis.estimatedFps['1440p'][game])}`}>
                    {analysis.estimatedFps['1440p'][game]} FPS
                  </td>
                  <td className={`fps-value ${fpsClass(analysis.estimatedFps['4K'][game])}`}>
                    {analysis.estimatedFps['4K'][game]} FPS
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showSaveModal && (
        <div className="modal-backdrop" onClick={() => setShowSaveModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Save Build</h3>
            <div className="form-group">
              <label className="form-label">Build Name</label>
              <input
                className="form-input" placeholder="My Gaming Rig"
                value={buildName} onChange={(e) => setBuildName(e.target.value)} autoFocus
              />
            </div>
            <div className="form-group">
              <label className="form-label">Description (optional)</label>
              <textarea
                className="form-input" placeholder="High-end build for 4K gaming..."
                value={buildDescription} onChange={(e) => setBuildDescription(e.target.value)}
                rows={3} style={{ resize: 'vertical' }}
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowSaveModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving || !buildName.trim()}>
                {saving ? 'Saving...' : 'Save Build'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
