import React, { useState, useEffect } from 'react';
import { builds as buildApi } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const CATEGORY_LABELS = {
  cpu: 'CPU', gpu: 'GPU', ram: 'RAM', storage: 'Storage',
  motherboard: 'Motherboard', psu: 'PSU', case: 'Case', cooler: 'Cooler',
};

const CHART_COLORS = ['#6366f1', '#06b6d4', '#f59e0b', '#22c55e'];

export default function Compare() {
  const [allBuilds, setAllBuilds] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);

  useEffect(() => {
    buildApi.getAll().then((res) => {
      setAllBuilds(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const toggleBuild = (id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
    setComparison(null);
  };

  const runComparison = async () => {
    if (selectedIds.length < 2) return;
    setComparing(true);
    try {
      const res = await buildApi.compare(selectedIds);
      setComparison(res.data.builds);
    } catch { /* ignore */ }
    setComparing(false);
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  if (allBuilds.length < 2) {
    return (
      <div className="empty-state">
        <div className="icon">⚖️</div>
        <h3>Need More Builds</h3>
        <p>Save at least 2 builds to use the comparison feature.</p>
      </div>
    );
  }

  const chartData = comparison ? [
    { name: 'Overall', ...Object.fromEntries(comparison.map((b, i) => [`build${i}`, b.analysis.overallScore])) },
    { name: 'Gaming', ...Object.fromEntries(comparison.map((b, i) => [`build${i}`, b.analysis.gamingScore])) },
    { name: 'Productivity', ...Object.fromEntries(comparison.map((b, i) => [`build${i}`, b.analysis.productivityScore])) },
    { name: 'Streaming', ...Object.fromEntries(comparison.map((b, i) => [`build${i}`, b.analysis.streamingScore])) },
  ] : [];

  return (
    <div>
      <div className="compare-select-page">
        <h2>Compare Builds</h2>
        <p className="compare-instructions">Select 2-4 builds to compare side by side.</p>

        {selectedIds.length > 0 && (
          <div className="compare-selection">
            {selectedIds.map((id) => {
              const b = allBuilds.find((x) => x.id === id);
              return (
                <span key={id} className="compare-chip">
                  {b?.name}
                  <button onClick={() => toggleBuild(id)}>✕</button>
                </span>
              );
            })}
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          {allBuilds.map((build) => (
            <button
              key={build.id}
              className={`btn ${selectedIds.includes(build.id) ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => toggleBuild(build.id)}
            >
              {build.name} — ${Number(build.total_price).toFixed(0)}
            </button>
          ))}
        </div>

        <button
          className="btn btn-primary btn-lg"
          onClick={runComparison}
          disabled={selectedIds.length < 2 || comparing}
        >
          {comparing ? 'Comparing...' : `Compare ${selectedIds.length} Builds`}
        </button>
      </div>

      {comparison && (
        <div style={{ marginTop: '2rem' }}>
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Score Comparison</h3>
            <div className="card" style={{ padding: '1.5rem' }}>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ background: '#1a2234', border: '1px solid #2d3748', borderRadius: '8px', color: '#f1f5f9' }}
                  />
                  <Legend />
                  {comparison.map((b, i) => (
                    <Bar key={b.id} dataKey={`build${i}`} name={b.name} fill={CHART_COLORS[i]} radius={[4, 4, 0, 0]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="compare-grid">
            {comparison.map((build, idx) => {
              const analysis = build.analysis;
              const components = build.enrichedComponents || {};

              return (
                <div key={build.id} className="compare-column" style={{ borderTop: `3px solid ${CHART_COLORS[idx]}` }}>
                  <div className="compare-header">
                    <h3>{build.name}</h3>
                    <div className="price">${Number(build.total_price).toFixed(2)}</div>
                  </div>

                  <div className="compare-section">
                    <h4>Performance Scores</h4>
                    {[
                      { label: 'Overall', value: analysis.overallScore },
                      { label: 'Gaming', value: analysis.gamingScore },
                      { label: 'Productivity', value: analysis.productivityScore },
                      { label: 'Streaming', value: analysis.streamingScore },
                    ].map(({ label, value }) => (
                      <div key={label} className="score-bar-container">
                        <div className="score-bar-label">
                          <span>{label}</span>
                          <span style={{ fontWeight: 600, color: 'var(--accent)' }}>{value}</span>
                        </div>
                        <div className="score-bar">
                          <div className="score-bar-fill" style={{ width: `${value}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="compare-section">
                    <h4>Components</h4>
                    {Object.entries(components).map(([cat, comp]) => (
                      <div key={cat} style={{ marginBottom: '0.5rem', fontSize: '0.8125rem' }}>
                        <span style={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.6875rem' }}>
                          {CATEGORY_LABELS[cat] || cat}:
                        </span>{' '}
                        <span>{comp.name}</span>
                        <span style={{ color: 'var(--success)', marginLeft: '0.5rem' }}>${Number(comp.price).toFixed(0)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="compare-section">
                    <h4>Power & Issues</h4>
                    <div style={{ fontSize: '0.8125rem', marginBottom: '0.5rem' }}>
                      Total Power: <strong>{analysis.totalPowerDraw}W</strong>
                    </div>
                    {analysis.bottlenecks.length > 0 ? (
                      analysis.bottlenecks.map((b, i) => (
                        <div key={i} style={{ fontSize: '0.75rem', color: b.severity === 'critical' ? 'var(--danger)' : 'var(--warning)', marginBottom: '0.25rem' }}>
                          ⚠️ {b.message}
                        </div>
                      ))
                    ) : (
                      <div style={{ fontSize: '0.8125rem', color: 'var(--success)' }}>✓ No bottlenecks detected</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
