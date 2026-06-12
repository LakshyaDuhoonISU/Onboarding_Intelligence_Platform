// ModelMetricsCard.jsx
// Purpose: Display model performance metrics in attractive cards.
//
// Metrics shown:
//   Accuracy  - % of all predictions that were correct
//   Precision - % of "completed" predictions that were actually completed
//   Recall    - % of actual completers that the model caught
//   F1 Score  - Harmonic mean of precision and recall (balanced metric)
//   ROC AUC   - Model's overall discrimination ability (0.5=random, 1.0=perfect)

import React from 'react'
import { Tooltip } from 'antd'
import { InfoCircleOutlined } from '@ant-design/icons'

// Metric definition: what does each number mean in plain English?
const METRIC_DEFINITIONS = {
  accuracy:  'What % of all predictions (both completed and dropped) the model got right.',
  precision: 'Of users the model predicted would complete, what % actually did.',
  recall:    'Of users who actually completed, what % the model correctly identified.',
  f1Score:   'Balanced score combining precision and recall. Higher is better.',
  rocAuc:    'How well the model separates completers from drop-offs. 0.5 = random, 1.0 = perfect.',
}

// Color based on metric value
const getMetricColor = (value) => {
  if (value >= 0.80) return '#10b981' // green - great
  if (value >= 0.65) return '#4f8ef7' // blue - good
  if (value >= 0.50) return '#f59e0b' // amber - fair
  return '#ef4444'                    // red - poor
}

// Single metric card component
function MetricItem({ label, key, value, description }) {
  const pct = Math.round(value * 100)
  const color = getMetricColor(value)

  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid #252a45',
      borderRadius: '12px',
      padding: '20px',
      textAlign: 'center',
      flex: '1',
      minWidth: '140px',
    }}>
      {/* Label + info icon */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        marginBottom: '12px',
      }}>
        <span style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </span>
        <Tooltip title={description}>
          <InfoCircleOutlined style={{ color: '#475569', fontSize: '11px', cursor: 'help' }} />
        </Tooltip>
      </div>

      {/* Value */}
      <div style={{
        fontSize: '36px',
        fontWeight: '800',
        color: color,
        lineHeight: '1',
        marginBottom: '8px',
      }}>
        {pct}%
      </div>

      {/* Progress bar */}
      <div style={{
        height: '4px',
        background: '#252a45',
        borderRadius: '2px',
        overflow: 'hidden',
        marginTop: '8px',
      }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: color,
          borderRadius: '2px',
          transition: 'width 1s ease',
        }} />
      </div>
    </div>
  )
}

/**
 * ModelMetricsCard
 * @param {Object} metrics - { accuracy, precision, recall, f1Score, rocAuc, totalUsers, completedUsers }
 */
function ModelMetricsCard({ metrics }) {
  const items = [
    { label: 'Accuracy',  value: metrics.accuracy,  description: METRIC_DEFINITIONS.accuracy },
    { label: 'Precision', value: metrics.precision, description: METRIC_DEFINITIONS.precision },
    { label: 'Recall',    value: metrics.recall,    description: METRIC_DEFINITIONS.recall },
    { label: 'F1 Score',  value: metrics.f1Score,   description: METRIC_DEFINITIONS.f1Score },
    { label: 'ROC AUC',   value: metrics.rocAuc || 0, description: METRIC_DEFINITIONS.rocAuc },
  ]

  return (
    <div>
      {/* Dataset summary */}
      <div style={{
        display: 'flex',
        gap: '20px',
        marginBottom: '20px',
        flexWrap: 'wrap',
      }}>
        {[
          { label: 'Total Users', value: metrics.totalUsers?.toLocaleString(), color: '#4f8ef7' },
          { label: 'Completed', value: metrics.completedUsers?.toLocaleString(), color: '#10b981' },
          { label: 'Dropped Off', value: metrics.droppedUsers?.toLocaleString(), color: '#ef4444' },
        ].map((item) => (
          <div key={item.label} style={{
            background: 'rgba(255,255,255,0.03)',
            border: `1px solid ${item.color}22`,
            borderRadius: '8px',
            padding: '10px 20px',
            textAlign: 'center',
          }}>
            <div style={{ color: item.color, fontWeight: '700', fontSize: '20px' }}>{item.value}</div>
            <div style={{ color: '#475569', fontSize: '11px', marginTop: '2px' }}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* Metrics row */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        {items.map((item) => (
          <MetricItem key={item.label} {...item} />
        ))}
      </div>
    </div>
  )
}

export default ModelMetricsCard
