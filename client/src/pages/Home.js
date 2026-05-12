import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div>
      <section className="hero">
        <h1>
          Build Your Dream <span className="gradient-text">Gaming PC</span>
        </h1>
        <p>
          Configure, visualize, and compare custom PC builds with real-time performance 
          analysis and bottleneck detection. Make informed hardware decisions.
        </p>
        <div className="hero-actions">
          <Link to="/builder" className="btn btn-primary btn-lg">Start Building</Link>
          {!user && (
            <Link to="/register" className="btn btn-secondary btn-lg">Create Account</Link>
          )}
        </div>
      </section>

      <section className="features-grid">
        <div className="feature-card">
          <div className="feature-icon">🔧</div>
          <h3>Component Selection</h3>
          <p>Choose from a curated catalog of CPUs, GPUs, RAM, storage, motherboards, PSUs, cases, and coolers.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">📊</div>
          <h3>Performance Analysis</h3>
          <p>Get estimated FPS across resolutions, workload scores, and detailed performance breakdowns.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">⚠️</div>
          <h3>Bottleneck Detection</h3>
          <p>Identify compatibility issues, power constraints, and imbalanced components before you buy.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">⚖️</div>
          <h3>Build Comparison</h3>
          <p>Compare multiple saved builds side by side to find the best value and performance.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">💾</div>
          <h3>Save & Manage</h3>
          <p>Create an account to save your builds, revisit them later, and track your build history.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🎯</div>
          <h3>Smart Recommendations</h3>
          <p>Receive tailored suggestions to optimize your build for gaming, productivity, or streaming.</p>
        </div>
      </section>
    </div>
  );
}
