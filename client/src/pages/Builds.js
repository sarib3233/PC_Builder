import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { builds as buildApi } from '../services/api';

export default function Builds() {
  const [builds, setBuilds] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadBuilds();
  }, []);

  const loadBuilds = async () => {
    try {
      const res = await buildApi.getAll();
      setBuilds(res.data);
    } catch { /* ignore */ }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this build?')) return;
    try {
      await buildApi.delete(id);
      setBuilds((prev) => prev.filter((b) => b.id !== id));
    } catch { /* ignore */ }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div className="builds-header">
        <h2>My Builds</h2>
        <Link to="/builder" className="btn btn-primary">+ New Build</Link>
      </div>

      {builds.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🖥️</div>
          <h3>No Builds Yet</h3>
          <p>Start configuring your dream PC and save your builds here.</p>
          <Link to="/builder" className="btn btn-primary">Start Building</Link>
        </div>
      ) : (
        <div className="builds-grid">
          {builds.map((build) => {
            const analysis = typeof build.bottleneck_analysis === 'string'
              ? JSON.parse(build.bottleneck_analysis)
              : build.bottleneck_analysis;
            const componentIds = typeof build.components === 'string'
              ? JSON.parse(build.components)
              : build.components;
            const componentCount = Object.keys(componentIds || {}).length;
            const bottleneckCount = analysis?.bottlenecks?.length || 0;

            return (
              <div key={build.id} className="build-card">
                <div className="build-card-header">
                  <div>
                    <div className="build-card-name">{build.name}</div>
                    {build.description && (
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        {build.description}
                      </div>
                    )}
                  </div>
                  <div className="build-card-date">{formatDate(build.updated_at)}</div>
                </div>

                <div className="build-card-stats">
                  <div className="build-stat">
                    <div className="build-stat-value">{build.performance_score}</div>
                    <div className="build-stat-label">Score</div>
                  </div>
                  <div className="build-stat">
                    <div className="build-stat-value" style={{ color: 'var(--success)' }}>
                      ${Number(build.total_price).toFixed(0)}
                    </div>
                    <div className="build-stat-label">Price</div>
                  </div>
                  <div className="build-stat">
                    <div className="build-stat-value">{componentCount}</div>
                    <div className="build-stat-label">Parts</div>
                  </div>
                </div>

                {bottleneckCount > 0 && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--warning)', marginBottom: '1rem' }}>
                    ⚠️ {bottleneckCount} bottleneck{bottleneckCount > 1 ? 's' : ''} detected
                  </div>
                )}

                <div className="build-card-actions">
                  <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/builds/${build.id}`)}>
                    View Details
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(build.id)}>
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
