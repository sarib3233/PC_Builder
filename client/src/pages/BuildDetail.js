import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { builds as buildApi } from '../services/api';

const CATEGORY_LABELS = {
  cpu: 'CPU', gpu: 'GPU', ram: 'RAM', storage: 'Storage',
  motherboard: 'Motherboard', psu: 'PSU', case: 'Case', cooler: 'Cooler',
};

export default function BuildDetail() {
  const { id } = useParams();
  const [build, setBuild] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    buildApi.getById(id).then((res) => {
      setBuild(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  const fpsClass = (val) => val >= 100 ? 'fps-high' : val >= 60 ? 'fps-mid' : 'fps-low';

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!build) return <div className="empty-state"><h3>Build not found</h3><Link to="/builds">Back to Builds</Link></div>;

  const analysis = build.analysis || (
    typeof build.bottleneck_analysis === 'string'
      ? JSON.parse(build.bottleneck_analysis)
      : build.bottleneck_analysis
  );
  const enrichedComponents = build.enrichedComponents || {};

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/builds" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>← Back to Builds</Link>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>{build.name}</h2>
          {build.description && <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{build.description}</p>}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--success)' }}>${Number(build.total_price).toFixed(2)}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Price</div>
        </div>
      </div>

      {analysis && (
        <div className="score-grid" style={{ marginBottom: '2rem' }}>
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
          <div className="score-card">
            <div className="score-value" style={{ fontSize: '1.5rem' }}>{analysis.totalPowerDraw}W</div>
            <div className="score-label">Power Draw</div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Components</h3>
          {Object.entries(enrichedComponents).map(([cat, comp]) => (
            <div key={cat} className="card" style={{ marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {CATEGORY_LABELS[cat] || cat}
                  </div>
                  <div style={{ fontWeight: 500, marginTop: '0.25rem' }}>{comp.name}</div>
                </div>
                <div style={{ color: 'var(--success)', fontWeight: 600 }}>${Number(comp.price).toFixed(2)}</div>
              </div>
            </div>
          ))}
        </div>

        <div>
          {analysis?.bottlenecks?.length > 0 && (
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Bottleneck Analysis</h3>
              {analysis.bottlenecks.map((b, i) => (
                <div key={i} className={`bottleneck-card ${b.severity}`}>
                  <div className="bottleneck-header">{b.component} — {b.severity}</div>
                  <div className="bottleneck-message">{b.message}</div>
                  {b.suggestion && <div className="bottleneck-suggestion">💡 {b.suggestion}</div>}
                </div>
              ))}
            </div>
          )}

          {analysis?.recommendations?.map((r, i) => (
            <div key={i} className="recommendation" style={{ marginTop: i === 0 ? '1rem' : 0 }}>{r}</div>
          ))}
        </div>
      </div>

      {analysis?.estimatedFps && (
        <div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Estimated FPS</h3>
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
    </div>
  );
}
