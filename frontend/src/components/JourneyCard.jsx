// JourneyCard.jsx
// Purpose: Display a single journey path as a highlighted card (used for top journeys).

import React from 'react'
import { ArrowRightOutlined } from '@ant-design/icons'

/**
 * JourneyCard
 * @param {Object} journey - { journey: string, users: number, percentage: number }
 * @param {number} rank - Position (1 = most common)
 */
function JourneyCard({ journey, rank }) {
  if (!journey) return null

  const steps = journey.journey.split(' → ')
  const isTopRank = rank === 1

  const stepColors = [
    '#4f8ef7', '#818cf8', '#a78bfa', '#f59e0b', '#10b981'
  ]

  return (
    <div
      className="glass-card"
      style={{
        padding: '20px 24px',
        border: isTopRank ? '1px solid rgba(79, 142, 247, 0.3)' : undefined,
        transition: 'transform 0.2s ease',
        cursor: 'default',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)' }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)' }}
    >
      {/* Rank badge */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <div style={{
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          background: isTopRank ? 'linear-gradient(135deg, #4f8ef7, #8b5cf6)' : 'rgba(79,142,247,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '13px',
          fontWeight: '700',
          color: isTopRank ? '#fff' : '#4f8ef7',
        }}>
          {rank}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ color: '#4f8ef7', fontWeight: '700', fontSize: '20px' }}>
            {journey.percentage}%
          </div>
          <div style={{ color: '#475569', fontSize: '11px' }}>
            {journey.users.toLocaleString()} users
          </div>
        </div>
      </div>

      {/* Journey steps */}
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
        {steps.map((step, i) => (
          <React.Fragment key={i}>
            <div style={{
              padding: '4px 10px',
              borderRadius: '6px',
              background: `${stepColors[i] || '#4f8ef7'}15`,
              border: `1px solid ${stepColors[i] || '#4f8ef7'}30`,
              color: stepColors[i] || '#4f8ef7',
              fontSize: '11px',
              fontWeight: '500',
              whiteSpace: 'nowrap',
            }}>
              {step.replace(/_/g, ' ')}
            </div>
            {i < steps.length - 1 && (
              <ArrowRightOutlined style={{ color: '#252a45', fontSize: '10px' }} />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

export default JourneyCard
