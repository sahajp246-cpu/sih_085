import React from 'react';
import { CloudRain, BarChart3 } from 'lucide-react';

export default function RainfallPanel({ nowcast }) {
  if (!nowcast || nowcast.current == null) return null;

  const intensityClass = nowcast.current > 60 ? 'risk-CRITICAL'
    : nowcast.current > 30 ? 'risk-HIGH'
    : nowcast.current > 10 ? 'risk-CAUTION'
    : 'risk-SAFE';

  const thresholdState = (threshold) => nowcast.current > threshold ? 'EXCEEDED' : 'NOT EXCEEDED';

  return (
    <div className="sub-panel">
      <h3 className="sub-panel-title">
        <CloudRain size={14} />
        Rainfall Scenario
        <span className="demo-badge">SIMULATED</span>
      </h3>

      <div className="stat-row">
        <div className="stat-mini">
          <span className="stat-label">Scenario intensity</span>
          <span className={`stat-value ${intensityClass}`}>{nowcast.current.toFixed(1)} mm/h</span>
        </div>
        <div className="stat-mini">
          <span className="stat-label">Next +30 min</span>
          <span className="stat-value">{nowcast.forecast.toFixed(1)} mm/h</span>
        </div>
      </div>

      <div className="stat-row">
        <div className="stat-mini">
          <span className="stat-label">Accumulated in scenario</span>
          <span className="stat-value">{nowcast.cumulative.toFixed(1)} mm</span>
        </div>
        <div className="stat-mini">
          <span className="stat-label">Scenario peak</span>
          <span className="stat-value">{nowcast.peak.toFixed(0)} mm/h</span>
        </div>
      </div>

      <div className="stat-row">
        <div className="stat-mini">
          <span className="stat-label">30 mm/h threshold</span>
          <span className={`stat-value ${nowcast.current > 30 ? 'risk-HIGH' : ''}`}>
            {thresholdState(30)}
          </span>
        </div>
        <div className="stat-mini">
          <span className="stat-label">60 mm/h threshold</span>
          <span className={`stat-value ${nowcast.current > 60 ? 'risk-CRITICAL' : ''}`}>
            {thresholdState(60)}
          </span>
        </div>
      </div>

      {nowcast.timeline && nowcast.timeline.length > 0 && (
        <div className="sparkline-container">
          <span className="stat-label" style={{ marginBottom: 4, display: 'block' }}>
            <BarChart3 size={11} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
            0–3h Scenario Intensity Profile
          </span>
          <div className="sparkline">
            {nowcast.timeline.map((value, index) => (
              <div
                key={index}
                className="spark-bar"
                style={{
                  height: `${Math.max(2, (value / Math.max(...nowcast.timeline, 1)) * 100)}%`,
                  background: index * 5 <= nowcast.leadTime
                    ? (value > 60 ? 'var(--risk-critical)' : value > 30 ? 'var(--risk-high)' : 'var(--accent-cyan)')
                    : 'rgba(255,255,255,0.15)',
                }}
                title={`T+${index * 5}m: ${value} mm/h`}
              />
            ))}
          </div>
        </div>
      )}

      <div className="method-label">
        DEMONSTRATION DATA · {nowcast.method || 'Deterministic synthetic rainfall scenario'}
      </div>
      <p className="method-label">
        Threshold indicators describe the selected scenario intensity; they are not probabilities or live rainfall observations.
      </p>
    </div>
  );
}
