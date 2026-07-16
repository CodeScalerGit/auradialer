'use client';

import React from 'react';
import './marketing.css';

export default function MarketingPage() {
  const makeWaveform = (seed: number, barCount: number) => {
    return Array.from({ length: barCount }, (_, i) => {
      const value = Math.abs(Math.sin(seed * 17.13 + i * 0.91));
      return {
        id: i,
        height: Number((5 + value * 18).toFixed(2)),
        delay: Number(((i % 6) * 0.08).toFixed(2)),
        duration:Number((0.55 + ((seed + i) % 5) * 0.08).toFixed(2)),
      };
    });
  };

  const agents = [
    { id: 'A1', lang: 'EN-US', name: 'Priya S.', status: 'On call', statusClass: 'oncall', time: '02:14', avatarClass: 'a1' },
    { id: 'A2', lang: 'ES-MX', name: 'Diego R.', status: 'On call', statusClass: 'oncall', time: '00:47', avatarClass: 'a2' },
    { id: 'A3', lang: 'EN-IN', name: 'Rohan K.', status: 'Dialing', statusClass: 'dialing', time: '00:03', avatarClass: 'a3' },
    { id: 'A4', lang: 'FR-FR', name: 'Camille L.', status: 'On call', statusClass: 'oncall', time: '04:32', avatarClass: 'a4' },
    { id: 'A5', lang: 'EN-UK', name: 'James H.', status: 'Nurturing', statusClass: 'nurturing', time: '01:08', avatarClass: 'a5' },
  ];

  return (
    <div className="auradial-container">
      <div className="orb-bg"></div>
      <div className="orb-bg-2"></div>
      <div className="orb-bg-3"></div>
      <div className="light-sphere"></div>

      <nav className="navbar">
        <div className="nav-left">
          <div className="nav-logo-dot"></div>
          <span className="nav-brand">AuraDial</span>
        </div>
        <div className="nav-center">
          <a className="nav-link" href="#">Why AuraDial</a>
          <a className="nav-link" href="#">Voice AI</a>
          <a className="nav-link" href="#">Teams</a>
          <a className="nav-link" href="#">Pricing</a>
        </div>
        <div className="nav-right">
          <a className="nav-signin" href="/login">Sign in</a>
          <button className="nav-cta">Start free trial</button>
        </div>
      </nav>

      <main className="home-shell">
        <section className="hero-grid">
          <div className="mid-sphere"></div>
          <div className="hero">
            <div className="badge">
              <div className="badge-dot"></div>
              AI voice agents live - qualifying leads 24/7
            </div>

            <h1 className="hero-title">
              Every <span className="conversation-text">conversation</span>
              <br />
              becomes an
              <br />
              <span className="opportunity-text">opportunity</span>
            </h1>

            <p className="hero-desc">
              Hire an AI voice team that never clocks out. AuraDial qualifies, nurtures, and closes your leads 24/7 so your human reps only talk to prospects ready to buy.
            </p>

            <div className="hero-buttons">
              <button className="btn-primary">
                Start your 14-day free trial
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
              <button className="btn-secondary">Hear a live agent</button>
            </div>

            <div className="hero-metrics">
              <div>
                <span>Avg. speed to lead</span>
                <strong>8 sec</strong>
              </div>
              <div>
                <span>Live conversations</span>
                <strong>46 now</strong>
              </div>
              <div>
                <span>Qualified this hour</span>
                <strong>131</strong>
              </div>
            </div>
          </div>

          <div className="dashboard-section">
            <div className="dashboard-card">
              <div className="dash-header">
                <div className="dash-header-left">
                  <div className="window-dots">
                    <div className="wdot r"></div>
                    <div className="wdot y"></div>
                    <div className="wdot g"></div>
                  </div>
                  <div className="ai-badge">
                    <div className="ai-badge-dot"></div>
                    <span>Aura AI</span>
                    <div className="bars-icon">
                      <span></span>
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                    <span className="ai-speaking">speaking</span>
                  </div>
                </div>
                <div className="dash-header-right">
                  <span className="dash-title">AURADIAL - LIVE OPS</span>
                  <div className="live-badge">
                    <div className="live-dot"></div>
                    <span>Live</span>
                  </div>
                </div>
              </div>

              <div className="stats-row">
                <div className="stat-item">
                  <div className="stat-label">Agents alive</div>
                  <div className="stat-value">131</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Calls live now</div>
                  <div className="stat-value">46</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Leads qualified</div>
                  <div className="stat-value">2,318</div>
                </div>
              </div>

              <div className="agent-list">
                {agents.map((agent, index) => (
                  <div className="agent-row" key={agent.id}>
                    <div className="agent-avatar-wrap">
                      <div className={`agent-avatar ${agent.avatarClass}`}>{agent.id}</div>
                      <div className="agent-status-dot"></div>
                    </div>
                    <div className="agent-info">
                      <div className="agent-name">
                        Aura - {agent.lang} <span className="agent-arrow">&gt;</span> <span>{agent.name}</span>
                      </div>
                    </div>
                    <div className="agent-waveform">
                      {makeWaveform(index + 1, 14).map((bar) => (
                        <div
                          key={bar.id}
                          className="wbar"
                          style={{
                            height: `${bar.height}px`,
                            animationDelay: `${bar.delay}s`,
                            animationDuration: `${bar.duration}s`,
                          }}
                        ></div>
                      ))}
                    </div>
                    <div className="agent-status">
                      <div className={`agent-status-text ${agent.statusClass}`}>{agent.status}</div>
                      <div className="agent-status-time">{agent.time}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="dash-footer">Streaming - updated 44s ago</div>
            </div>
          </div>
        </section>
      </main>

    </div>
  );
}
