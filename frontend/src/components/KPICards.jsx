// KPICards.jsx
// Purpose: Display key metrics at the top of the Dashboard.
// Shows total users, overall conversion rate, and biggest drop-off step.

import React from 'react'
import { Row, Col, Statistic } from 'antd'
import {
  UserOutlined,
  RiseOutlined,
  FallOutlined,
  TrophyOutlined,
} from '@ant-design/icons'

/**
 * KPICards
 * @param {Object} funnel - { signup: N, email_verified: N, ... }
 * @param {Object} dropoff - { signup_to_email: N, email_to_profile: N, ... }
 */
function KPICards({ funnel, dropoff }) {
  // Calculate overall conversion rate: payment_completed / signup * 100
  const overallConversion = funnel?.signup
    ? Math.round((funnel.payment_completed / funnel.signup) * 100 * 10) / 10
    : 0

  // Find the biggest drop-off step
  const biggestDropoff = dropoff
    ? Object.entries(dropoff).reduce(
        (max, [key, val]) => (val > max.value ? { key, value: val } : max),
        { key: '', value: 0 }
      )
    : null

  // Format the key for display (e.g., "profile_to_kyc" → "Profile → KYC")
  const formatStepKey = (key) =>
    key
      .split('_to_')
      .map((s) => s.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()))
      .join(' → ')

  const cards = [
    {
      title: 'Total Signups',
      value: funnel?.signup?.toLocaleString() || '—',
      icon: <UserOutlined />,
      color: '#4f8ef7',
      suffix: 'users',
    },
    {
      title: 'Overall Conversion',
      value: `${overallConversion}%`,
      icon: <TrophyOutlined />,
      color: '#10b981',
      suffix: 'signup → payment',
    },
    {
      title: 'Payments Completed',
      value: funnel?.payment_completed?.toLocaleString() || '—',
      icon: <RiseOutlined />,
      color: '#8b5cf6',
      suffix: 'users',
    },
    {
      title: 'Biggest Drop-off',
      value: biggestDropoff ? `${biggestDropoff.value}%` : '—',
      icon: <FallOutlined />,
      color: '#ef4444',
      suffix: biggestDropoff ? formatStepKey(biggestDropoff.key) : '',
    },
  ]

  return (
    <Row gutter={[20, 20]}>
      {cards.map((card, index) => (
        <Col xs={24} sm={12} lg={6} key={index}>
          <div
            className="glass-card"
            style={{
              padding: '24px',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              cursor: 'default',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)'
              e.currentTarget.style.boxShadow = `0 8px 32px rgba(0,0,0,0.4)`
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = ''
            }}
          >
            {/* Icon */}
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: `${card.color}18`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
                color: card.color,
                marginBottom: '16px',
              }}
            >
              {card.icon}
            </div>

            {/* Value */}
            <div
              style={{
                fontSize: '28px',
                fontWeight: '700',
                color: card.color,
                lineHeight: '1',
                marginBottom: '6px',
              }}
            >
              {card.value}
            </div>

            {/* Label */}
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>
              {card.title}
            </div>
            {card.suffix && (
              <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                {card.suffix}
              </div>
            )}
          </div>
        </Col>
      ))}
    </Row>
  )
}

export default KPICards
