// PredictionCard.jsx
// Purpose: Display the result of a single-user onboarding completion prediction.
// Shows probability, risk level, and a visual gauge.

import React from 'react'
import { Tag } from 'antd'
import { CheckCircleOutlined, WarningOutlined, CloseCircleOutlined } from '@ant-design/icons'

const riskConfig = {
  High: {
    color: '#ef4444',
    icon: <CloseCircleOutlined />,
    tag: 'error',
    message: 'This user profile has a high likelihood of dropping off before completing onboarding.',
    recommendation: 'Consider sending targeted re-engagement emails, simplifying the KYC step, or offering in-app support.',
  },
  Medium: {
    color: '#f59e0b',
    icon: <WarningOutlined />,
    tag: 'warning',
    message: 'This user has a moderate chance of completing onboarding. They may need a nudge.',
    recommendation: 'A progress reminder or discount on the Premium plan could improve conversion.',
  },
  Low: {
    color: '#10b981',
    icon: <CheckCircleOutlined />,
    tag: 'success',
    message: 'This user profile is likely to complete onboarding successfully.',
    recommendation: 'Continue the current experience and consider upselling to Premium.',
  },
}

/**
 * PredictionCard
 * @param {Object} prediction - { completionProbability: 0.23, riskLevel: "High" }
 * @param {Object} features - The input features used for prediction
 */
function PredictionCard({ prediction, features }) {
  if (!prediction) return null

  const { completionProbability, riskLevel } = prediction
  const config = riskConfig[riskLevel] || riskConfig.Medium
  const pct = Math.round(completionProbability * 100)

  // Circle gauge dimensions
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (pct / 100) * circumference

  return (
    <div style={{
      background: `linear-gradient(135deg, ${config.color}11, ${config.color}05)`,
      border: `1px solid ${config.color}33`,
      borderRadius: '16px',
      padding: '28px',
    }}>
      <div style={{ display: 'flex', gap: '28px', alignItems: 'center', flexWrap: 'wrap' }}>
        {/* Circular gauge */}
        <div style={{ flexShrink: 0, textAlign: 'center' }}>
          <svg width="130" height="130" viewBox="0 0 130 130">
            {/* Background circle */}
            <circle cx="65" cy="65" r={radius} fill="none" stroke="#252a45" strokeWidth="10" />
            {/* Progress circle */}
            <circle
              cx="65"
              cy="65"
              r={radius}
              fill="none"
              stroke={config.color}
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform="rotate(-90 65 65)"
              style={{ transition: 'stroke-dashoffset 1s ease' }}
            />
            {/* Center text */}
            <text x="65" y="60" textAnchor="middle" fill={config.color} fontSize="22" fontWeight="800">
              {pct}%
            </text>
            <text x="65" y="78" textAnchor="middle" fill="#475569" fontSize="11">
              completion
            </text>
          </svg>
          <Tag
            color={config.tag}
            icon={config.icon}
            style={{ fontWeight: '700', fontSize: '13px', marginTop: '4px' }}
          >
            {riskLevel} Risk
          </Tag>
        </div>

        {/* Details */}
        <div style={{ flex: 1, minWidth: '200px' }}>
          <div style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '15px', marginBottom: '8px' }}>
            {config.message}
          </div>
          <div style={{
            background: 'rgba(255,255,255,0.04)',
            borderRadius: '8px',
            padding: '12px',
            marginTop: '12px',
          }}>
            <div style={{ color: '#475569', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
              💡 Recommendation
            </div>
            <div style={{ color: '#94a3b8', fontSize: '13px', lineHeight: '1.5' }}>
              {config.recommendation}
            </div>
          </div>

          {/* Input features summary */}
          {features && (
            <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {Object.entries(features).map(([key, value]) => (
                <Tag key={key} style={{ background: 'rgba(255,255,255,0.05)', borderColor: '#252a45', color: '#94a3b8' }}>
                  {key}: {value}
                </Tag>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PredictionCard
